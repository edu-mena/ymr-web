// src/components/RentalQuoteModal/index.tsx
// Pedido de cotação de aluguer → POST /rental/quote (contrato §10.2).
import { useState, useEffect, useCallback, useRef, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { X, AlertTriangle, CheckCircle, Settings2, Zap, Database, Wrench, Loader2, Copy } from 'lucide-react';
import { apiFetch, ApiError } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../Toast';
import {
  ANGOLA_PROVINCES,
  CUSTOM_DURATION,
  RENTAL_DURATIONS,
  SUPPORT_PLANS,
} from './quoteData';
import type { RentalCategory, RentalCategoriesResponse } from './quoteData';

// Icon mapping per category slug
const categoryIcons: Record<string, typeof Settings2> = {
  compressores: Settings2,
  geradores: Zap,
  tanques: Database,
  manut_compressor: Wrench,
  manut_gerador: Wrench,
  manut_tanques: Wrench,
};

// Slug → icon fallback from label keywords (labels come from the database)
const iconForCategory = (slug: string, label: string): typeof Settings2 => {
  if (categoryIcons[slug]) return categoryIcons[slug];
  const lower = label.toLowerCase();
  if (lower.includes('compress')) return Settings2;
  if (lower.includes('gerad') || lower.includes('generat')) return Zap;
  if (lower.includes('tanque') || lower.includes('bomba') || lower.includes('tank') || lower.includes('pump')) return Database;
  return Wrench;
};

const firstSpecIndex = (cat: RentalCategory | undefined): number =>
  cat && cat.specs.length > 0 ? Math.max(0, cat.specs.findIndex((s) => s.available)) : -1;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface RentalQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCategory?: string;
}

type Errors = Record<string, string>;

/** "contact[name]" / "contact.name" → "contact.name" */
function normalizeFields(fields?: Record<string, string>): Errors {
  const out: Errors = {};
  if (!fields) return out;
  for (const [k, v] of Object.entries(fields)) {
    out[k.replace(/\[(\w+)\]/g, '.$1').replace(/^\./, '')] = String(v);
  }
  return out;
}

const inputClass = (invalid?: boolean) =>
  `w-full border rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 ${
    invalid ? 'border-red-300 focus:ring-red-400' : 'border-gray-200 focus:ring-blue-500 focus:border-blue-500'
  }`;

function Field({
  id,
  label,
  required,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">
        {label} {required && <span className="text-red-600" aria-hidden="true">*</span>}
      </label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="mt-1 text-xs text-gray-500">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

const RentalQuoteModal = ({ isOpen, onClose, initialCategory = '' }: RentalQuoteModalProps) => {
  const { isAuthenticated, user } = useAuth();
  const toast = useToast();
  const titleRef = useRef<HTMLHeadingElement>(null);

  // — Data from API —
  const [categories, setCategories] = useState<Record<string, RentalCategory>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // — Form state —
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [specIndex, setSpecIndex] = useState<number>(0);
  const [province, setProvince] = useState('');
  const [duration, setDuration] = useState('');
  const [customDuration, setCustomDuration] = useState('');
  const [workReason, setWorkReason] = useState('');
  const [supportPlan, setSupportPlan] = useState('none');
  const [notes, setNotes] = useState('');
  const [contact, setContact] = useState({ name: '', email: '', phone: '', company: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string | null>(null);

  // Fetch categories from API
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setLoadError(null);
        const res: RentalCategoriesResponse = await apiFetch('/rental/categories', { noAuth: true });
        if (cancelled) return;
        if (res.success && res.data && Object.keys(res.data).length > 0) {
          setCategories(res.data);
          const key = initialCategory && res.data[initialCategory] ? initialCategory : Object.keys(res.data)[0];
          setSelectedCategory(key);
          setSpecIndex(firstSpecIndex(res.data[key]));
        } else {
          setLoadError('No rental categories are available right now.');
        }
      } catch (err) {
        if (cancelled) return;
        setLoadError(err instanceof ApiError ? err.detail : 'Could not load rental categories.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen, initialCategory]);

  const resetForm = useCallback(() => {
    setProvince('');
    setDuration('');
    setCustomDuration('');
    setWorkReason('');
    setSupportPlan('none');
    setNotes('');
    setErrors({});
    setReference(null);
  }, []);

  const handleClose = useCallback(() => {
    if (submitting) return;
    resetForm();
    onClose();
  }, [submitting, resetForm, onClose]);

  // Esc fecha; bloqueia o scroll da página; foco no título ao abrir.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, handleClose]);

  useEffect(() => {
    if (isOpen && !loading) titleRef.current?.focus();
  }, [isOpen, loading, reference]);

  const handleCategoryChange = useCallback((catId: string) => {
    setSelectedCategory(catId);
    setSpecIndex(firstSpecIndex(categories[catId]));
  }, [categories]);

  if (!isOpen) return null;

  const category = categories[selectedCategory] as RentalCategory | undefined;
  const currentSpec = specIndex >= 0 ? category?.specs?.[specIndex] : undefined;
  const isAvailable = currentSpec?.available ?? true;
  const CatIcon = category ? iconForCategory(category.id, category.label) : Settings2;
  const equipmentCategories = Object.values(categories).filter((c) => c.type === 'equipment');
  const serviceCategories = Object.values(categories).filter((c) => c.type === 'service');
  const kindLabel = category?.type === 'service' ? 'service' : 'equipment';

  const validate = (): Errors => {
    const e: Errors = {};
    if (!category) e.category_id = 'Choose an equipment or service.';
    if (!province) e.province = 'Choose the province.';
    if (!duration) e.duration = 'Choose the rental period.';
    else if (duration === CUSTOM_DURATION && !customDuration.trim()) e.duration = 'Describe the period you need.';
    if (!isAuthenticated) {
      if (!contact.name.trim()) e['contact.name'] = 'Enter your name.';
      if (!contact.email.trim()) e['contact.email'] = 'Enter your email.';
      else if (!EMAIL_RE.test(contact.email.trim())) e['contact.email'] = 'Enter a valid email address.';
      if (!contact.phone.trim()) e['contact.phone'] = 'Enter a phone number.';
    }
    return e;
  };

  const handleSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!category || !isAvailable || submitting) return;

    const clientErrors = validate();
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) {
      toast.error('Please check the highlighted fields.');
      return;
    }

    const trimmedOrNull = (v: string) => (v.trim() ? v.trim() : null);
    const payload = {
      category_id: category.id,
      spec_id: currentSpec ? String(currentSpec.id) : null,
      province,
      duration: duration === CUSTOM_DURATION ? customDuration.trim() : duration,
      work_reason: trimmedOrNull(workReason),
      support_plan: supportPlan === 'none' ? null : supportPlan,
      notes: trimmedOrNull(notes),
      contact: {
        name: isAuthenticated ? (user?.name ?? '') : contact.name.trim(),
        email: isAuthenticated ? (user?.email ?? '') : contact.email.trim(),
        phone: contact.phone.trim(),
        company: trimmedOrNull(contact.company),
      },
    };

    setSubmitting(true);
    try {
      const res = await apiFetch('/rental/quote', { method: 'POST', body: JSON.stringify(payload) });
      const ref: string = res?.data?.reference ?? '';
      setReference(ref || 'received');
      toast.success('Quote request sent', ref ? `Your reference is ${ref}.` : 'Our team will contact you shortly.', {
        duration: 10000,
      });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 422) setErrors(normalizeFields(err.fields));
        const message =
          err.status === 429
            ? 'Too many requests. Please wait a few minutes and try again.'
            : err.detail || 'Please try again.';
        toast.error('Could not send your request', message);
      } else {
        toast.error('Could not send your request', 'Check your connection and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  let body: ReactNode;

  if (loading) {
    body = (
      <div className="p-8 flex flex-col items-center gap-3" role="status">
        <Loader2 className="h-8 w-8 text-blue-600 animate-spin" aria-hidden="true" />
        <p className="text-gray-600 text-sm">Loading rental options…</p>
      </div>
    );
  } else if (loadError || !category) {
    body = (
      <div className="p-8 text-center">
        <AlertTriangle className="h-10 w-10 text-amber-500 mx-auto mb-3" aria-hidden="true" />
        <h2 ref={titleRef} tabIndex={-1} id="rental-quote-title" className="font-bold text-gray-900 mb-1 outline-none">
          Rental quote unavailable
        </h2>
        <p className="text-sm text-gray-600 mb-4">
          {loadError || 'Category not found.'} You can still reach us through the{' '}
          <Link to="/contact" onClick={handleClose} className="text-blue-700 underline">contact form</Link>.
        </p>
        <button
          type="button"
          onClick={handleClose}
          className="bg-blue-600 text-white px-5 py-2 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
        >
          Close
        </button>
      </div>
    );
  } else if (reference) {
    body = (
      <div className="p-8 text-center">
        <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-3" aria-hidden="true" />
        <h2 ref={titleRef} tabIndex={-1} id="rental-quote-title" className="text-xl font-bold text-gray-900 mb-2 outline-none">
          Request received
        </h2>
        {reference !== 'received' && (
          <div className="inline-flex items-center gap-2 rounded-xl bg-gray-50 border border-gray-200 px-4 py-2 mb-3">
            <span className="text-sm text-gray-600">Reference</span>
            <span className="font-mono font-semibold text-gray-900">{reference}</span>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(reference).then(() => toast.info('Reference copied'));
              }}
              className="p-1 text-gray-500 hover:text-gray-800"
              aria-label="Copy reference"
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
        <p className="text-sm text-gray-600 mb-6">
          Our team will reply within <strong>2 business days</strong> with a detailed proposal
          {reference !== 'received' ? '. Please quote this reference if you contact us.' : '.'}
        </p>
        <button
          type="button"
          onClick={handleClose}
          className="bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
        >
          Done
        </button>
      </div>
    );
  } else {
    body = (
      <>
        {/* ── Hero: category image ── */}
        <div className="relative h-44 rounded-t-2xl overflow-hidden bg-gray-800">
          {category.categoryImage && (
            <img src={category.categoryImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 to-black/30" />

          <div className="absolute top-3 left-4">
            {isAvailable ? (
              <span className="inline-flex items-center gap-1 bg-green-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                <CheckCircle className="h-3 w-3" aria-hidden="true" /> Available
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 bg-red-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                <AlertTriangle className="h-3 w-3" aria-hidden="true" /> Unavailable
              </span>
            )}
          </div>

          <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="bg-blue-600/80 rounded-xl p-2 shrink-0">
                <CatIcon className="h-5 w-5 text-white" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-white/70 text-xs uppercase tracking-wider mb-0.5">
                  {category.type === 'equipment' ? 'Equipment rental' : 'Service'}
                </p>
                <h2
                  ref={titleRef}
                  tabIndex={-1}
                  id="rental-quote-title"
                  className="text-white font-bold text-lg leading-tight truncate outline-none"
                >
                  Request a quote — {category.label}
                </h2>
              </div>
            </div>
            {currentSpec?.image && (
              <div className="shrink-0 flex flex-col items-end gap-1.5">
                <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-white/30 shadow-lg">
                  <img src={currentSpec.image} alt="" className="w-full h-full object-cover" />
                </div>
                <p className="text-white/80 text-xs text-right max-w-[130px] truncate leading-tight">
                  {currentSpec.spec_value}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ── Form ── */}
        <form className="p-6 space-y-5" onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field id="rq-category" label="Equipment / service" required error={errors.category_id}>
              <select
                id="rq-category"
                value={selectedCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className={inputClass(!!errors.category_id)}
                aria-describedby={errors.category_id ? 'rq-category-error' : undefined}
              >
                {equipmentCategories.length > 0 && (
                  <optgroup label="Equipment">
                    {equipmentCategories.map((c) => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </optgroup>
                )}
                {serviceCategories.length > 0 && (
                  <optgroup label="Services">
                    {serviceCategories.map((c) => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </optgroup>
                )}
              </select>
            </Field>

            <Field
              id="rq-spec"
              label={category.type === 'equipment' ? 'Capacity / model' : 'Service type'}
              error={errors.spec_id}
            >
              <select
                id="rq-spec"
                value={specIndex}
                onChange={(e) => setSpecIndex(Number(e.target.value))}
                className={inputClass(!isAvailable || !!errors.spec_id)}
                disabled={category.specs.length === 0}
              >
                {category.specs.length === 0 && <option value={-1}>Not applicable</option>}
                {category.specs.map((spec, idx) => (
                  <option key={String(spec.id)} value={idx} disabled={!spec.available}>
                    {spec.spec_value}{spec.available ? '' : ' (unavailable)'}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field id="rq-duration" label="Rental / service period" required error={errors.duration}>
              <select
                id="rq-duration"
                value={duration}
                onChange={(e) => {
                  setDuration(e.target.value);
                  if (e.target.value !== CUSTOM_DURATION) setCustomDuration('');
                }}
                className={inputClass(!!errors.duration)}
                aria-invalid={!!errors.duration}
                aria-describedby={errors.duration ? 'rq-duration-error' : undefined}
              >
                <option value="">Select…</option>
                {RENTAL_DURATIONS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              {duration === CUSTOM_DURATION && (
                <textarea
                  value={customDuration}
                  onChange={(e) => setCustomDuration(e.target.value)}
                  placeholder="Describe the period you need…"
                  aria-label="Custom rental period"
                  rows={2}
                  className={`mt-2 resize-none ${inputClass(!!errors.duration)}`}
                />
              )}
            </Field>

            <Field id="rq-province" label="Location" required error={errors.province}>
              <select
                id="rq-province"
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                className={inputClass(!!errors.province)}
                aria-invalid={!!errors.province}
                aria-describedby={errors.province ? 'rq-province-error' : undefined}
              >
                <option value="">Select province…</option>
                {ANGOLA_PROVINCES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </Field>
          </div>

          <Field id="rq-reason" label="Reason for the work" error={errors.work_reason}>
            <textarea
              id="rq-reason"
              value={workReason}
              onChange={(e) => setWorkReason(e.target.value)}
              placeholder="Briefly describe the job or project…"
              rows={3}
              className={`resize-none ${inputClass(!!errors.work_reason)}`}
            />
          </Field>

          <fieldset>
            <legend className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
              Support plan
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SUPPORT_PLANS.map((plan) => (
                <label
                  key={plan.value}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border cursor-pointer transition-colors text-sm ${
                    supportPlan === plan.value ? 'border-blue-300 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="supportPlan"
                    value={plan.value}
                    checked={supportPlan === plan.value}
                    onChange={(e) => setSupportPlan(e.target.value)}
                    className="text-blue-600"
                  />
                  <span className="text-gray-700">{plan.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <Field id="rq-notes" label="Additional notes" error={errors.notes}>
            <textarea
              id="rq-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Site access, voltage, fuel, delivery dates…"
              rows={2}
              className={`resize-none ${inputClass(!!errors.notes)}`}
            />
          </Field>

          {/* ── Contacto ── */}
          <fieldset className="rounded-xl border border-gray-200 p-4 space-y-4">
            <legend className="px-1 text-xs font-semibold text-gray-600 uppercase tracking-wide">Your contact details</legend>
            {isAuthenticated ? (
              <p className="text-sm text-gray-600">
                We will use the details from your account{user?.email ? ` (${user.email})` : ''}. Add a phone number or
                company below only if they are different.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field id="rq-name" label="Full name" required error={errors['contact.name']}>
                  <input
                    id="rq-name"
                    type="text"
                    autoComplete="name"
                    value={contact.name}
                    onChange={(e) => setContact({ ...contact, name: e.target.value })}
                    className={inputClass(!!errors['contact.name'])}
                    aria-invalid={!!errors['contact.name']}
                    aria-describedby={errors['contact.name'] ? 'rq-name-error' : undefined}
                  />
                </Field>
                <Field id="rq-email" label="Email" required error={errors['contact.email']}>
                  <input
                    id="rq-email"
                    type="email"
                    autoComplete="email"
                    value={contact.email}
                    onChange={(e) => setContact({ ...contact, email: e.target.value })}
                    className={inputClass(!!errors['contact.email'])}
                    aria-invalid={!!errors['contact.email']}
                    aria-describedby={errors['contact.email'] ? 'rq-email-error' : undefined}
                  />
                </Field>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="rq-phone" label="Phone" required={!isAuthenticated} error={errors['contact.phone']}>
                <input
                  id="rq-phone"
                  type="tel"
                  autoComplete="tel"
                  value={contact.phone}
                  onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                  placeholder="+244 …"
                  className={inputClass(!!errors['contact.phone'])}
                  aria-invalid={!!errors['contact.phone']}
                  aria-describedby={errors['contact.phone'] ? 'rq-phone-error' : undefined}
                />
              </Field>
              <Field id="rq-company" label="Company (optional)" error={errors['contact.company']}>
                <input
                  id="rq-company"
                  type="text"
                  autoComplete="organization"
                  value={contact.company}
                  onChange={(e) => setContact({ ...contact, company: e.target.value })}
                  className={inputClass(!!errors['contact.company'])}
                />
              </Field>
            </div>
          </fieldset>

          {!isAvailable && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-3 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" aria-hidden="true" />
              <p className="text-xs text-red-700">
                This {kindLabel} is currently unavailable. Please{' '}
                <Link to="/contact" onClick={handleClose} className="underline">contact us</Link> for alternatives.
              </p>
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-4 border-t border-gray-100 pt-4">
            <p className="text-xs text-gray-500 leading-relaxed">
              Our team replies within <span className="text-gray-700 font-medium">2 business days</span> with a
              detailed proposal.
            </p>
            <button
              type="submit"
              disabled={!isAvailable || submitting}
              className={`shrink-0 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
                isAvailable && !submitting
                  ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm hover:shadow-md'
                  : 'bg-gray-200 text-gray-500 cursor-not-allowed'
              }`}
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {submitting ? 'Sending…' : isAvailable ? 'Request quote' : 'Unavailable'}
            </button>
          </div>
        </form>
      </>
    );
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={handleClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="rental-quote-title"
        className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-fade-in-up"
      >
        {body}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close"
          className="absolute top-3 right-3 text-white/80 hover:text-white bg-black/30 hover:bg-black/50 transition-colors p-1.5 rounded-lg"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default RentalQuoteModal;
