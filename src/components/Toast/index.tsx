// src/components/Toast/index.tsx
//
// Notificações (toasts) leves e acessíveis, sem dependências.
//   const toast = useToast();
//   toast.success('Saved', 'Your changes were saved.');
//   toast.error('Could not send', err.message, { action: { label: 'Retry', onClick } });
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

type ToastKind = 'success' | 'error' | 'info';

interface ToastAction {
  label: string;
  onClick: () => void;
}

interface ToastOptions {
  action?: ToastAction;
  /** Duração em ms (por defeito 5 s; erros 8 s). 0 = fica até ser fechado. */
  duration?: number;
}

interface ToastItem extends ToastOptions {
  id: number;
  kind: ToastKind;
  title: string;
  description?: string;
}

interface ToastApi {
  success: (title: string, description?: string, options?: ToastOptions) => void;
  error: (title: string, description?: string, options?: ToastOptions) => void;
  info: (title: string, description?: string, options?: ToastOptions) => void;
  dismiss: (id: number) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const STYLES: Record<ToastKind, { icon: typeof Info; tone: string; iconTone: string }> = {
  success: { icon: CheckCircle2, tone: 'border-green-200', iconTone: 'text-green-600' },
  error: { icon: AlertCircle, tone: 'border-red-200', iconTone: 'text-red-600' },
  info: { icon: Info, tone: 'border-blue-200', iconTone: 'text-blue-600' },
};

function ToastCard({ toast, onDismiss: dismissById }: { toast: ToastItem; onDismiss: (id: number) => void }) {
  const { icon: Icon, tone, iconTone } = STYLES[toast.kind];
  const timer = useRef<number | null>(null);
  const duration = toast.duration ?? (toast.kind === 'error' ? 8000 : 5000);
  const id = toast.id;
  const onDismiss = useCallback(() => dismissById(id), [dismissById, id]);

  const start = useCallback(() => {
    if (duration > 0) timer.current = window.setTimeout(onDismiss, duration);
  }, [duration, onDismiss]);
  const stop = () => {
    if (timer.current) window.clearTimeout(timer.current);
  };

  useEffect(() => {
    start();
    return stop;
  }, [start]);

  return (
    <div
      role={toast.kind === 'error' ? 'alert' : 'status'}
      className={`pointer-events-auto w-full max-w-sm rounded-xl border bg-white p-4 shadow-xl ${tone} animate-fade-in`}
      onMouseEnter={stop}
      onMouseLeave={start}
      onFocus={stop}
      onBlur={start}
    >
      <div className="flex items-start gap-3">
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconTone}`} aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-gray-900">{toast.title}</p>
          {toast.description && <p className="mt-0.5 text-sm text-gray-600 break-words">{toast.description}</p>}
          {toast.action && (
            <button
              type="button"
              onClick={() => {
                toast.action?.onClick();
                onDismiss();
              }}
              className="mt-2 text-sm font-semibold text-blue-700 hover:text-blue-800 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
            >
              {toast.action.label}
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback((kind: ToastKind, title: string, description?: string, options?: ToastOptions) => {
    const id = nextId.current++;
    // Mantém no máximo 4 em simultâneo.
    setToasts((list) => [...list.slice(-3), { id, kind, title, description, ...options }]);
  }, []);

  const api = useMemo<ToastApi>(
    () => ({
      success: (t, d, o) => push('success', t, d, o),
      error: (t, d, o) => push('error', t, d, o),
      info: (t, d, o) => push('info', t, d, o),
      dismiss,
    }),
    [push, dismiss]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {/* Canto superior direito, abaixo do cabeçalho fixo (o canto inferior é do botão de contacto). */}
      <div
        className="pointer-events-none fixed right-4 top-20 md:top-32 z-[10000] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <ToastCard key={t.id} toast={t} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
