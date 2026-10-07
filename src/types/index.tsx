// src/types/index.ts
export type CTAButton = {
  text: string;
  link: string;
  variant?: 'primary' | 'secondary';
  /** Abre num novo separador (com rel="noopener noreferrer"). */
  newTab?: boolean;
};

/** Tipo de overlay sobre a imagem do hero (contrato §5). */
export type HeroOverlay = 'left' | 'full' | 'bottom' | 'none';

export type HeroSlide = {
  id: number | string;
  /** Imagem principal (maior variante). */
  image: string;
  /** srcset da imagem desktop ("url 768w, url 1280w, …"). */
  imageSrcset?: string | null;
  /** Imagem específica para ecrãs < 768px (opcional). */
  imageMobile?: string | null;
  imageMobileSrcset?: string | null;
  /** Texto alternativo; vazio = imagem decorativa. */
  imageAlt?: string | null;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  buttons: CTAButton[];
  /** Ponto focal da imagem, 0–100 (%). */
  focalX?: number;
  focalY?: number;
  overlay?: HeroOverlay;
  /** Intensidade do overlay, 0–90 (%). */
  overlayStrength?: number;
};

export type AdSlide = {
  id: number | string;
  image: string;
  title: string;
  discount?: string;
  cta?: string;
  link?: string;
  gradient?: string;
};

export type ProductSlide = {
  id: number | string;
  name: string;
  price: string;
  originalPrice?: string;
  rating?: number;
  image: string;
  badge?: string;
};

export type NewsSlide = {
  id: number | string;
  title: string;
  summary: string;
  date: string;
  category: string;
  link: string;
  image: string;
};

export type Product = {
  id: string;
  name: string;
  description: string;
  category: string;
  subcategory_name?: string;
  brand?: string;
  model?: string;
  cod?: string;
  availability?: string;
  image: string; // thumbnail
  images?: string[]; // gallery
  features?: string[];
  price?: number;
};