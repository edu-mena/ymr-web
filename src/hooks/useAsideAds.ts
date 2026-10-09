// src/hooks/useAsideAds.ts
//
// Publicidade do aside da homepage, gerida no admin (Conteúdo › Publicidade):
//   aside_media    → banner lateral (o site usa o primeiro ativo)
//   aside_carousel → carrossel lateral (todos os ativos, pela ordem do admin)
// Devolve null em cada bloco enquanto carrega, se a API falhar ou se não
// houver anúncios ativos — a Home usa então o conteúdo predefinido.
import { useEffect, useState } from 'react';
import { apiFetch } from '../services/api';

export type AsideAd = {
  id: string;
  src: string;
  srcSet?: string;
  alt: string;
  link?: string;
  newTab?: boolean;
};

type ApiSlide = {
  id?: unknown;
  title?: unknown;
  image?: unknown;
  image_srcset?: unknown;
  image_alt?: unknown;
  buttons?: { link?: unknown; new_tab?: unknown }[];
};

function mapAd(raw: ApiSlide): AsideAd | null {
  if (typeof raw?.image !== 'string' || !raw.image) return null;
  const btn = Array.isArray(raw.buttons) ? raw.buttons[0] : undefined;
  const link = typeof btn?.link === 'string' && (/^\/(?!\/)/.test(btn.link) || /^https:\/\//i.test(btn.link)) ? btn.link : undefined;
  return {
    id: String(raw.id ?? raw.image),
    src: raw.image,
    srcSet: typeof raw.image_srcset === 'string' && raw.image_srcset ? raw.image_srcset : undefined,
    alt: typeof raw.image_alt === 'string' && raw.image_alt ? raw.image_alt : typeof raw.title === 'string' ? raw.title : 'Advertisement',
    link,
    newTab: btn?.new_tab === true,
  };
}

async function load(placement: string): Promise<AsideAd[]> {
  const res = await apiFetch(`/content/slides?placement=${placement}`, { noAuth: true, silent: true });
  return Array.isArray(res?.data) ? (res.data as ApiSlide[]).map(mapAd).filter((a): a is AsideAd => a !== null) : [];
}

export function useAsideAds() {
  const [banner, setBanner] = useState<AsideAd | null>(null);
  const [carousel, setCarousel] = useState<AsideAd[] | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([load('aside_media'), load('aside_carousel')]).then(([b, c]) => {
      if (cancelled) return;
      if (b.status === 'fulfilled' && b.value.length) setBanner(b.value[0]);
      if (c.status === 'fulfilled' && c.value.length) setCarousel(c.value);
      setReady(true);
    });
    return () => { cancelled = true; };
  }, []);

  return { banner, carousel, ready };
}
