// src/services/api.ts
//
// Base da API: por defeito `/backend` (mesmo domínio do site). Em produção o
// site e a API vivem em ymrindustrial.com; em desenvolvimento o Vite faz proxy
// de `/backend` (ver vite.config.ts). `VITE_API_BASE_URL` sobrepõe a base.
const DEFAULT_BASE_URL = '/backend';

export function getApiBaseUrl(): string {
  const envBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
  return (envBase || DEFAULT_BASE_URL).replace(/\/$/, '');
}

// ─── ERRO DA API ──────────────────────────────────────────────────────────────
// Mantém `message` no formato antigo ("Erro <status>: <mensagem>") para não
// alterar o que os ecrãs já mostram, mas expõe status/código/campos.
export class ApiError extends Error {
  status: number;
  code?: string;
  fields?: Record<string, string>;
  /** Segundos indicados pelo cabeçalho Retry-After (429). */
  retryAfter?: number;
  /** Mensagem do servidor, sem o prefixo "Erro <status>:". */
  detail: string;

  constructor(
    status: number,
    detail: string,
    opts: { code?: string; fields?: Record<string, string>; retryAfter?: number; message?: string } = {}
  ) {
    super(opts.message ?? `Erro ${status}: ${detail}`);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
    this.code = opts.code;
    this.fields = opts.fields;
    this.retryAfter = opts.retryAfter;
  }
}

// ─── FETCH CENTRALIZADO ───────────────────────────────────────────────────────
// credentials:'include' envia os cookies HttpOnly (sessão e guest_session).
// noAuth: para rotas verdadeiramente públicas (produtos, blog, etc.)
// silent: para rotas de registo/telemetria que nunca devem disparar refresh
//         nem mostrar erros ao utilizador (ex: user/activities)

/** Rotas de autenticação: um 401 aqui significa credenciais inválidas, não sessão expirada. */
const AUTH_ENDPOINT = /^\/auth\/(login|google|register|refresh|logout)(\/|\?|$)/;

// Promise partilhada: pedidos concorrentes que recebem 401 esperam pelo mesmo refresh.
let refreshPromise: Promise<boolean> | null = null;

async function tryRefresh(base: string): Promise<boolean> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      // O backend exige Content-Type JSON em POST (proteção CSRF, contrato §3).
      const res = await fetch(`${base}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
      return res.ok;
    } catch {
      return false;
    } finally {
      // Liberta sempre — mesmo em excepção — para não ficar preso
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

function dispatchSessionExpired(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('ymr_auth_user');
  window.dispatchEvent(new Event('ymr:session-expired'));
}

function parseRetryAfter(value: string | null): number | undefined {
  if (!value) return undefined;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(0, seconds);
  const date = Date.parse(value);
  return Number.isNaN(date) ? undefined : Math.max(0, Math.round((date - Date.now()) / 1000));
}

async function buildError(res: Response): Promise<ApiError> {
  let detail = res.statusText || 'Pedido falhou';
  let code: string | undefined;
  let fields: Record<string, string> | undefined;
  const text = await res.text().catch(() => '');
  if (text) {
    try {
      const json = JSON.parse(text);
      detail = json?.error || json?.message || detail;
      code = typeof json?.code === 'string' ? json.code : undefined;
      fields = json?.fields && typeof json.fields === 'object' ? json.fields : undefined;
    } catch {
      detail = text.slice(0, 300);
    }
  }
  return new ApiError(res.status, detail, {
    code,
    fields,
    retryAfter: parseRetryAfter(res.headers.get('Retry-After')),
  });
}

export async function apiFetch(
  path: string,
  init: RequestInit & { noAuth?: boolean; _retry?: boolean; silent?: boolean } = {}
): Promise<any> {
  const base           = getApiBaseUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url            = `${base}${normalizedPath}`;

  const headers: Record<string, string> = {};
  if (!(init.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const { noAuth, _retry, silent, ...fetchInit } = init;

  const res = await fetch(url, {
    ...fetchInit,
    headers: {
      ...headers,
      ...(fetchInit.headers as Record<string, string> | undefined),
    },
    credentials: noAuth ? 'omit' : 'include',
  });

  // ── Auto-refresh em 401 ───────────────────────────────────────────────────
  // Endpoints de autenticação (login, Google, registo…) devolvem 401 quando as
  // credenciais são inválidas: nesse caso mostra-se o erro, sem refresh.
  if (res.status === 401 && !noAuth && !AUTH_ENDPOINT.test(normalizedPath)) {
    // Rotas silenciosas (telemetria, actividade): não tentam refresh,
    // não mostram erros — apenas falham silenciosamente.
    if (silent) return null;

    if (!_retry) {
      const refreshed = await tryRefresh(base);
      if (refreshed) {
        // Repete o pedido original uma única vez, já com o novo cookie
        return apiFetch(path, { ...init, _retry: true });
      }
    }

    // Refresh falhou (ou o pedido repetido voltou a dar 401) → sessão expirada
    dispatchSessionExpired();
    throw new ApiError(401, 'Sessão expirada. Por favor inicie sessão novamente.', {
      code: 'session_expired',
      message: 'Sessão expirada. Por favor inicie sessão novamente.',
    });
  }

  if (!res.ok) {
    // Rotas silenciosas falham sem lançar excepção
    if (silent) return null;
    throw await buildError(res);
  }

  if (res.status === 204) return null;
  return res.json();
}

// ─── Logout ───────────────────────────────────────────────────────────────────
export async function apiLogout(): Promise<void> {
  try {
    await apiFetch('/auth/logout', { method: 'POST', body: '{}' });
  } catch { /* silencioso */ }
  dispatchSessionExpired();
}
