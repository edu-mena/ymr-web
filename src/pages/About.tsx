import { useState, useEffect, useRef, useCallback } from 'react';
import PartnersCarousel from '../components/PartnersCarousel';
import {
  Target, Eye, Heart,
  Star, TrendingUp,
  Loader2, AlertCircle,
  Shield, Users, Award, Zap, CheckCircle,
  Trophy, BarChart, Building, Clock, MapPin, ThumbsUp,
  ChevronLeft, ChevronRight,
} from 'lucide-react';
import { apiFetch } from '../services/api';

const LUCIDE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Target, Eye, Heart, Star, TrendingUp,
  Shield, Users, Award, Zap, CheckCircle,
  Trophy, BarChart, Building, Clock, MapPin,
  ThumbsUp,
};

interface AboutData {
  mission: { title: string; subtitle: string; description: string } | null;
  vision: { title: string; subtitle: string; description: string } | null;
  values: { title: string; description: string; items: Array<{ icon: string; title: string; description: string }> };
  stats: { title: string; description: string; items: Array<{ number: string; label: string; icon: string }> };
  testimonial: { quote: string; meta: { authorName?: string; authorRole?: string; avatar?: string } };
}

const DEFAULT_VALUES: AboutData['values']['items'] = [
  { icon: 'Shield', title: 'Quality', description: 'We deliver high-quality products and services that exceed expectations.' },
  { icon: 'Heart', title: 'Integrity', description: 'We operate with honesty, transparency, and trust in every relationship.' },
  { icon: 'Star', title: 'Excellence', description: 'We strive for excellence in everything we do to ensure customer satisfaction.' },
  { icon: 'Zap', title: 'Innovation', description: 'We embrace new technologies and methods to stay ahead in the industry.' },
];

const DEFAULT_STATS: AboutData['stats']['items'] = [
  { icon: 'Users', number: '500+', label: 'Happy Clients' },
  { icon: 'Clock', number: '10+', label: 'Years Experience' },
  { icon: 'Building', number: '50+', label: 'Projects Completed' },
  { icon: 'Trophy', number: '15+', label: 'Awards Won' },
];

const DEFAULT_VALUES_TITLE = 'Values That Drive Us';
const DEFAULT_VALUES_DESC = 'These principles guide every decision we make';
const DEFAULT_STATS_TITLE = 'Our Track Record';
const DEFAULT_STATS_DESC = 'Real results that reflect our commitment';

const GALLERY_SLIDES = [
  {
    src: 'https://ymrindustrial.com/assets/gallery/1.jpg',
    caption: 'Team Work',
    sub: 'Experts delivering precision on every project',
  },
  {
    src: 'https://ymrindustrial.com/assets/gallery/2.jpg',
    caption: 'Our awesome collaborative team',
    sub: 'A young and dynamic team, ready to serve you',
  },
  {
    src: 'https://ymrindustrial.com/assets/gallery/3.jpg',
    caption: 'Our awesome collaborative team',
    sub: 'New generation and old hands, working together to serve you',
  },
  {
    src: 'https://ymrindustrial.com/assets/gallery/4.jpg',
    caption: 'Proffessional, careful and Precise',
    sub: 'Every equipment, tool and accessory is carefully selected, tested and delivered to meet your needs',
  },
  {
    src: 'https://ymrindustrial.com/assets/gallery/5.jpg',
    caption: 'Our awesome collaborative team',
    sub: 'New generation and old hands, working together to serve you',
  },
  {
    src: 'https://ymrindustrial.com/assets/gallery/6.jpg',
    caption: 'More than a Team, a Family',
    sub: 'We are more than just colleagues; we are a family that supports and grows together',
  },
  {
    src: 'https://ymrindustrial.com/assets/gallery/8.jpg',
    caption: 'Proffessional, careful and Precise',
    sub: 'Where craftsmanship meets engineering',
  },
];

const COMPANY_IMAGES = [
  { src: 'https://ymrindustrial.com/assets/about/team.jpg', alt: 'Our team' },
  { src: 'https://ymrindustrial.com/assets/gallery/8.jpg', alt: 'Gallery Image' },
  { src: 'https://ymrindustrial.com/assets/gallery/5.jpg', alt: 'Gallery Image' },
  { src: 'https://ymrindustrial.com/assets/gallery/3.jpg', alt: 'Gallery Image' },
];

const GallerySlider = () => {
  const [current, setCurrent] = useState(0);
  const [fading, setFading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const goTo = useCallback((index: number) => {
    setFading(true);
    setTimeout(() => {
      setCurrent(index);
      setFading(false);
    }, 300);
  }, []);

  const next = useCallback(() => {
    goTo((current + 1) % GALLERY_SLIDES.length);
  }, [current, goTo]);

  const prev = useCallback(() => {
    goTo((current - 1 + GALLERY_SLIDES.length) % GALLERY_SLIDES.length);
  }, [current, goTo]);

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(next, 5000);
  }, [next]);

  useEffect(() => {
    timerRef.current = setInterval(next, 5000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [next]);

  const handlePrev = () => { prev(); resetTimer(); };
  const handleNext = () => { next(); resetTimer(); };
  const handleDot = (i: number) => { goTo(i); resetTimer(); };

  const slide = GALLERY_SLIDES[current];

  return (
    <div className="relative w-full rounded-2xl overflow-hidden shadow-2xl bg-gray-900">
      {/* Stage */}
      <div className="relative h-[480px] md:h-[580px]">

        {/* Blurred backdrop — fills dead space for portrait images */}
        <img
          src={slide.src}
          aria-hidden
          className={`absolute inset-0 w-full h-full object-cover scale-125 blur-2xl saturate-150 transition-opacity duration-500 ${fading ? 'opacity-0' : 'opacity-60'}`}
        />
        <div className="absolute inset-0 bg-black/50" />

        {/* Main image — object-contain so vertical images show fully */}
        <img
          src={slide.src}
          alt={slide.caption}
          className={`relative z-10 w-full h-full object-contain drop-shadow-[0_8px_40px_rgba(0,0,0,0.6)] transition-all duration-500 ${fading ? 'opacity-0 scale-[0.97]' : 'opacity-100 scale-100'}`}
        />

        {/* Bottom gradient for caption legibility */}
        <div className="absolute inset-x-0 bottom-0 z-20 h-44 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

        {/* Caption */}
        <div className={`absolute bottom-14 left-8 right-24 z-30 text-white transition-all duration-300 ${fading ? 'opacity-0 translate-y-3' : 'opacity-100 translate-y-0'}`}>
          <p className="text-xs font-semibold tracking-widest uppercase text-blue-300 mb-2">{slide.sub}</p>
          <h3 className="text-xl md:text-2xl font-bold leading-snug">{slide.caption}</h3>
        </div>

        {/* Slide counter */}
        <div className="absolute top-4 right-4 z-30 bg-black/50 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full tabular-nums">
          {current + 1} / {GALLERY_SLIDES.length}
        </div>

        {/* Arrows — always visible, subtle */}
        <button
          onClick={handlePrev}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-30 bg-black/40 backdrop-blur-sm hover:bg-white/25 active:scale-95 text-white p-3 rounded-full transition-all duration-200"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          onClick={handleNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-30 bg-black/40 backdrop-blur-sm hover:bg-white/25 active:scale-95 text-white p-3 rounded-full transition-all duration-200"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Dots — mobile only */}
      <div className="flex md:hidden items-center justify-center gap-2 py-3 bg-gray-950">
        {GALLERY_SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => handleDot(i)}
            className={`transition-all duration-300 rounded-full ${
              i === current ? 'w-6 h-2 bg-white' : 'w-2 h-2 bg-white/30 hover:bg-white/60'
            }`}
          />
        ))}
      </div>

      {/* Thumbnail strip — desktop */}
      <div className="hidden md:flex bg-gray-950 border-t border-white/10">
        {GALLERY_SLIDES.map((s, i) => (
          <button
            key={i}
            onClick={() => handleDot(i)}
            className={`flex-1 h-20 overflow-hidden relative transition-all duration-200 ${
              i === current ? 'opacity-100' : 'opacity-30 hover:opacity-60'
            }`}
          >
            <img src={s.src} alt={s.caption} className="w-full h-full object-cover" />
            {i === current && (
              <div className="absolute inset-x-0 top-0 h-[3px] bg-blue-400" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

const About = () => {
  const [data, setData] = useState<AboutData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch('/about')
      .then((res) => {
        setData(res?.data);
        setError(null);
      })
      .catch((err: Error) => {
        console.error('Error loading About:', err);
        setError(err.message || 'Error loading data');
        setData(null);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen page-content bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto" />
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen page-content bg-white flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const d = data;
  const mission = d?.mission;
  const vision = d?.vision;
  const hasRealData = !!(mission || vision || d?.values?.items?.length || d?.stats?.items?.length || d?.testimonial?.quote);

  if (!hasRealData) {
    return (
      <div className="min-h-screen page-content bg-white">
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-center text-gray-500">No data available yet.</p>
          </div>
        </section>
      </div>
    );
  }

  const valuesItems = d?.values?.items?.length ? d.values.items : DEFAULT_VALUES;
  const statsItems = d?.stats?.items?.length ? d.stats.items : DEFAULT_STATS;
  const valuesTitle = d?.values?.title || DEFAULT_VALUES_TITLE;
  const valuesDesc = d?.values?.description || DEFAULT_VALUES_DESC;
  const statsTitle = d?.stats?.title || DEFAULT_STATS_TITLE;
  const statsDesc = d?.stats?.description || DEFAULT_STATS_DESC;

  return (
    <div className="min-h-screen page-content bg-white">

      {/* ===== MISSÃO E VISÃO ===== */}
      {mission || vision ? (
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                {mission && (
                  <div className="mb-12">
                    <div className="flex items-center mb-6">
                      <div className="p-3 bg-blue-100 rounded-xl mr-4">
                        <Target className="h-8 w-8 text-blue-900" />
                      </div>
                      <div>
                        <h2 className="text-3xl font-bold text-gray-900">{mission.title}</h2>
                        {mission.subtitle && (
                          <p className="text-gray-600 mt-1">{mission.subtitle}</p>
                        )}
                      </div>
                    </div>
                    <p className="text-lg text-gray-600 leading-relaxed">{mission.description}</p>
                  </div>
                )}

                {vision && (
                  <div>
                    <div className="flex items-center mb-6">
                      <div className="p-3 bg-green-100 rounded-xl mr-4">
                        <Eye className="h-8 w-8 text-blue-900" />
                      </div>
                      <div>
                        <h2 className="text-3xl font-bold text-gray-900">{vision.title}</h2>
                        {vision.subtitle && (
                          <p className="text-gray-600 mt-1">{vision.subtitle}</p>
                        )}
                      </div>
                    </div>
                    <p className="text-lg text-gray-600 leading-relaxed">{vision.description}</p>
                  </div>
                )}
              </div>

              {/* Image grid 2×2 */}
              <div className="grid grid-cols-2 gap-3">
                {COMPANY_IMAGES.map((img, i) => (
                  <div
                    key={i}
                    className={`relative rounded-2xl overflow-hidden shadow-lg ${i === 0 ? 'row-span-2 h-full min-h-[300px]' : 'h-[160px]'}`}
                  >
                    <img
                      src={img.src}
                      alt={img.alt}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                    {i === 0 && (
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* ===== VALORES ===== */}
      {hasRealData && (
        <section className="py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <div className="inline-flex items-center space-x-2 bg-blue-100 rounded-full px-4 py-2 mb-6">
                <Heart className="h-5 w-5 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">Our Values</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">{valuesTitle}</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">{valuesDesc}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {valuesItems.map((v: { icon?: string; title: string; description: string }) => {
                const Icon = (v.icon && LUCIDE_ICONS[v.icon]) || Heart;
                return (
                  <div
                    key={v.title}
                    className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 text-center group"
                  >
                    <div className="bg-gray-100 p-4 rounded-2xl w-16 h-16 mx-auto mb-6 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <Icon className="h-8 w-8 text-blue-900" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">{v.title}</h3>
                    <p className="text-gray-600 leading-relaxed">{v.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ===== GALERIA DE SLIDES ===== */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <div className="inline-flex items-center space-x-2 bg-gray-100 rounded-full px-4 py-2 mb-4">
              <Building className="h-4 w-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">Our World</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Behind the Scenes</h2>
            <p className="mt-3 text-gray-500 max-w-2xl mx-auto">A glimpse into our facilities, team, and the projects that define who we are.</p>
          </div>
          <GallerySlider />
        </div>
      </section>

      {/* ===== TRACK RECORD (STATS) com imagem de fundo ===== */}
      {hasRealData && (
        <section
          className="py-24 relative bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('https://ymrindustrial.com/assets/about/facility-wide.jpg')" }}
        >
          {/* Overlay semi-transparente azul */}
          <div className="absolute inset-0 bg-blue-900/80 backdrop-blur-[1px]" />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
                <TrendingUp className="h-5 w-5 text-white" />
                <span className="text-sm font-medium text-white">Statistics</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">{statsTitle}</h2>
              <p className="text-xl text-blue-100 max-w-3xl mx-auto">{statsDesc}</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {statsItems.map((stat: { icon?: string; number: string; label: string }) => {
                const Icon = (stat.icon && LUCIDE_ICONS[stat.icon]) || Star;
                return (
                  <div
                    key={stat.label}
                    className="text-center bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 hover:bg-white/20 transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className="flex justify-center mb-4">
                      <div className="p-3 bg-white/20 rounded-xl">
                        <Icon className="h-8 w-8 text-white" />
                      </div>
                    </div>
                    <div className="text-4xl md:text-5xl font-bold text-white mb-2">{stat.number}</div>
                    <div className="text-blue-200 font-medium">{stat.label}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ===== PARCEIROS ===== */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <PartnersCarousel />
        </div>
      </section>

      {/* ===== DEPOIMENTO ===== */}
      {d?.testimonial?.quote && (
        <section className="py-20 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="bg-gray-50 rounded-3xl p-12 shadow-lg">
              <div className="flex justify-center mb-8">
                <div className="flex space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-6 w-6 text-yellow-400 fill-current" />
                  ))}
                </div>
              </div>
              <blockquote className="text-2xl md:text-3xl font-medium text-gray-900 mb-8 leading-relaxed">
                "{d.testimonial.quote}"
              </blockquote>
              <div className="flex items-center justify-center">
                {d.testimonial.meta?.avatar ? (
                  <img
                    src={d.testimonial.meta.avatar}
                    alt="Client"
                    className="w-16 h-16 rounded-full mr-4 border-4 border-white shadow-lg"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full mr-4 border-4 border-white shadow-lg bg-blue-600 flex items-center justify-center text-white text-xl font-bold">
                    {(d.testimonial.meta?.authorName || '')[0] || '?'}
                  </div>
                )}
                <div className="text-left">
                  <div className="font-semibold text-gray-900">{d.testimonial.meta?.authorName || 'Cliente'}</div>
                  <div className="text-gray-600">{d.testimonial.meta?.authorRole || ''}</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default About;
