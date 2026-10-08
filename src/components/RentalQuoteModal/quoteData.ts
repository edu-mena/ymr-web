// ─── Types & static data for Rental Quote Modal ──────────────────────────────

export interface RentalSpec {
  id: string | number;
  spec_type: string;   // "capacity" | "powerRange" | "type" etc.
  spec_value: string;  // human-readable label
  image: string;
  available: boolean;
}

export interface RentalCategory {
  id: string;
  label: string;
  type: 'equipment' | 'service';
  categoryImage: string;
  specs: RentalSpec[];
}

// Shape returned by GET /rental/categories → parsed via apiFetch
export interface RentalCategoriesResponse {
  success: boolean;
  data: Record<string, RentalCategory>;
}

export const ANGOLA_PROVINCES = [
  'Bengo', 'Benguela', 'Bié', 'Cabinda', 'Cuando Cubango',
  'Cuanza Norte', 'Cuanza Sul', 'Cunene', 'Huambo', 'Huíla',
  'Luanda', 'Lunda Norte', 'Lunda Sul', 'Malanje', 'Moxico',
  'Namibe', 'Uíge', 'Zaire', 'Other',
];

/** Valor enviado no pedido para "Custom" (substituído pelo texto escrito). */
export const CUSTOM_DURATION = 'Custom';

export const RENTAL_DURATIONS = [
  '1 day',
  '1 week',
  '1 month',
  '3 months',
  '6 months',
  '1 year',
  CUSTOM_DURATION,
];

export const SUPPORT_PLANS = [
  { value: 'none', label: 'No SLA plan' },
  { value: 'basic', label: 'Basic (48h response)' },
  { value: 'standard', label: 'Standard (24h response, scheduled technician)' },
  { value: 'premium', label: 'Premium (12h response, fast technician)' },
  { value: 'critical', label: 'Critical (4h response, urgent technician)' },
];
