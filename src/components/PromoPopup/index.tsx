// src/components/PromoPopup/index.tsx
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Gauge, ShieldCheck, Thermometer, X, Zap } from "lucide-react";

// Popup promocional dedicado à marca MOLYKOTE.
type Props = { open: boolean; onClose: () => void; logo?: string };

const MOLYKOTE_LINK = `/products?search=${encodeURIComponent("Molykote")}`;

const benefits = [
  {
    key: "temp",
    label: "Extreme temperatures",
    tagline: "Reliable lubrication in heat and cold",
    icon: Thermometer,
    gradient: "from-red-500 to-red-700",
  },
  {
    key: "load",
    label: "High loads & pressure",
    tagline: "Protection against wear and seizure",
    icon: Gauge,
    gradient: "from-blue-600 to-blue-900",
  },
  {
    key: "life",
    label: "Longer equipment life",
    tagline: "Fewer stoppages, lower maintenance costs",
    icon: ShieldCheck,
    gradient: "from-emerald-500 to-emerald-700",
  },
];

export default function PromoPopup({ open, onClose, logo }: Props) {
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
              <span className="text-amber-200">Featured brand</span>
            </div>
            {logo && (
              <img
                src={logo}
                alt="MOLYKOTE"
                className="h-14 w-auto max-w-[180px] object-contain bg-white rounded-lg p-2 mb-4"
              />
            )}
            <h3 className="text-2xl font-bold leading-tight mb-2">
              MOLYKOTE<sup className="text-sm align-super">®</sup> specialty lubricants
            </h3>
            <p className="text-white/65 text-sm leading-relaxed">
              High-performance greases, pastes, oils and coatings for demanding industrial applications.
            </p>
          </div>
        </div>

        {/* Benefícios */}
        <div className="px-6 pt-5 pb-4 space-y-3">
          {benefits.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.key}
                className="flex items-center gap-4 rounded-xl px-4 py-3 border border-gray-100"
              >
                <div
                  className={`flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br ${b.gradient} flex items-center justify-center`}
                >
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm leading-none mb-0.5">{b.label}</p>
                  <p className="text-xs text-gray-400">{b.tagline}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="px-6 pb-6 pt-1">
          <Link
            to={MOLYKOTE_LINK}
            onClick={onClose}
            className="w-full inline-flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 active:bg-gray-950 text-white font-semibold text-sm py-3.5 rounded-xl transition-colors"
          >
            View MOLYKOTE products <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/contact"
            onClick={onClose}
            className="block text-center text-xs text-gray-500 hover:text-gray-700 underline mt-3"
          >
            Need help choosing? Talk to our technical team
          </Link>
        </div>
      </div>
    </div>
  );
}