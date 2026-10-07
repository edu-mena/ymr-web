// src/hooks/useHeroSlides.ts
//
// Slides do hero geridos no admin (GET /content/slides?placement=hero).
// - A última resposta fica em localStorage para a visita seguinte mostrar o
//   hero de imediato (depois é atualizado em segundo plano).
// - Na primeira visita, enquanto não há resposta, `slides` é null → o
//   componente mostra um placeholder com a mesma altura (sem CLS).
// - Se a API falhar, demorar demasiado ou não devolver slides, usa os slides
//   de recurso de data/heroSlides.ts.
import { useEffect, useState } from 'react';
import { apiFetch } from '../services/api';
import { heroSlides as fallbackSlides } from '../data/heroSlides';
import type { CTAButton, HeroOverlay, HeroSlide } from '../types';

const CACHE_PREFIX = 'ymr_hero_slides_v1';
/** Tempo máximo de placeholder na primeira visita antes de mostrar os slides de recurso. */
const FIRST_VISIT_TIMEOUT_MS = 3000;
const OVERLAYS: HeroOverlay[] = ['left', 'full', 'bottom', 'none'];

export type HeroSlidesSource = 'loading' | 'cache' | 'api' | 'fallback';

type ApiButton = { text?: unknown; link?: unknown; variant?: unknown; new_tab?: unknown };
type ApiSlide = {
  id?: unknown;
  title?: unknown;
  subtitle?: unknown;
  description?: unknown;
  buttons?: unknown;
  image?: unknown;
  image_srcset?: unknown;
  image_mobile?: unknown;
  image_mobile_srcset?: unknown;
  image_alt?: unknown;
  focal_x?: unknown;
  focal_y?: unknown;
  overlay?: unknown;
  overlay_strength?: unknown;
};

const str = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : null);
const num = (v: unknown, fallback: number, min: number, max: number): number => {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

function mapButton(raw: ApiButton): CTAButton | null {
  const text = str(raw?.text);
  const link = str(raw?.link);
  if (!text || !link) return null;
  // Defesa adicional: só caminhos internos ou https (o servidor já valida).
  if (!/^\/(?!\/)/.test(link) && !/^https:\/\//i.test(link)) return null;
  return {
    text,
    link,
    variant: raw?.variant === 'secondary' ? 'secondary' : 'primary',
    newTab: raw?.new_tab === true,
  };
}

function mapApiSlide(raw: ApiSlide): HeroSlide | null {
  const image = str(raw?.image);
  const title = str(raw?.title);
  if (!image || !title) return null;
  const buttons = Array.isArray(raw.buttons)
    ? (raw.buttons as ApiButton[]).map(mapButton).filter((b): b is CTAButton => b !== null).slice(0, 2)
    : [];
  const overlay = OVERLAYS.includes(raw.overlay as HeroOverlay) ? (raw.overlay as HeroOverlay) : 'left';
  return {
    id: str(raw.id) ?? image,
    image,
    imageSrcset: str(raw.image_srcset),
    imageMobile: str(raw.image_mobile),
    imageMobileSrcset: str(raw.image_mobile_srcset),
    imageAlt: typeof raw.image_alt === 'string' ? raw.image_alt : '',
    title,
    subtitle: str(raw.subtitle),
    description: str(raw.description),
    buttons,
    focalX: num(raw.focal_x, 50, 0, 100),
    focalY: num(raw.focal_y, 50, 0, 100),
    overlay,
    overlayStrength: num(raw.overlay_strength, 60, 0, 90),
  };
}

function isValidCached(s: unknown): s is HeroSlide {
  const v = s as HeroSlide;
  return !!v && typeof v.image === 'string' && typeof v.title === 'string' && Array.isArray(v.buttons);
}

function readCache(key: string): HeroSlide[] | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed?.slides) ? parsed.slides.filter(isValidCached) : [];
    return list.length > 0 ? list : null;
  } catch {
    return null;
  }
}

function writeCache(key: string, slides: HeroSlide[]) {
  try {
    localStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), slides }));
  } catch { /* armazenamento indisponível ou cheio */ }
}

function removeCache(key: string) {
  try { localStorage.removeItem(key); } catch { /* ignorar */ }
}

export function useHeroSlides(locale?: 'pt' | 'en') {
  const key = `${CACHE_PREFIX}:${locale ?? 'all'}`;

  const [state, setState] = useState<{ slides: HeroSlide[] | null; source: HeroSlidesSource }>(() => {
    const cached = readCache(key);
    return cached ? { slides: cached, source: 'cache' } : { slides: null, source: 'loading' };
  });

  useEffect(() => {
    let cancelled = false;

    // Mudança de idioma: tenta primeiro a cache desse idioma.
    const cached = readCache(key);
    if (cached) {
      setState(prev => (prev.source === 'api' ? prev : { slides: cached, source: 'cache' }));
    }

    // Primeira visita sem cache: não deixar o placeholder indefinidamente.
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      setState(prev => (prev.slides ? prev : { slides: fallbackSlides, source: 'fallback' }));
    }, FIRST_VISIT_TIMEOUT_MS);

    const params = new URLSearchParams({ placement: 'hero' });
    if (locale) params.set('locale', locale);

    apiFetch(`/content/slides?${params.toString()}`, { noAuth: true })
      .then(res => {
        if (cancelled) return;
        const list: HeroSlide[] = Array.isArray(res?.data)
          ? (res.data as ApiSlide[]).map(mapApiSlide).filter((s): s is HeroSlide => s !== null)
          : [];

        if (list.length > 0) {
          writeCache(key, list);
          setState(prev =>
            prev.slides && JSON.stringify(prev.slides) === JSON.stringify(list)
              ? { slides: prev.slides, source: 'api' }
              : { slides: list, source: 'api' }
          );
        } else {
          // Nenhum slide ativo no admin → slides de recurso.
          removeCache(key);
          setState({ slides: fallbackSlides, source: 'fallback' });
        }
      })
      .catch(() => {
        if (cancelled) return;
        // Mantém a cache (se existir); caso contrário usa os slides de recurso.
        setState(prev => (prev.slides ? prev : { slides: fallbackSlides, source: 'fallback' }));
      })
      .finally(() => window.clearTimeout(timer));

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [key, locale]);

  return state;
}
