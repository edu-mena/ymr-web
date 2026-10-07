// Slides de recurso do hero (usados quando a API não responde ou não tem slides).
// As imagens são importadas via Vite para entrarem no build (dist/assets).
import type { HeroSlide } from '../types';
import teamImg from '../assets/hero/team.jpg';
import molyImg from '../assets/hero/moly.png';
import lubImg from '../assets/hero/lub.png';
import catalogImg from '../assets/hero/catalog.jpg';

export const heroSlides: HeroSlide[] = [
  {
    id: 'fallback-team',
    image: teamImg, // Group photo of the YMR team
    imageAlt: 'Equipa da YMR Industrial',
    title: 'Meet the Team.',
    subtitle: 'People. Expertise. Commitment.',
    description: 'At YMR, our strength lies in our people. Our multidisciplinary team combines technical expertise, procurement excellence, and customer-focused service to deliver reliable industrial solutions across Angola. Get to know the professionals driving every successful project.',
    buttons: [
      { text: 'Meet Our Team', link: '/about', variant: 'primary' },
      { text: 'Who We Are', link: '/about', variant: 'secondary' }
    ],
    overlay: 'left',
    overlayStrength: 60,
  },
  {
    id: 'fallback-molykote',
    image: molyImg,
    imageAlt: '',
    title: 'Molykote is here',
    subtitle: 'Your Trusted Partner in Industrial Procurement',
    description: 'We are a specialized industrial procurement company, offering complete solutions in equipment, tools, and accessories for the industrial sector. With years of experience, we guarantee quality, reliability, and timely delivery for all our clients.',
    buttons: [
      { text: 'View Catalog', link: '/catalog', variant: 'primary' },
      { text: 'Explore Products', link: '/products', variant: 'secondary' }
    ],
    overlay: 'left',
    overlayStrength: 60,
  },
  {
    id: 'fallback-jetlubes',
    image: lubImg,
    imageAlt: '',
    title: 'JetLubes',
    subtitle: 'High-Performance Industrial Lubricants',
    description: 'Discover the complete JetLubes lubricant line, developed for maximum efficiency and durability in industrial applications. Our products guarantee superior protection and significant reduction in maintenance costs.',
    buttons: [
      { text: 'View JetLubes Products', link: '/products', variant: 'primary' },
      { text: 'Request a Quote', link: '/contact', variant: 'secondary' }
    ],
    overlay: 'left',
    overlayStrength: 60,
  },
  {
    id: 'fallback-catalog',
    image: catalogImg,
    imageAlt: '',
    title: 'Solutions by Sector',
    subtitle: 'Industrial Catalog — Tailored to Your Operation',
    description: 'Explore our sector-specific solution catalogs for Oil & Gas, Construction, and Mining. Find the right equipment, packages, and technical support designed around the real challenges of your industry — with delivery across Angola in 72 hours.',
    buttons: [
      { text: 'Explore Catalog', link: '/catalog', variant: 'primary' },
      { text: 'Request a Quote', link: '/contact', variant: 'secondary' }
    ],
    overlay: 'left',
    overlayStrength: 60,
  }
];
