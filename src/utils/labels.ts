// src/utils/labels.ts
// Rótulos em inglês para valores que a BD guarda em português.
import placeholderImg from '../assets/placeholder-product.svg';

/** Imagem local usada quando um produto/categoria não tem imagem. */
export const PLACEHOLDER_IMAGE: string = placeholderImg;

/** Disponibilidade (valores da BD: 'Em Estoque', 'Sob Encomenda', 'Indisponível'). */
export const AVAILABILITY = {
  IN_STOCK: 'Em Estoque',
  ON_ORDER: 'Sob Encomenda',
  UNAVAILABLE: 'Indisponível',
} as const;

export function availabilityLabel(value?: string | null): string {
  switch ((value ?? '').trim()) {
    case AVAILABILITY.IN_STOCK:
      return 'In stock';
    case AVAILABILITY.ON_ORDER:
      return 'On order';
    case AVAILABILITY.UNAVAILABLE:
      return 'Unavailable';
    default:
      return value?.trim() || 'On request';
  }
}

export function availabilityTone(value?: string | null): string {
  switch ((value ?? '').trim()) {
    case AVAILABILITY.IN_STOCK:
      return 'text-green-700 bg-green-100';
    case AVAILABILITY.ON_ORDER:
      return 'text-blue-700 bg-blue-100';
    case AVAILABILITY.UNAVAILABLE:
      return 'text-red-700 bg-red-100';
    default:
      return 'text-gray-700 bg-gray-100';
  }
}

/** Estados das RFQs (contrato §10.1: active, submitted, quoted, completed, cancelled). */
export type RfqStatus = 'active' | 'submitted' | 'quoted' | 'completed' | 'cancelled';

export const RFQ_STATUS_LABEL: Record<RfqStatus, string> = {
  active: 'Draft',
  submitted: 'Under review',
  quoted: 'Quotation received',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const RFQ_STATUS_TONE: Record<RfqStatus, string> = {
  active: 'bg-gray-100 text-gray-800',
  submitted: 'bg-amber-100 text-amber-800',
  quoted: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-700',
};

export function rfqStatusLabel(status?: string | null): string {
  return RFQ_STATUS_LABEL[(status ?? 'active') as RfqStatus] ?? status ?? 'Draft';
}

export function rfqStatusTone(status?: string | null): string {
  return RFQ_STATUS_TONE[(status ?? 'active') as RfqStatus] ?? RFQ_STATUS_TONE.active;
}

/** RFQ já enviada (não pode ser alterada pelo cliente). */
export function isRfqLocked(status?: string | null): boolean {
  return status === 'submitted' || status === 'quoted' || status === 'completed' || status === 'cancelled';
}

/** Datas no formato en-GB. */
export function formatDate(value?: string | number | Date | null, opts?: Intl.DateTimeFormatOptions): string {
  if (!value) return '';
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return typeof value === 'string' ? value : '';
  return d.toLocaleDateString('en-GB', opts ?? { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(value?: string | number | Date | null): string {
  if (!value) return '';
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return typeof value === 'string' ? value : '';
  return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
