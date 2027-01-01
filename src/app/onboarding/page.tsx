'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BluLogo } from '@/components/brand/BluLogo';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  LogOut,
  MapPin,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { getDashboardHomeForUser, isAdminUser, useAuth } from '@/lib/auth';
import { useLocale, type BluLocale, useT } from '@/lib/i18n';
import { getSriLankanPhoneError } from '@/lib/phone';
import type { ProfessionalProfileDetail, TaxonomiesBootstrap } from '@/types/pro';

export default function ProfessionalOnboardingPage() {
  const tx = useT();
  const router = useRouter();
  const { user, authenticated, loading, logout, refreshUser } = useAuth();
  const { locale, dict } = useLocale();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [taxonomies, setTaxonomies] = useState<TaxonomiesBootstrap | null>(null);
  const [isLegacyWorker, setIsLegacyWorker] = useState(false);

  const [primaryCategoryId, setPrimaryCategoryId] = useState<number | ''>('');
  const [district, setDistrict] = useState('Colombo');
  const [yearsExperience, setYearsExperience] = useState(2);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [openToWork, setOpenToWork] = useState(true);
  const [availableForContract, setAvailableForContract] = useState(true);

  const [visibility, setVisibility] = useState<'public' | 'unlisted'>('public');
  const [indexable, setIndexable] = useState(true);
  const [showWhatsapp, setShowWhatsapp] = useState(false);
  const [showPhone, setShowPhone] = useState(false);
  const [showEmail, setShowEmail] = useState(false);
  const [publicationConsent, setPublicationConsent] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [taxonomyError, setTaxonomyError] = useState(false);
  const [loadingInit, setLoadingInit] = useState(true);
  const [profileHydrated, setProfileHydrated] = useState(false);

  const [accountDetails, setAccountDetails] = useState<{ name: string; slug: string; whatsapp: string } | null>(null);

  // One draft per account, so people sharing a phone or computer never see each other's details.
  const DRAFT_KEY = `blu_onboarding_draft_v2_${user?.id}`;

  useEffect(() => {
    if (!loading && !authenticated) {
      router.replace('/sign-in?next=/onboarding');
    }
  }, [loading, authenticated, router]);

  // Reload only localized trade taxonomy labels when language changes — NEVER wipe user form fields!
  const fetchTaxonomies = (lang: BluLocale) => {
    setTaxonomyError(false);
    return apiFetch<TaxonomiesBootstrap>(`/api/v1/taxonomies/bootstrap?lang=${lang}`, { token: null })
      .then((tax) => setTaxonomies(tax))
      .catch(() => setTaxonomyError(true));
  };

  useEffect(() => {
    if (!authenticated) return;
    fetchTaxonomies(locale);
  }, [authenticated, locale]);

  // Hydrate existing profile or local draft ONCE per authenticated session
  useEffect(() => {
    if (!authenticated || profileHydrated) return;
    let active = true;
    setLoadingInit(true);
    try {
      // The old draft was shared by every account on the device.
      window.localStorage.removeItem('blu_onboarding_draft_v1');
    } catch {
      // ignore storage errors
    }
    apiFetch<{
      has_profile: boolean;
      profile: ProfessionalProfileDetail | null;
      legacy_prefill?: {
        name?: string;
        suggested_slug?: string;
        headline?: string;
        bio?: string;
        whatsapp_number?: string;
        is_legacy_worker?: boolean;
      };
    }>('/api/v1/me/profile')
      .then((me) => {
        if (!active) return;
        if (me.has_profile && me.profile) {
          setName(me.profile.name || '');
          setSlug(me.profile.slug || '');
          setHeadline(me.profile.headline || '');
          setBio(me.profile.bio || '');
          setPrimaryCategoryId(me.profile.primary_category_id || '');
          setDistrict(me.profile.district || 'Colombo');
          setYearsExperience(me.profile.years_experience || 0);
          setWhatsapp(me.profile.whatsapp_number || me.profile.phone || '');
          setOpenToWork(Boolean(me.profile.open_to_work));
          setAvailableForContract(Boolean(me.profile.available_for_contract));
          if (me.profile.visibility === 'unlisted' || me.profile.visibility === 'public') {
            setVisibility(me.profile.visibility);
          }
          if (typeof me.profile.indexable === 'boolean') {
            setIndexable(me.profile.indexable);
          }
          if (me.profile.contact_preferences) {
            setShowWhatsapp(Boolean(me.profile.contact_preferences.show_whatsapp));
            setShowPhone(Boolean(me.profile.contact_preferences.show_phone));
            setShowEmail(Boolean(me.profile.contact_preferences.show_email));
          }
          if (me.profile.published && me.profile.public_opted_in_at) {
            setPublicationConsent(true);
          }
        } else {
          const urlHandle =
            typeof window !== 'undefined'
              ? (new URLSearchParams(window.location.search).get('handle') || '')
                  .toLowerCase()
                  .replace(/[^a-z0-9-]/g, '')
                  .slice(0, 40)
              : '';
          let draft: Partial<{
            name: string;
            slug: string;
            headline: string;
            bio: string;
            primaryCategoryId: number | '';
            district: string;
            yearsExperience: number;
            whatsapp: string;
          }> = {};
          try {
            const raw = window.localStorage.getItem(DRAFT_KEY);
            if (raw) draft = JSON.parse(raw);
          } catch {
            // ignore storage errors
          }

          const own = {
            name: me.legacy_prefill?.name || user?.display_name || '',
            slug: me.legacy_prefill?.suggested_slug || '',
            whatsapp: me.legacy_prefill?.whatsapp_number || '',
          };
          setAccountDetails(own);
          // An admin account is named after the team, not the worker, so it starts empty.
          const start = isAdminUser(user) ? { name: '', slug: '', whatsapp: '' } : own;
          setName(draft.name ?? start.name);
          setSlug(urlHandle || (draft.slug ?? start.slug));
          setHeadline(draft.headline || me.legacy_prefill?.headline || '');
          setBio(draft.bio || me.legacy_prefill?.bio || '');
          setWhatsapp(draft.whatsapp ?? start.whatsapp);
          if (draft.primaryCategoryId) setPrimaryCategoryId(draft.primaryCategoryId);
          if (draft.district) setDistrict(draft.district);
          if (typeof draft.yearsExperience === 'number') setYearsExperience(draft.yearsExperience);
          if (me.legacy_prefill?.is_legacy_worker) setIsLegacyWorker(true);
        }
        setProfileHydrated(true);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingInit(false);
      });
    return () => {
      active = false;
    };
  }, [authenticated, profileHydrated, user, DRAFT_KEY]);

  // Persist unsaved onboarding fields locally across reloads
  useEffect(() => {
    if (!profileHydrated) return;
    try {
      window.localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ name, slug, headline, bio, primaryCategoryId, district, yearsExperience, whatsapp })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [DRAFT_KEY, profileHydrated, name, slug, headline, bio, primaryCategoryId, district, yearsExperience, whatsapp]);

  const categories = taxonomies?.categories || [];
  const tier1 = categories.filter((c) => c.tier === 1);
  const selectedCategory = categories.find((c) => c.id === Number(primaryCategoryId));

  async function saveProfileAndProceed(publishNow: boolean) {
    setError('');
    if (!primaryCategoryId) {
      setError(tx('Please choose your primary profession.'));
      setStep(1);
      return;
    }
    if (!name.trim() || !headline.trim()) {
      setError(tx('Please enter your display name and a short professional headline.'));
      setStep(2);
      return;
    }
    const phoneErr = getSriLankanPhoneError(whatsapp);
    if (phoneErr) {
      setError(phoneErr);
      setStep(2);
      return;
    }
    if (publishNow && !publicationConsent) {
      setError(tx('Please check the explicit publication consent box to publish publicly.'));
      return;
    }

    setSaving(true);
    try {
      await apiFetch('/api/v1/me/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim() || undefined,
          primary_category_id: Number(primaryCategoryId),
          district,
          years_experience: Number(yearsExperience) || 0,
          headline: headline.trim(),
          bio: bio.trim() || undefined,
          whatsapp_number: whatsapp.trim() || undefined,
          phone: whatsapp.trim() || undefined,
          open_to_work: openToWork,
          available_for_contract: availableForContract,
          contact_preferences: {
            show_whatsapp: showWhatsapp,
            show_phone: showPhone,
            show_email: showEmail,
            allow_employer_contact: true,
          },
        }),
      });

      if (publishNow) {
        await apiFetch('/api/v1/me/profile/opt-in-publish', {
          method: 'POST',
          body: JSON.stringify({
            publication_consent: true,
            visibility,
            indexable: visibility === 'public' ? indexable : false,
          }),
        });
      }

      await refreshUser();
      try {
        window.localStorage.removeItem(DRAFT_KEY);
      } catch {
        // ignore
      }
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : tx('Unable to save your profile.'));
    } finally {
      setSaving(false);
    }
  }

  if (loading || loadingInit) {
    return (
      <div className="flex flex-1 items-center justify-center bg-blu-warm p-8 text-sm text-blu-inkSecondary">
        {tx('Preparing your Blu onboarding workspace...')}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-blu-warm pb-16">
      {/* Minimal Top Bar */}
      <header className="sticky top-0 z-30 border-b border-blu-border bg-white/90 backdrop-blur-xl">
        <div className="blu-container flex h-16 items-center justify-between gap-4">
          <Link href="/" aria-label={tx('BLU Home')} className="inline-flex items-center">
            <BluLogo variant="horizontal" theme="light" size="sm" />
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              href={getDashboardHomeForUser(user)}
              className="inline-flex min-h-[40px] items-center rounded-full border border-blu-borderStrong px-4 text-xs font-semibold text-blu-ink hover:border-blu-ink sm:min-h-[44px] sm:px-5 sm:text-sm"
            >
              {tx('Skip for now')}
            </Link>
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.push('/');
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-blu-borderStrong bg-white px-3.5 text-xs font-semibold text-blu-inkSecondary transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 sm:min-h-[44px] sm:px-4 sm:text-sm"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{tx('Sign out')}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="blu-container max-w-3xl pt-8 sm:pt-12">
        <p className="mb-5 text-sm text-blu-inkSecondary">
          {tx('This is optional. You can use Blu without a worker profile and create one later from your dashboard.')}
        </p>
        {/* Progress Steps */}
        {taxonomyError && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
            <span>{tx('Unable to load trade categories right now. Your entered form fields are preserved.')}</span>
            <button
              type="button"
              onClick={() => fetchTaxonomies(locale)}
              className="rounded-full bg-amber-900 px-3 py-1 font-semibold text-white"
            >
              {tx('Retry')}
            </button>
          </div>
        )}
        <div className="mb-7 grid grid-cols-3 gap-2 text-xs font-semibold">
          {[
            [1, dict.onboarding.stepTrade],
            [2, dict.onboarding.stepIdentity || 'Professional identity'],
            [3, dict.onboarding.stepConsent],
          ].map(([num, label]) => {
            const active = step === num;
            const done = step > (num as number);
            return (
              <button
                key={String(num)}
                type="button"
                onClick={() => setStep(num as 1 | 2 | 3)}
                className={`flex flex-1 items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition ${
                  active
                    ? 'border-blu-electric bg-white text-blu-ink'
                    : done
                    ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                    : 'border-blu-border bg-white/60 text-blu-inkMuted'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    active
                      ? 'bg-blu-electric text-white'
                      : done
                      ? 'bg-emerald-600 text-white'
                      : 'bg-blu-iceSubtle text-blu-inkSecondary'
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : num}
                </span>
                <span className="truncate">{label as string}</span>
              </button>
            );
          })}
        </div>

        {/* Legacy Worker Opt-In Notice */}
        {isLegacyWorker && (
          <div className="mb-6 rounded-2xl border border-blu-electric/25 bg-blu-ice p-4 text-xs leading-relaxed text-[#1E3A8A]">
            <p className="font-bold">{tx('Welcome back to the new Blu Professional Platform.')}</p>
            <p className="mt-1">
              {tx('Your existing Blu account, past verification status, and historical records are safely preserved. Nothing is published publicly until you review your details below and explicitly opt in.')}
            </p>
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        <div className="rounded-3xl border border-blu-border bg-white p-6 sm:p-9">
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold text-blu-ink sm:text-3xl">
                  {dict.onboarding.title}
                </h1>
                <p className="mt-1.5 text-sm text-blu-inkSecondary">
                  {tx('Choose your primary profession and Sri Lankan district. You can add skills, NVQ certificates, and portfolio photos progressively later.')}
                </p>
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blu-electric">
                  {tx('Priority Technical Trades')}
                </span>
                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                  {tier1.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setPrimaryCategoryId(cat.id)}
                      className={`rounded-2xl border p-4 text-left transition ${
                        Number(primaryCategoryId) === cat.id
                          ? 'border-blu-electric bg-blu-electric/5 ring-1 ring-blu-electric'
                          : 'border-blu-border bg-blu-warm/50 hover:border-blu-ink'
                      }`}
                    >
                      <div className="font-display text-sm font-bold text-blu-ink">
                        {cat.name}
                      </div>
                      {cat.description && (
                        <p className="mt-1 text-xs text-blu-inkSecondary line-clamp-2">{tx(cat.description)}</p>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block sm:col-span-1">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Or Choose Any Trade')}</span>
                  <select
                    value={primaryCategoryId}
                    onChange={(e) => setPrimaryCategoryId(e.target.value ? Number(e.target.value) : '')}
                    className="blu-input mt-1.5 text-xs"
                  >
                    <option value="">{tx('Select profession...')}</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Base District *')}</span>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="blu-input mt-1.5 text-xs"
                  >
                    {(taxonomies?.districts || ['Colombo', 'Gampaha', 'Kandy', 'Galle']).map((d) => (
                      <option key={d} value={d}>
                        {tx(d)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Years Experience')}</span>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={yearsExperience}
                    onChange={(e) => setYearsExperience(Math.max(0, Number(e.target.value) || 0))}
                    className="blu-input mt-1.5 text-xs"
                  />
                </label>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!primaryCategoryId) {
                      setError(tx('Select a primary trade category to continue.'));
                      return;
                    }
                    setError('');
                    if (!headline && selectedCategory) {
                      setHeadline(selectedCategory.name);
                    }
                    setStep(2);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-blu-charcoal px-6 py-3 text-sm font-semibold text-white hover:bg-blu-electric"
                >
                  {tx('Continue')}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-2xl font-bold text-blu-ink">
                  {tx('Define your professional identity')}
                </h2>
                <p className="mt-1 text-sm text-blu-inkSecondary">
                  {tx('This powers your public profile, digital Blu Card, and downloadable PDF CV.')}
                </p>
                {accountDetails && (
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold text-blu-electric">
                    <button
                      type="button"
                      className="min-h-[40px] hover:underline"
                      onClick={() => {
                        setName(accountDetails.name);
                        setSlug(accountDetails.slug);
                        setWhatsapp(accountDetails.whatsapp);
                      }}
                    >
                      {tx('Use my account details')}
                    </button>
                    {(name || slug || headline || bio || whatsapp) && (
                      <button
                        type="button"
                        className="min-h-[40px] hover:underline"
                        onClick={() => {
                          setName('');
                          setSlug('');
                          setHeadline('');
                          setBio('');
                          setWhatsapp('');
                        }}
                      >
                        {tx('Clear these details')}
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Display Name *')}</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={tx('Kasun Perera')}
                    className="blu-input mt-1.5"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">
                    {tx('Public Handle (blu.lk/in/...)')}
                  </span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
                    placeholder="kasun-perera"
                    className="blu-input mt-1.5 font-mono text-xs"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">
                  {tx('Professional Headline * (English, Sinhala, or Tamil supported)')}
                </span>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder={tx('e.g. NVQ Level 4 Industrial & Solar Electrician')}
                  className="blu-input mt-1.5"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">
                  {tx('Short Professional Bio (Optional)')}
                </span>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder={tx('Briefly summarize your experience, key systems you handle, and districts served...')}
                  className="blu-input mt-1.5"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">
                    {tx('WhatsApp / Contact Number (Optional)')}
                  </span>
                  <input
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+94 77 123 4567"
                    className="blu-input mt-1.5"
                  />
                </label>
                <div className="flex flex-col justify-center gap-2 pt-3">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-blu-ink">
                    <input
                      type="checkbox"
                      checked={openToWork}
                      onChange={(e) => setOpenToWork(e.target.checked)}
                      className="h-4 w-4 rounded accent-blu-electric"
                    />
                    {tx('Open to full-time employment')}
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-blu-ink">
                    <input
                      type="checkbox"
                      checked={availableForContract}
                      onChange={(e) => setAvailableForContract(e.target.checked)}
                      className="h-4 w-4 rounded accent-blu-electric"
                    />
                    {tx('Available for contract / project work')}
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-blu-borderStrong px-5 py-2.5 text-xs font-semibold text-blu-ink"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  {tx('Back')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!name.trim() || !headline.trim()) {
                      setError(tx('Enter your name and headline to continue.'));
                      return;
                    }
                    setError('');
                    setStep(3);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-blu-charcoal px-6 py-3 text-sm font-semibold text-white hover:bg-blu-electric"
                >
                  {tx('Preview & Privacy')}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-blu-ink">
                  {tx('Preview identity & confirm privacy')}
                </h2>
                <p className="mt-1 text-sm text-blu-inkSecondary">
                  {tx('Review your live Blu Card preview and decide how your profile appears online.')}
                </p>
              </div>

              {/* Live Blu Card Preview */}
              <div className="rounded-2xl bg-blu-charcoal p-6 text-white">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blu-sky">
                      {tx('Live Blu Identity Preview')}
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-bold">{name || tx('Your Name')}</h3>
                    <p className="mt-0.5 text-sm text-blu-darkSecondary">{headline}</p>
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-blu-darkMuted">
                      <MapPin className="h-3.5 w-3.5" />
                      {tx('{0} · {1}, Sri Lanka · {2} yrs exp', [selectedCategory?.name, district, yearsExperience])}
                    </p>
                  </div>
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white text-blu-ink">
                    <QrCode className="h-9 w-9" />
                  </div>
                </div>
                <p className="mt-4 border-t border-white/10 pt-3 font-mono text-xs text-blu-darkMuted">
                  blu.lk/in/{slug || 'your-handle'}
                </p>
              </div>

              {/* Privacy & Contact Controls */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-blu-border bg-blu-warm/70 p-4 space-y-2.5">
                  <p className="text-xs font-bold text-blu-ink">{tx('Visibility Mode')}</p>
                  <label className="flex cursor-pointer items-start gap-2 text-xs">
                    <input
                      type="radio"
                      name="visibility"
                      checked={visibility === 'public'}
                      onChange={() => setVisibility('public')}
                      className="mt-0.5 accent-blu-electric"
                    />
                    <span>
                      <strong className="text-blu-ink">{tx('Public Directory')}</strong>{' '}{tx('(discoverable in search & shareable link)')}
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-start gap-2 text-xs">
                    <input
                      type="radio"
                      name="visibility"
                      checked={visibility === 'unlisted'}
                      onChange={() => setVisibility('unlisted')}
                      className="mt-0.5 accent-blu-electric"
                    />
                    <span>
                      <strong className="text-blu-ink">{tx('Unlisted Link Only')}</strong>{' '}{tx('(accessible via your Blu Card QR, hidden from public directory)')}
                    </span>
                  </label>
                  {visibility === 'public' && (
                    <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs text-blu-inkSecondary">
                      <input
                        type="checkbox"
                        checked={indexable}
                        onChange={(e) => setIndexable(e.target.checked)}
                        className="h-4 w-4 rounded accent-blu-electric"
                      />
                      {tx('Allow Google & search engine indexing')}
                    </label>
                  )}
                </div>

                <div className="rounded-2xl border border-blu-border bg-blu-warm/70 p-4 space-y-2.5">
                  <p className="text-xs font-bold text-blu-ink">{tx('Contact Preferences')}</p>
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-blu-ink">
                    <input
                      type="checkbox"
                      checked={showWhatsapp}
                      onChange={(e) => setShowWhatsapp(e.target.checked)}
                      className="h-4 w-4 rounded accent-blu-electric"
                    />
                    {tx('Allow WhatsApp contact reveal')}
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-blu-ink">
                    <input
                      type="checkbox"
                      checked={showPhone}
                      onChange={(e) => setShowPhone(e.target.checked)}
                      className="h-4 w-4 rounded accent-blu-electric"
                    />
                    {tx('Allow direct phone reveal')}
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-blu-ink">
                    <input
                      type="checkbox"
                      checked={showEmail}
                      onChange={(e) => setShowEmail(e.target.checked)}
                      className="h-4 w-4 rounded accent-blu-electric"
                    />
                    {tx('Allow email address reveal')}
                  </label>
                </div>
              </div>

              {/* Explicit Publication Consent Checkbox */}
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-blu-electric/30 bg-blu-ice p-4 text-xs leading-relaxed text-blu-ink">
                <input
                  type="checkbox"
                  checked={publicationConsent}
                  onChange={(e) => setPublicationConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded accent-blu-electric"
                />
                <span>
                  <strong className="inline-flex items-center gap-1 text-blu-electric">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {tx('Explicit Publication Consent:')}
                  </strong>{' '}{tx('I confirm the professional details above are accurate and consent to publishing my Blu Professional Profile under the visibility and contact settings selected above. I can change privacy settings or unpublish anytime.')}
                </span>
              </label>

              <div className="flex flex-col-reverse justify-between gap-3 pt-2 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-blu-borderStrong px-5 py-2.5 text-xs font-semibold text-blu-ink"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  {tx('Back')}
                </button>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => saveProfileAndProceed(false)}
                    className="inline-flex items-center justify-center rounded-full border border-blu-ink bg-white px-5 py-2.5 text-xs font-semibold text-blu-ink hover:bg-blu-warm disabled:opacity-60"
                  >
                    {dict.onboarding.saveDraft}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => saveProfileAndProceed(true)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-blu-electric px-6 py-2.5 text-xs font-semibold text-white hover:bg-blu-electricHover disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {saving ? tx('Publishing...') : dict.onboarding.publishCta}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
