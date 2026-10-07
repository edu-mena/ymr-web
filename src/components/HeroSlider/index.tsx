// src/components/HeroSlider/index.tsx
//
// Slideshow principal da homepage.
// NOTA: a marcação de <HeroSlideView> é copiada para o admin
// (_ymr-admin/src/components/content/HeroSlidePreview.tsx) para a
// pré-visualização ser fiel. Se alterares classes aqui, atualiza lá também.
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useAutoSlide } from "../../hooks/useAutoSlide";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import type { CTAButton, HeroOverlay, HeroSlide } from "../../types";

const SWIPE_THRESHOLD_PX = 50;
/** Se a 1.ª imagem demorar, começa a carregar a seguinte na mesma após este tempo. */
const NEXT_IMAGE_DELAY_MS = 2500;

// ─── Overlay ─────────────────────────────────────────────────────────────────
export function heroOverlayStyle(
  overlay: HeroOverlay = "left",
  strength = 60
): React.CSSProperties | undefined {
  const a = Math.min(90, Math.max(0, strength)) / 100;
  const half = +(a * 0.5).toFixed(3);
  switch (overlay) {
    case "none":
      return undefined;
    case "full":
      return { background: `rgba(0,0,0,${a})` };
    case "bottom":
      return {
        background: `linear-gradient(to top, rgba(0,0,0,${a}) 0%, rgba(0,0,0,${half}) 45%, rgba(0,0,0,0) 100%)`,
      };
    case "left":
    default:
      return {
        background: `linear-gradient(to right, rgba(0,0,0,${a}) 0%, rgba(0,0,0,${half}) 50%, rgba(0,0,0,0) 100%)`,
      };
  }
}

// ─── Botão de CTA ────────────────────────────────────────────────────────────
const isExternal = (link: string) => /^https?:\/\//i.test(link);

function SlideButton({ button }: { button: CTAButton }) {
  const className = `inline-flex items-center gap-2 px-4 py-2.5 md:py-3 rounded-lg font-medium transition motion-safe:hover:scale-[1.03] md:motion-safe:hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/40 ${
    button.variant === "secondary"
      ? "bg-transparent border-2 border-white text-white hover:bg-white hover:text-gray-900"
      : "bg-blue-900 text-white"
  }`;
  const content = (
    <>
      {button.text}
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
      {button.newTab && <span className="sr-only"> (abre num novo separador)</span>}
    </>
  );

  if (button.newTab) {
    return (
      <a href={button.link} target="_blank" rel="noopener noreferrer" className={className}>
        {content}
      </a>
    );
  }
  if (isExternal(button.link)) {
    return (
      <a href={button.link} className={className}>
        {content}
      </a>
    );
  }
  return (
    <Link to={button.link} className={className}>
      {content}
    </Link>
  );
}

// ─── Um slide (apresentação pura) ────────────────────────────────────────────
type SlideViewProps = {
  slide: HeroSlide;
  /** false = ainda não carregar a imagem (fundo neutro). */
  loadImage?: boolean;
  priority?: boolean;
  onImageLoad?: () => void;
};

export function HeroSlideView({ slide, loadImage = true, priority = false, onImageLoad }: SlideViewProps) {
  const overlay = slide.overlay ?? "left";
  const overlayStyle = heroOverlayStyle(overlay, slide.overlayStrength ?? 60);
  const objectPosition = `${slide.focalX ?? 50}% ${slide.focalY ?? 50}%`;
  // React 18 não reconhece `fetchPriority`; o atributo em minúsculas passa tal e qual.
  const priorityAttrs = { fetchpriority: priority ? "high" : "low" } as Record<string, string>;

  return (
    <>
      {loadImage && (
        <picture>
          {slide.imageMobile && (
            <source
              media="(max-width: 767px)"
              srcSet={slide.imageMobileSrcset || slide.imageMobile}
              sizes="100vw"
            />
          )}
          <img
            src={slide.image}
            srcSet={slide.imageSrcset || undefined}
            sizes="100vw"
            alt={slide.imageAlt || ""}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition }}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            onLoad={onImageLoad}
            {...priorityAttrs}
          />
        </picture>
      )}

      {overlayStyle && <div className="absolute inset-0" style={overlayStyle} aria-hidden="true" />}

      <div
        className={`relative z-10 flex h-full ${
          overlay === "bottom" ? "items-end pb-14 md:pb-20" : "items-center"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-3xl bg-black/20 backdrop-blur-[2px] md:bg-transparent md:backdrop-blur-0 rounded-xl p-4 md:p-0">
            <h2 className="text-3xl md:text-6xl lg:text-7xl font-bold mb-3 md:mb-4 text-white">
              {slide.title}
            </h2>
            {slide.subtitle && (
              <p className="hidden md:block text-base md:text-xl lg:text-2xl font-medium mb-3 md:mb-4 text-white/90">
                {slide.subtitle}
              </p>
            )}
            {slide.description && (
              <p className="text-sm md:text-lg lg:text-xl text-gray-200 mb-6 md:mb-8 leading-relaxed md:leading-loose line-clamp-3 md:line-clamp-none">
                {slide.description}
              </p>
            )}
            {slide.buttons.length > 0 && (
              <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
                {slide.buttons.slice(0, 2).map((b, idx) => (
                  <SlideButton key={idx} button={b} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Placeholder (mesma altura → sem CLS) ────────────────────────────────────
export function HeroPlaceholder({ heightClass = "h-[70vh]" }: { heightClass?: string }) {
  return (
    <section
      className={`relative overflow-hidden bg-gray-800 ${heightClass}`}
      aria-busy="true"
      aria-label="A carregar destaques"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700 motion-safe:animate-pulse" />
      <div className="relative z-10 flex items-center h-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-3xl space-y-4" aria-hidden="true">
            <div className="h-10 md:h-16 w-3/4 rounded-lg bg-white/10" />
            <div className="h-4 md:h-6 w-full rounded bg-white/10" />
            <div className="h-4 md:h-6 w-5/6 rounded bg-white/10" />
            <div className="flex gap-3 pt-4">
              <div className="h-11 w-36 rounded-lg bg-white/10" />
              <div className="h-11 w-36 rounded-lg bg-white/10" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Carrossel ───────────────────────────────────────────────────────────────
type Props = {
  slides: HeroSlide[];
  delay?: number;
  heightClass?: string;
  label?: string;
};

const HeroSlider: React.FC<Props> = ({
  slides,
  delay = 6000,
  heightClass = "h-[70vh]",
  label = "Destaques",
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const { index, next, prev, goTo, pause, resume, isPlaying, togglePlaying } = useAutoSlide(
    slides.length,
    delay,
    reducedMotion
  );
  const current = Math.min(index, Math.max(0, slides.length - 1));
  const total = slides.length;

  // Só carrega as imagens do slide atual e do seguinte (depois da 1.ª imagem).
  const [firstReady, setFirstReady] = useState(false);
  const [allowed, setAllowed] = useState<Set<number>>(() => new Set([0]));

  useEffect(() => {
    const t = window.setTimeout(() => setFirstReady(true), NEXT_IMAGE_DELAY_MS);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    setAllowed(prevSet => {
      const nextSet = new Set(prevSet);
      nextSet.add(current);
      if (firstReady && total > 1) nextSet.add((current + 1) % total);
      return nextSet.size === prevSet.size ? prevSet : nextSet;
    });
  }, [current, firstReady, total]);

  // Swipe em ecrãs táteis (não bloqueia toques nos botões).
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || total < 2) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) next();
      else prev();
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    }
  };

  // Pausa temporária enquanto o foco está dentro do carrossel.
  const onBlur = useCallback(
    (e: React.FocusEvent<HTMLElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) resume();
    },
    [resume]
  );

  if (total === 0) return null;

  const controlClass =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/40";

  return (
    <section
      className={`relative overflow-hidden bg-gray-900 ${heightClass}`}
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocus={pause}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
    >
      <div
        className="relative h-full"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        aria-live={isPlaying ? "off" : "polite"}
      >
        {slides.map((s, i) => {
          const active = i === current;
          return (
            <div
              key={s.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} de ${total}: ${s.title}`}
              aria-hidden={active ? undefined : true}
              inert={active ? undefined : ""}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out motion-reduce:transition-none ${
                active ? "opacity-100 z-[1]" : "opacity-0 pointer-events-none"
              }`}
            >
              <HeroSlideView
                slide={s}
                loadImage={allowed.has(i)}
                priority={i === 0}
                onImageLoad={i === 0 ? () => setFirstReady(true) : undefined}
              />
            </div>
          );
        })}
      </div>

      {total > 1 && (
        <>
          <button
            type="button"
            aria-label="Slide anterior"
            onClick={prev}
            className={`hidden sm:flex items-center justify-center absolute left-3 md:left-4 top-1/2 -translate-y-1/2 z-20 p-2.5 md:p-3 rounded-full bg-white/30 hover:bg-white/40 text-white transition ${controlClass}`}
          >
            <ChevronLeft className="h-5 w-5 md:h-6 md:w-6" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Slide seguinte"
            onClick={next}
            className={`hidden sm:flex items-center justify-center absolute right-3 md:right-4 top-1/2 -translate-y-1/2 z-20 p-2.5 md:p-3 rounded-full bg-white/30 hover:bg-white/40 text-white transition ${controlClass}`}
          >
            <ChevronRight className="h-5 w-5 md:h-6 md:w-6" aria-hidden="true" />
          </button>

          {/* Indicadores + pausa */}
          <div className="absolute bottom-2 md:bottom-4 inset-x-0 z-20 flex items-center justify-center gap-1">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Ir para o slide ${i + 1}: ${s.title}`}
                aria-current={i === current ? "true" : undefined}
                onClick={() => goTo(i)}
                className={`p-2 rounded-full ${controlClass}`}
              >
                <span
                  className={`block w-2.5 h-2.5 md:w-3 md:h-3 rounded-full transition-all duration-200 ${
                    i === current ? "bg-blue-600 scale-110 md:scale-125" : "bg-white/70"
                  }`}
                />
              </button>
            ))}
            <button
              type="button"
              onClick={togglePlaying}
              aria-label={isPlaying ? "Pausar apresentação" : "Retomar apresentação"}
              title={isPlaying ? "Pausar" : "Retomar"}
              className={`ml-2 p-2 rounded-full bg-black/30 hover:bg-black/50 text-white transition ${controlClass}`}
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </>
      )}
    </section>
  );
};

export default React.memo(HeroSlider);
