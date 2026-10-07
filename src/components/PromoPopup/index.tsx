// src/components/PromoPopup/index.tsx
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Flame, HardHat, Pickaxe, X, Zap } from "lucide-react";

type Props = { open: boolean; onClose: () => void };

const sectors = [
  {
    key: "oil",
    label: "Oil & Gas",
    tagline: "Petroleum Sector",
    icon: Flame,
    gradient: "from-orange-500 to-red-700",
    highlight: "Delivery in 72h",
    available: true,
  },
  {
    key: "construction",
    label: "Construction",
    tagline: "Civil & Infrastructure",
    icon: HardHat,
    gradient: "from-yellow-500 to-amber-700",
    highlight: "8 provinces covered",
    available: true,
  },
  {
    key: "mining",
    label: "Mining",
    tagline: "Mining & Extraction",
    icon: Pickaxe,
    gradient: "from-stone-500 to-stone-800",
    highlight: "Coming soon",
    available: false,
  },
];

export default function PromoPopup({ open, onClose }: Props) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => setVisible(true), 10);
      return () => clearTimeout(t);
    } else {
      setVisible(false);
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.65)", backdropFilter: "blur(4px)" }}
    >
      {/* Card */}
      <div
        className="relative bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl"
        style={{
          transform: visible ? "translateY(0) scale(1)" : "translateY(24px) scale(0.97)",
          opacity: visible ? 1 : 0,
          transition: "transform 0.35s cubic-bezier(.22,1,.36,1), opacity 0.3s ease",
        }}
      >
        {/* Close */}
        <button
          onClick={onClose}
          aria-label="Fechar"
          className="absolute top-4 right-4 z-10 bg-white/80 hover:bg-white rounded-full p-1.5 shadow transition-colors"
        >
          <X className="h-4 w-4 text-gray-600" />
        </button>

        {/* Header strip */}
        <div
          className="relative px-7 pt-8 pb-6 text-white overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #1e3a5f 0%, #0f2340 100%)",
          }}
        >
          {/* Decorative dot grid */}
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          />
          {/* Decorative glow */}
          <div
            className="absolute -top-12 -right-12 w-48 h-48 rounded-full opacity-20"
            style={{ background: "radial-gradient(circle, #f97316, transparent 70%)" }}
          />

          <div className="relative">
            <div className="inline-flex items-center gap-2 bg-white/15 border border-white/20 px-3 py-1 rounded-full text-xs font-semibold tracking-wide mb-4">
              <Zap className="h-3 w-3 text-amber-300" />
              <span className="text-amber-200">Industrial Solutions Platform</span>
            </div>
            <h3 className="text-2xl font-bold leading-tight mb-2">
              Find the right solution<br />for your sector
            </h3>
            <p className="text-white/65 text-sm leading-relaxed">
              Specialized equipment, fast delivery and technical support — tailored to each industry.
            </p>
          </div>
        </div>

        {/* Sector cards */}
        <div className="px-6 pt-5 pb-4 space-y-3">
          {sectors.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.key}
                className={`flex items-center gap-4 rounded-xl px-4 py-3 border transition-all ${
                  s.available
                    ? "border-gray-100 hover:border-gray-200 hover:shadow-sm cursor-pointer group"
                    : "border-gray-100 opacity-55 cursor-default"
                }`}
              >
                {/* Icon badge */}
                <div
                  className={`flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br ${s.gradient} flex items-center justify-center`}
                >
                  <Icon className="h-5 w-5 text-white" />
                </div>

                {/* Text */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm leading-none mb-0.5">{s.label}</p>
                  <p className="text-xs text-gray-400">{s.tagline}</p>
                </div>

                {/* Badge / arrow */}
                {s.available ? (
                  <span className="flex-shrink-0 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full group-hover:bg-blue-100 transition-colors whitespace-nowrap">
                    {s.highlight}
                  </span>
                ) : (
                  <span className="flex-shrink-0 text-xs font-medium text-gray-400 bg-gray-50 border border-gray-100 px-2.5 py-1 rounded-full whitespace-nowrap">
                    {s.highlight}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="px-6 pb-6 pt-1">
          <Link
            to="/catalog"
            onClick={onClose}
            className="w-full inline-flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 active:bg-gray-950 text-white font-semibold text-sm py-3.5 rounded-xl transition-colors"
          >
            Explore all solutions <ArrowRight className="h-4 w-4" />
          </Link>
          <p className="text-center text-xs text-gray-400 mt-3">
            Personalized proposal in under 24 hours
          </p>
        </div>
      </div>
    </div>
  );
}