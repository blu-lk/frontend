'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, ImagePlus, LockKeyhole, Trash2 } from 'lucide-react';
import { apiFetch, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { compressImageForUpload, fitUploadLimit } from '@/lib/cv-pdf';
import { useT } from '@/lib/i18n';
import { parseLkr, saveJobLink } from '@/lib/match';
import { getSriLankanMobileError } from '@/lib/phone';
import { BluSelect } from '@/components/ui/BluSelect';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import type { TaxonomiesBootstrap } from '@/types/pro';
import type { ClientMatchJob, MatchUrgency } from '@/types/match';

const TITLE_IDEAS: { test: RegExp; ideas: string[] }[] = [
  { test: /electric|wiring/, ideas: ['DB Panel Breaker Tripping', 'New Plug Points & Lights', 'House Rewiring'] },
  { test: /hvac|refrig/, ideas: ['Inverter AC Servicing', 'AC Not Cooling', 'New AC Installation'] },
  { test: /plumb|mep/, ideas: ['Bathroom Pipe Leak', 'Blocked Drain', 'Water Pump Repair'] },
  { test: /solar/, ideas: ['Solar Panel Cleaning', 'New Rooftop Solar Quote', 'Inverter Fault Check'] },
];
const DEFAULT_IDEAS = ['DB Panel Breaker Tripping', 'Inverter AC Servicing', 'Bathroom Pipe Leak'];

const URGENCIES: { value: MatchUrgency; label: string }[] = [
  { value: 'urgent', label: 'Urgent (24-48h)' },
  { value: 'this_week', label: 'This Week' },
  { value: 'flexible', label: 'Flexible' },
];
const BUDGETS = [
  { label: '5k-15k', min: '5000', max: '15000' },
  { label: '15k-40k', min: '15000', max: '40000' },
  { label: '40k-100k', min: '40000', max: '100000' },
  { label: '100k+', min: '100000', max: '' },
];

type Errors = Partial<Record<'title' | 'trade_category_id' | 'district' | 'budget_max' | 'client_name' | 'client_whatsapp' | 'photo', string>>;

const chipClass = (active: boolean) =>
  `min-h-[44px] rounded-full border px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blu-electric ${
    active ? 'border-blu-electric bg-blu-electricTint text-blu-electricHover' : 'border-blu-borderStrong bg-white text-blu-ink hover:border-blu-charcoal'
  }`;

export function PostMatchJobForm({ taxonomies }: { taxonomies: TaxonomiesBootstrap }) {
  const tx = useT();
  const router = useRouter();
  const { user } = useAuth();
  const formRef = useRef<HTMLFormElement>(null);

  const [photo, setPhoto] = useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = useState('');
  const [tradeId, setTradeId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [district, setDistrict] = useState('');
  const [area, setArea] = useState('');
  const [urgency, setUrgency] = useState<MatchUrgency>('this_week');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) setName((current) => current || [user.first_name, user.last_name].filter(Boolean).join(' '));
  }, [user]);

  useEffect(() => {
    if (!photo) {
      setPhotoUrl('');
      return;
    }
    const url = URL.createObjectURL(photo);
    setPhotoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const slug = taxonomies.categories.find((c) => String(c.id) === tradeId)?.slug || '';
  const ideas = TITLE_IDEAS.find((t) => t.test.test(slug))?.ideas || (tradeId ? [] : DEFAULT_IDEAS);

  function pickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrors((prev) => ({ ...prev, photo: undefined }));
    setPhoto(file);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setFormError('');

    const min = parseLkr(budgetMin);
    const max = parseLkr(budgetMax);
    const mobileError = getSriLankanMobileError(whatsapp);
    const found: Errors = {
      trade_category_id: tradeId ? undefined : tx('Choose a trade.'),
      title: title.trim().length >= 4 ? undefined : tx('Say what needs doing in a few words.'),
      district: district ? undefined : tx('Choose a district.'),
      budget_max: min !== null && max !== null && max < min ? tx('The highest amount must be the same as or more than the lowest.') : undefined,
      client_name: name.trim().length >= 2 ? undefined : tx('Enter your name.'),
      client_whatsapp: !whatsapp.trim() ? tx('Enter your WhatsApp number.') : mobileError ? tx(mobileError) : undefined,
    };
    setErrors(found);
    const firstBad = Object.keys(found).find((key) => found[key as keyof Errors]);
    if (firstBad) {
      formRef.current?.querySelector(`[data-field="${firstBad}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    try {
      const body = new FormData();
      if (photo) {
        const ready = await compressImageForUpload(photo, 1600)
          .then(fitUploadLimit)
          .catch(() => null);
        if (!ready) {
          setErrors({ photo: tx('This photo could not be used. Try a JPG or PNG under 5 MB.') });
          setSubmitting(false);
          return;
        }
        body.append('photo', ready);
      }
      const fields: Record<string, string> = {
        title: title.trim(),
        description: description.trim(),
        trade_category_id: tradeId,
        district,
        area: area.trim(),
        urgency,
        budget_min: min?.toString() ?? '',
        budget_max: max?.toString() ?? '',
        client_name: name.trim(),
        client_whatsapp: whatsapp.trim(),
      };
      for (const [key, value] of Object.entries(fields)) if (value) body.append(key, value);

      const res = await apiFetch<{ request: ClientMatchJob; manage_token: string; manage_url: string }>('/api/v1/match/requests', {
        method: 'POST',
        body,
      });
      saveJobLink({
        uuid: res.request.uuid,
        token: res.manage_token,
        title: res.request.title,
        reference_code: res.request.reference_code,
      });
      router.push(res.manage_url);
    } catch (e2) {
      if (e2 instanceof ApiError && e2.errors) {
        setErrors(Object.fromEntries(Object.entries(e2.errors).map(([key, list]) => [key, list[0]])));
      }
      setFormError(
        e2 instanceof ApiError && e2.status === 429
          ? tx('Too many jobs were posted from this connection. Try again in a minute.')
          : e2 instanceof ApiError
            ? e2.message
            : tx('Your job was not posted. Check your connection and try again.')
      );
      setSubmitting(false);
    }
  }

  const fieldError = (key: keyof Errors) =>
    errors[key] ? (
      <p role="alert" className="mt-1.5 text-xs font-semibold text-blu-danger">
        {errors[key]}
      </p>
    ) : null;

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="mx-auto w-full max-w-2xl space-y-6 rounded-panel border border-blu-border bg-white p-5 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blu-border pb-4">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-blu-electric">
            {tx('30-Second Job Request · Free & Zero Commission')}
          </p>
          <h3 className="mt-1 font-display text-lg font-extrabold text-blu-ink">
            {tx('Tell Nearby BLU Pros What You Need Done')}
          </h3>
        </div>
        <span className="rounded-full bg-blu-ice px-3 py-1 text-[11px] font-bold text-blu-electric">
          {tx('No account needed')}
        </span>
      </div>

      <div data-field="photo">
        {photoUrl ? (
          <div className="relative">
            <img src={photoUrl} alt={tx('Your job photo')} className="h-52 w-full rounded-card object-cover" />
            <button
              type="button"
              onClick={() => setPhoto(null)}
              className="absolute right-3 top-3 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-blu-ink shadow-blu-pill"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {tx('Remove')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Camera, label: tx('Take a photo'), accept: 'image/*', capture: 'environment' as const },
              // Naming the types makes iPhones convert their own photo format to JPG.
              { icon: ImagePlus, label: tx('Choose a photo'), accept: 'image/jpeg,image/png,image/webp', capture: undefined },
            ].map(({ icon: Icon, label, accept, capture }) => (
              <label
                key={label}
                className="flex min-h-[92px] cursor-pointer flex-col items-center justify-center gap-2 rounded-card border border-dashed border-blu-borderStrong bg-blu-warm px-2 text-center text-sm font-semibold text-blu-ink transition focus-within:ring-2 focus-within:ring-blu-electric hover:border-blu-charcoal"
              >
                <Icon className="h-5 w-5 text-blu-electric" aria-hidden="true" />
                {label}
                <input type="file" accept={accept} capture={capture} onChange={pickPhoto} className="sr-only" />
              </label>
            ))}
          </div>
        )}
        {fieldError('photo')}
      </div>

      <div data-field="trade_category_id">
        <p className="mb-1.5 text-sm font-semibold text-blu-ink">{tx('Trade')}</p>
        <BluSelect
          ariaLabel={tx('Trade')}
          value={tradeId}
          onChange={setTradeId}
          placeholder={tx('Who do you need?')}
          options={taxonomies.categories.map((c) => ({ value: String(c.id), label: c.name }))}
          size="lg"
        />
        {fieldError('trade_category_id')}
      </div>

      <div data-field="title">
        <Input
          label={tx('What needs doing?')}
          value={title}
          maxLength={120}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={tx('e.g. Breaker trips when the oven is on')}
          error={errors.title}
        />
        {ideas.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-2">
            {ideas.map((idea) => (
              <button key={idea} type="button" onClick={() => setTitle(tx(idea))} className={chipClass(title === tx(idea))}>
                {tx(idea)}
              </button>
            ))}
          </div>
        )}
      </div>

      <Textarea
        label={tx('Details (optional)')}
        rows={3}
        maxLength={2000}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        hint={tx('Everyone can read this. Leave out your address and phone number.')}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div data-field="district">
          <p className="mb-1.5 text-sm font-semibold text-blu-ink">{tx('District')}</p>
          <BluSelect
            ariaLabel={tx('District')}
            value={district}
            onChange={setDistrict}
            placeholder={tx('Choose a district')}
            options={taxonomies.districts.map((d) => ({ value: d, label: tx(d) }))}
            size="lg"
          />
          {fieldError('district')}
        </div>
        <Input label={tx('Town (optional)')} value={area} maxLength={100} onChange={(e) => setArea(e.target.value)} placeholder={tx('e.g. Nugegoda')} />
      </div>

      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold text-blu-ink">{tx('When?')}</legend>
        <div className="flex flex-wrap gap-2">
          {URGENCIES.map((u) => (
            <button key={u.value} type="button" aria-pressed={urgency === u.value} onClick={() => setUrgency(u.value)} className={chipClass(urgency === u.value)}>
              {tx(u.label)}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset data-field="budget_max">
        <legend className="mb-1.5 text-sm font-semibold text-blu-ink">{tx('Budget in LKR (optional)')}</legend>
        <div className="flex flex-wrap gap-2">
          {BUDGETS.map((b) => {
            const active = budgetMin === b.min && budgetMax === b.max;
            return (
              <button
                key={b.label}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setBudgetMin(active ? '' : b.min);
                  setBudgetMax(active ? '' : b.max);
                }}
                className={`${chipClass(active)} tabular-nums`}
              >
                {b.label}
              </button>
            );
          })}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Input aria-label={tx('Lowest budget in LKR')} inputMode="numeric" maxLength={11} value={budgetMin} onChange={(e) => setBudgetMin(e.target.value)} placeholder={tx('From')} />
          <Input aria-label={tx('Highest budget in LKR')} inputMode="numeric" maxLength={11} value={budgetMax} onChange={(e) => setBudgetMax(e.target.value)} placeholder={tx('To')} />
        </div>
        {fieldError('budget_max')}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div data-field="client_name">
          <Input label={tx('Your name')} autoComplete="name" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} error={errors.client_name} />
        </div>
        <div data-field="client_whatsapp">
          <Input
            label={tx('WhatsApp number')}
            type="tel"
            autoComplete="tel"
            maxLength={24}
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="077 123 4567"
            error={errors.client_whatsapp}
          />
        </div>
      </div>

      <p className="flex gap-2.5 rounded-xl bg-blu-warm p-4 text-sm leading-relaxed text-blu-inkSecondary">
        <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-blu-ink" aria-hidden="true" />
        {tx('Your number is hidden publicly and only shared with up to 5 Blu Pros who match your job. You will see what Blu has verified about each one.')}
      </p>

      {formError && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
          {formError}
        </p>
      )}
      <Button type="submit" size="lg" loading={submitting} className="w-full">
        {submitting ? tx('Posting your job...') : tx('Post Job for Free')}
      </Button>
    </form>
  );
}
