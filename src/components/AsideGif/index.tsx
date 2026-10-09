// src/components/AsideGif/index.tsx
// Banner lateral (imagem ou GIF). Opcionalmente com link (publicidade do admin).
interface AsideGifProps {
  img: string;
  title: string;
  srcSet?: string;
  link?: string;
  newTab?: boolean;
}

const isExternal = (url: string) => /^https?:\/\//i.test(url);

export default function AsideGif({ img, title, srcSet, link, newTab }: AsideGifProps) {
  const image = (
    <img
      src={img}
      srcSet={srcSet}
      sizes={srcSet ? "320px" : undefined}
      alt={title}
      loading="lazy"
      decoding="async"
      className="w-full h-auto object-contain max-h-[600px] mx-auto"
    />
  );

  return (
    <div className="bg-gray-700 rounded-xl shadow-xl overflow-hidden">
      <div className="relative w-full">
        {link ? (
          <a
            href={link}
            {...(newTab || isExternal(link) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {image}
          </a>
        ) : (
          image
        )}
      </div>
    </div>
  );
}
