// src/components/AsideVerticalSlider/index.tsx
// Carrossel lateral de banners. Aceita `items` (publicidade do admin, com link
// opcional) ou `images` (URLs simples, uso antigo).
import { useAutoSlide } from "../../hooks/useAutoSlide";

export type AsideSlideItem = { src: string; srcSet?: string; alt?: string; link?: string; newTab?: boolean };

type Props = { images?: string[]; items?: AsideSlideItem[]; delay?: number; height?: string };

const isExternal = (url: string) => /^https?:\/\//i.test(url);

export default function AsideVerticalSlider({ images = [], items, delay = 5000 }: Props) {
  const slides: AsideSlideItem[] = items ?? images.map((src) => ({ src }));
  const { index, pause, resume, goTo } = useAutoSlide(slides.length, delay, false);
  if (slides.length === 0) return null;

  return (
    <div className="relative w-full" onMouseEnter={pause} onMouseLeave={resume}>
      {slides.map((s, i) => {
        const active = i === index;
        const img = (
          <img
            src={s.src}
            srcSet={s.srcSet}
            sizes={s.srcSet ? "320px" : undefined}
            alt={s.alt || `Banner ${i + 1}`}
            className="w-full h-full object-contain mx-auto"
            loading="lazy"
          />
        );
        return (
          <div
            key={i}
            aria-hidden={active ? undefined : true}
            className={`transition-opacity duration-700 ${active ? "opacity-100 relative" : "opacity-0 absolute inset-0 pointer-events-none"}`}
          >
            {s.link ? (
              <a
                href={s.link}
                tabIndex={active ? undefined : -1}
                {...(s.newTab || isExternal(s.link) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="block"
              >
                {img}
              </a>
            ) : (
              img
            )}
          </div>
        );
      })}

      {slides.length > 1 && (
        <div className="flex justify-center gap-1 py-2 bg-white">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Show banner ${i + 1}`}
              aria-current={index === i ? "true" : undefined}
              onClick={() => goTo(i)}
              className="p-1.5"
            >
              <span className={`block w-2 h-2 rounded-full ${index === i ? "bg-gray-800" : "bg-gray-300"}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
