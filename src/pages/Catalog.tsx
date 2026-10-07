import { useState } from 'react';
import {
  FileText, Clock, Award, CheckCircle, ArrowRight, HardHat,
  Pickaxe, Flame, X, ChevronRight, Package, Truck, Globe,
  Star, MessageCircle, Shield, Wrench, Cog, Download,
  Users, Zap, Phone
} from 'lucide-react';
import NewsletterSubscribe from '../components/NewsletterSubscribe';
import { Link } from 'react-router-dom';

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────
type CatalogKey = 'general' | 'oil' | 'construction' | 'mining';

interface CatalogItem {
  key: CatalogKey;
  label: string;
  icon: React.ElementType;
  gradient: string;
  bgImage: string;
  badge: string;
  available: boolean;
  description: string;
  tagline: string;
}

interface SolutionPackage {
  name: string;
  equipment: string[];
  idealFor: string;
  delivery: string;
}

interface RelatedProduct {
  name: string;
  image: string;
  category: string;
  link: string;
}

interface SolutionData {
  hero: { title: string; subtitle: string; bullets: string[] };
  problems: { title: string; desc: string }[];
  packages: SolutionPackage[];
  proof: { quote: string; client: string; stats: { label: string; value: string }[] };
  process: string[];
  relatedKeyword: string;
  relatedProducts: RelatedProduct[];
  pdfLabel: string;
  rentalHighlight: { title: string; items: string[] } | null;
  techHighlight: { title: string; items: string[] } | null;
}

// ─────────────────────────────────────────────
// CATALOG DATA
// ─────────────────────────────────────────────
const catalogs: CatalogItem[] = [
  {
    key: 'general',
    label: 'General',
    icon: FileText,
    gradient: 'from-blue-700 to-blue-900',
    bgImage: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=900&q=80',
    badge: 'Coming Soon',
    available: false,
    description: 'Complete industrial solutions for diverse operational needs across all sectors.',
    tagline: 'All Sectors',
  },
  {
    key: 'oil',
    label: 'Oil & Gas',
    icon: Flame,
    gradient: 'from-orange-600 to-red-800',
    bgImage: 'https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=900&q=80',
    badge: 'Available',
    available: true,
    description: 'Specialized equipment and services for upstream, midstream and downstream operations.',
    tagline: 'Petroleum Sector',
  },
  {
    key: 'construction',
    label: 'Construction',
    icon: HardHat,
    gradient: 'from-yellow-600 to-amber-800',
    bgImage: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=900&q=80',
    badge: 'Available',
    available: true,
    description: 'Heavy-duty machinery, power solutions and safety systems for construction projects.',
    tagline: 'Civil & Infrastructure',
  },
  {
    key: 'mining',
    label: 'Mining',
    icon: Pickaxe,
    gradient: 'from-stone-600 to-stone-900',
    bgImage: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=900&q=80',
    badge: 'Coming Soon',
    available: false,
    description: 'Rugged equipment and supply chain solutions designed for demanding mining environments.',
    tagline: 'Mining & Extraction',
  },
];

const solutionData: Record<string, SolutionData> = {
  oil: {
    hero: {
      title: 'Energy & Equipment Solutions for Oil & Gas Operations',
      subtitle: 'Fast supply of generators, compressors and critical equipment to reduce downtime and keep your operation running continuously.',
      bullets: ['Delivery within 72h (Luanda and provinces)', 'International sourcing on demand', 'Tested and certified equipment'],
    },
    problems: [
      { title: 'Equipment Unavailability', desc: 'Projects halted due to lack of reliable local suppliers with stock on hand.' },
      { title: 'Logistics Delays', desc: 'Late equipment deliveries that compromise the entire operation timeline.' },
      { title: 'High Costs from Improvised Solutions', desc: 'Urgent unplanned decisions end up generating losses in the medium term.' },
    ],
    packages: [
      { name: 'Continuous Operation Package', equipment: ['2× 500kVA Generators', '1× Industrial Compressor', 'Basic Maintenance Kit'], idealFor: 'Remote operations with constant energy needs', delivery: '48–72h' },
      { name: 'Emergency Response Package', equipment: ['Portable Generator', 'Compact Compressor', 'Remote Technical Support'], idealFor: 'Critical situations and rapid response', delivery: '24h' },
    ],
    proof: {
      quote: 'We reduced equipment acquisition time by 40% for an offshore project in Luanda.',
      client: 'Client in the petroleum sector',
      stats: [{ label: 'Equipment Supplied', value: '+120' }, { label: 'Sectors Served', value: '3' }, { label: 'On-Time Deliveries', value: '95%' }],
    },
    process: ['We understand your need', 'We define the ideal solution', 'We present a technical & financial proposal', 'We execute delivery and support'],
    relatedKeyword: 'Petroleum',
    pdfLabel: 'Oil & Gas Catalog 2024',
    relatedProducts: [
      { name: 'Industrial Generator 500kVA', image: 'https://ymrindustrial.com/assets/produtos/gerador.jpg', category: 'Generators', link: '/products?category=Generators' },
      { name: 'ELGI Screw Compressor', image: 'https://ymrindustrial.com/assets/produtos/elgi.jpg', category: 'Compressors', link: '/products?category=Compressors' },
      { name: 'Fluid Transfer Pump', image: 'https://ymrindustrial.com/assets/produtos/us.jpg', category: 'Pumps', link: '/products?category=Pumps' },
    ],
    rentalHighlight: { title: 'Equipment Available for Rental', items: ['Generators 250kVA – 2MVA', 'Industrial Compressors', 'High-pressure pumps', 'Storage & transfer tanks'] },
    techHighlight: { title: 'Specialized Technicians', items: ['Certified maintenance engineers', 'On-site 24/7 coverage', 'Preventive & corrective maintenance', 'Emergency response < 4h'] },
  },
  construction: {
    hero: {
      title: 'Construction Equipment & Power Solutions',
      subtitle: 'Complete supply of machinery, power systems and safety equipment to keep your construction site operational and on schedule.',
      bullets: ['Wide fleet for rental or purchase', 'Rapid mobilization to any province', 'Certified operators & technical support'],
    },
    problems: [
      { title: 'Machine Breakdowns Mid-Project', desc: 'Unexpected failures cause costly downtime and schedule overruns.' },
      { title: 'Power Supply Gaps', desc: 'Unreliable grid access halts heavy machinery and forces delays.' },
      { title: 'Sourcing Imported Equipment', desc: 'Long lead times for specialized machinery unavailable locally.' },
    ],
    packages: [
      { name: 'Site Power Package', equipment: ['1× 250kVA Generator', 'Distribution Panel', 'Fuel Management System'], idealFor: 'Large sites requiring stable continuous power', delivery: '48h' },
      { name: 'Heavy Machinery Package', equipment: ['Excavator (rental)', 'Industrial Compressor', 'Hydraulic Tools Set'], idealFor: 'Earthmoving and foundation projects', delivery: '72h' },
    ],
    proof: {
      quote: 'Our site in Benguela went from 6 hours of daily downtime to near-zero after YMR provided a full power solution.',
      client: 'General contractor, civil construction',
      stats: [{ label: 'Projects Supported', value: '+80' }, { label: 'Provinces Covered', value: '8' }, { label: 'Avg. Response Time', value: '<48h' }],
    },
    process: ['Site assessment and power audit', 'Custom solution design', 'Equipment delivery & installation', 'Ongoing maintenance and support'],
    relatedKeyword: 'Construction',
    pdfLabel: 'Construction Catalog 2024',
    relatedProducts: [
      { name: 'Industrial Generator', image: 'https://ymrindustrial.com/assets/produtos/gerador.jpg', category: 'Generators', link: '/products?category=Generators' },
      { name: 'Air Compressor', image: 'https://ymrindustrial.com/assets/produtos/elgi.jpg', category: 'Compressors', link: '/products?category=Compressors' },
      { name: 'Safety Equipment', image: 'https://ymrindustrial.com/assets/produtos/us.jpg', category: 'Safety', link: '/products?category=Safety' },
    ],
    rentalHighlight: { title: 'Equipment Available for Rental', items: ['Generators 50kVA – 500kVA', 'Air compressors', 'Excavation & lifting equipment', 'Power tools & distribution boards'] },
    techHighlight: { title: 'On-Site Technical Team', items: ['Installation & commissioning', 'Preventive maintenance plans', 'Emergency breakdown response', 'Equipment training for operators'] },
  },
};

// ─────────────────────────────────────────────
// SOLUTION LANDING PAGE
// ─────────────────────────────────────────────
const SolutionPage = ({ catalogKey, onClose }: { catalogKey: CatalogKey; onClose: () => void }) => {
  const catalog = catalogs.find(c => c.key === catalogKey)!;
  const data = solutionData[catalogKey];
  const Icon = catalog.icon;

  const gradientClass = `bg-gradient-to-br ${catalog.gradient}`;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-white">

      {/* Sticky top bar */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className={`${gradientClass} p-2 rounded-lg`}>
            <Icon className="h-4 w-4 text-white" />
          </div>
          <span className="font-semibold text-gray-900 text-sm">{catalog.label} Solutions</span>
        </div>
        <div className="flex items-center gap-2">
          <a href="#" className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 border border-blue-200 hover:border-blue-400 px-3 py-1.5 rounded-lg transition-colors">
            <Download className="h-3.5 w-3.5" /> {data.pdfLabel}
          </a>
          <button onClick={onClose} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg transition-colors">
            <X className="h-4 w-4" /> Close
          </button>
        </div>
      </div>

      {/* HERO */}
      <section
        className="relative text-white py-24 px-4 overflow-hidden"
        style={{ backgroundImage: `url(${catalog.bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <div className={`absolute inset-0 ${gradientClass} opacity-85`} />
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 70% 50%, white 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
        <div className="relative max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <Icon className="h-4 w-4" /> {catalog.tagline}
          </div>
          <h1 className="text-3xl md:text-5xl font-bold mb-5 leading-tight max-w-3xl">{data.hero.title}</h1>
          <p className="text-lg text-white/80 mb-8 max-w-2xl leading-relaxed">{data.hero.subtitle}</p>
          <ul className="flex flex-col sm:flex-row gap-3 mb-10 flex-wrap">
            {data.hero.bullets.map(b => (
              <li key={b} className="flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-xl px-4 py-2.5 text-sm font-medium">
                <CheckCircle className="h-4 w-4 shrink-0" /> {b}
              </li>
            ))}
          </ul>
          <div className="flex flex-col sm:flex-row gap-3">
            <button className="bg-white text-gray-900 font-semibold px-6 py-3 rounded-xl hover:bg-gray-100 transition-colors flex items-center gap-2">
              Request Custom Solution <ArrowRight className="h-4 w-4" />
            </button>
            <button className="border border-white/40 text-white font-semibold px-6 py-3 rounded-xl hover:bg-white/10 transition-colors flex items-center gap-2">
              <MessageCircle className="h-4 w-4" /> Talk to a Specialist
            </button>
          </div>
        </div>
      </section>

      {/* PROBLEMS */}
      <section className="py-16 bg-gray-50 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Challenges we tackle together</h2>
          <p className="text-gray-500 mb-10">We understand what slows operations down — and how to fix it.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.problems.map((p, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className={`w-9 h-9 rounded-xl ${gradientClass} flex items-center justify-center mb-4`}>
                  <span className="text-white font-bold text-sm">{i + 1}</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{p.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW WE SOLVE */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">How YMR Industrial solves it</h2>
          <p className="text-gray-500 mb-10">We combine supply, rental and international sourcing to get you the right equipment at the right time.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Package, label: 'Direct Supply', desc: 'New, certified equipment ready to deploy.' },
              { icon: Wrench, label: 'Equipment Rental', desc: 'Flexibility for temporary and project-based needs.' },
              { icon: Globe, label: 'Global Sourcing', desc: 'We find what is not available in the local market.' },
            ].map(({ icon: I, label, desc }) => (
              <div key={label} className="flex items-start gap-4 bg-gray-50 rounded-2xl p-6 border border-gray-100">
                <div className={`${gradientClass} p-3 rounded-xl shrink-0`}>
                  <I className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">{label}</h3>
                  <p className="text-gray-500 text-sm">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RENTAL + TECH HIGHLIGHT */}
      {(data.rentalHighlight || data.techHighlight) && (
        <section className="py-16 px-4 bg-gray-900 text-white">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold mb-8">Services available for this sector</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {data.rentalHighlight && (
                <div className="bg-gray-800 rounded-2xl p-8 border border-gray-700">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="bg-blue-600 p-2.5 rounded-xl">
                      <Cog className="h-5 w-5 text-white" />
                    </div>
                    <h3 className="font-bold text-lg">{data.rentalHighlight.title}</h3>
                  </div>
                  <ul className="space-y-2.5 mb-6">
                    {data.rentalHighlight.items.map(item => (
                      <li key={item} className="flex items-center gap-2 text-sm text-gray-300">
                        <CheckCircle className="h-3.5 w-3.5 text-green-400 shrink-0" /> {item}
                      </li>
                    ))}
                  </ul>
                  <Link to="/services" className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors">
                    See All Rental Options <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
              {data.techHighlight && (
                <div className="bg-gray-800 rounded-2xl p-8 border border-gray-700">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="bg-green-600 p-2.5 rounded-xl">
                      <Users className="h-5 w-5 text-white" />
                    </div>
                    <h3 className="font-bold text-lg">{data.techHighlight.title}</h3>
                  </div>
                  <ul className="space-y-2.5 mb-6">
                    {data.techHighlight.items.map(item => (
                      <li key={item} className="flex items-center gap-2 text-sm text-gray-300">
                        <CheckCircle className="h-3.5 w-3.5 text-green-400 shrink-0" /> {item}
                      </li>
                    ))}
                  </ul>
                  <Link to="/services" className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors">
                    Our Technical Services <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* PACKAGES */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Solution Packages</h2>
          <p className="text-gray-500 mb-10">Pre-configured bundles tailored to the most common operational scenarios.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.packages.map((pkg, i) => (
              <div key={i} className="bg-white rounded-2xl p-7 shadow-sm border border-gray-100 flex flex-col">
                <div className="flex items-center gap-3 mb-5">
                  <div className={`${gradientClass} p-2.5 rounded-xl`}>
                    <Cog className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="font-bold text-gray-900 text-lg">{pkg.name}</h3>
                </div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Includes</p>
                <ul className="space-y-1.5 mb-5">
                  {pkg.equipment.map(e => (
                    <li key={e} className="flex items-center gap-2 text-sm text-gray-700">
                      <CheckCircle className="h-3.5 w-3.5 text-green-500 shrink-0" /> {e}
                    </li>
                  ))}
                </ul>
                <div className="border-t border-gray-100 pt-4 mb-5 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-gray-400 mb-0.5">Ideal for</p>
                    <p className="text-sm font-medium text-gray-700">{pkg.idealFor}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-0.5">Avg. delivery</p>
                    <div className="flex items-center gap-1">
                      <Truck className="h-3.5 w-3.5 text-blue-600" />
                      <p className="text-sm font-semibold text-blue-600">{pkg.delivery}</p>
                    </div>
                  </div>
                </div>
                <button className={`mt-auto w-full ${gradientClass} text-white font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2`}>
                  Request this package <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RELATED PRODUCTS */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-1">Related Products</h2>
              <p className="text-gray-500 text-sm">Equipment we supply for this sector</p>
            </div>
            <Link to={`/products?category=${encodeURIComponent(data.relatedKeyword)}`} className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {data.relatedProducts.map(prod => (
              <Link key={prod.name} to={prod.link} className="group rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="relative h-44 overflow-hidden bg-gray-100">
                  <img src={prod.image} alt={prod.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <span className="absolute bottom-3 left-3 text-xs font-semibold text-white/80 bg-black/30 px-2 py-0.5 rounded-full">{prod.category}</span>
                </div>
                <div className="p-4 bg-white flex items-center justify-between">
                  <p className="text-sm font-semibold text-gray-800">{prod.name}</p>
                  <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-6 sm:hidden text-center">
            <Link to={`/products?category=${encodeURIComponent(data.relatedKeyword)}`} className="text-blue-600 text-sm font-semibold">
              View all products <ArrowRight className="inline h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* PROOF */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-10">Real results in the field</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
              <Star className="h-8 w-8 text-amber-400 mb-4" />
              <p className="text-gray-800 text-lg font-medium leading-relaxed mb-4 italic">"{data.proof.quote}"</p>
              <p className="text-gray-400 text-sm">— {data.proof.client}</p>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {data.proof.stats.map(stat => (
                <div key={stat.label} className={`${gradientClass} rounded-2xl p-5 text-white text-center`}>
                  <div className="text-2xl font-bold mb-1">{stat.value}</div>
                  <div className="text-xs text-white/70">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">How we work with you</h2>
          <p className="text-gray-500 mb-10">A simple, transparent process from first contact to delivery.</p>
          <div className="flex flex-col md:flex-row gap-4">
            {data.process.map((step, i) => (
              <div key={i} className="flex-1 bg-gray-50 rounded-2xl p-6 border border-gray-100 relative">
                <div className={`w-8 h-8 ${gradientClass} text-white rounded-full flex items-center justify-center text-sm font-bold mb-3`}>{i + 1}</div>
                <p className="text-gray-800 font-medium text-sm leading-relaxed">{step}</p>
                {i < data.process.length - 1 && (
                  <ChevronRight className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300 z-10" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section
        className="relative py-20 px-4 text-white overflow-hidden"
        style={{ backgroundImage: `url(${catalog.bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <div className={`absolute inset-0 ${gradientClass} opacity-90`} />
        <div className="relative max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Need a fast and reliable solution?</h2>
          <p className="text-white/80 text-lg mb-8">Receive a personalized proposal in less than 24 hours.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button className="bg-white text-gray-900 font-bold px-8 py-4 rounded-2xl hover:bg-gray-100 transition-colors text-base flex items-center gap-2 justify-center">
              Request proposal now <ArrowRight className="h-5 w-5" />
            </button>
            <a href="#" className="border border-white/40 text-white font-semibold px-8 py-4 rounded-2xl hover:bg-white/10 transition-colors text-base flex items-center gap-2 justify-center">
              <Download className="h-4 w-4" /> Download PDF Catalog
            </a>
          </div>
        </div>
      </section>

    </div>
  );
};

// ─────────────────────────────────────────────
// CATALOG CARD (image background)
// ─────────────────────────────────────────────
const CatalogCard = ({ catalog, onViewSolution }: { catalog: CatalogItem; onViewSolution: () => void }) => {
  const Icon = catalog.icon;
  return (
    <div
      className="group relative rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 cursor-pointer h-72"
      onClick={catalog.available ? onViewSolution : undefined}
    >
      <img src={catalog.bgImage} alt={catalog.label} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
      <div className={`absolute inset-0 bg-gradient-to-t ${catalog.gradient} opacity-75 group-hover:opacity-90 transition-opacity duration-300`} />

      <div className="relative h-full flex flex-col justify-between p-6">
        <div className="flex items-start justify-between">
          <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
            <Icon className="h-6 w-6 text-white" />
          </div>
          <span className={`text-xs font-semibold px-3 py-1 rounded-full ${catalog.available ? 'bg-green-500/30 text-green-100 border border-green-400/40' : 'bg-white/20 text-white/70 border border-white/20'}`}>
            {catalog.badge}
          </span>
        </div>

        <div>
          <p className="text-white/60 text-xs uppercase tracking-widest mb-1">{catalog.tagline}</p>
          <h3 className="text-xl font-bold text-white mb-2">{catalog.label} Catalog</h3>
          <p className="text-white/70 text-sm leading-relaxed mb-4 line-clamp-2">{catalog.description}</p>
          {catalog.available ? (
            <button
              onClick={e => { e.stopPropagation(); onViewSolution(); }}
              className="inline-flex items-center gap-2 bg-white text-gray-900 text-sm font-semibold px-4 py-2 rounded-xl hover:bg-gray-100 transition-colors"
            >
              View Solution <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <span className="inline-flex items-center gap-2 bg-white/15 border border-white/20 text-white/60 text-sm font-medium px-4 py-2 rounded-xl">
              <Clock className="h-4 w-4" /> Coming Soon
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// MAIN CATALOG PAGE
// ─────────────────────────────────────────────
const Catalog = () => {
  const [activeSolution, setActiveSolution] = useState<CatalogKey | null>(null);

  if (activeSolution) {
    return <SolutionPage catalogKey={activeSolution} onClose={() => setActiveSolution(null)} />;
  }

  return (
    <div className="min-h-screen page-content">

      {/* HERO HEADER */}
      <section
        className="relative py-24 px-4 text-white overflow-hidden"
        style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1565008447742-97f6f38c985c?w=1600&q=80)', backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/85 to-gray-900/90" />
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        <div className="relative max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <Award className="h-4 w-4" /> YMR Industrial Catalogs
          </div>
          <h1 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">Solutions for Every Industry</h1>
          <p className="text-white/70 text-lg max-w-2xl mx-auto">
            Explore our sector-specific catalogs and discover tailored equipment, services and packages for your operation.
          </p>
        </div>
      </section>

      {/* CATALOG GRID */}
      <section className="py-16 bg-gray-50 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-16">
            {catalogs.map(catalog => (
              <CatalogCard
                key={catalog.key}
                catalog={catalog}
                onViewSolution={() => setActiveSolution(catalog.key)}
              />
            ))}
          </div>

          {/* Newsletter block */}
          <div
            className="relative rounded-2xl overflow-hidden shadow-md"
            style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=1200&q=80)', backgroundSize: 'cover', backgroundPosition: 'center' }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-900/95 via-blue-900/85 to-blue-800/70" />
            <div className="relative p-8 md:p-12 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              <div>
                <div className="inline-flex items-center gap-2 bg-amber-400/20 text-amber-200 border border-amber-400/30 px-4 py-1.5 rounded-full text-sm font-medium mb-5">
                  <Clock className="h-4 w-4" /> General Catalog — In Preparation
                </div>
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-3 leading-tight">
                  YMR Industrial Catalog <span className="text-amber-300">2024</span>
                </h2>
                <p className="text-white/70 leading-relaxed mb-2">
                  Our complete product catalog is being finalized and will be available soon.
                </p>
                <p className="text-white/50 text-sm leading-relaxed">
                  Subscribe to be the first to know when the catalog is ready for download.
                </p>
              </div>
              <div>
                <NewsletterSubscribe variant="card" />
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Catalog;