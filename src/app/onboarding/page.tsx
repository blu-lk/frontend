'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  MapPin,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useLocale, type BluLocale } from '@/lib/i18n';
import { getSriLankanPhoneError } from '@/lib/phone';
import type { ProfessionalProfileDetail, TaxonomiesBootstrap } from '@/types/pro';

export default function ProfessionalOnboardingPage() {
  const router = useRouter();
  const { user, authenticated, loading, refreshUser } = useAuth();
  const { locale, dict, setLocale } = useLocale();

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

  const DRAFT_KEY = 'blu_onboarding_draft_v1';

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

          setName(draft.name || me.legacy_prefill?.name || user?.display_name || '');
          setSlug(urlHandle || draft.slug || me.legacy_prefill?.suggested_slug || '');
          setHeadline(draft.headline || me.legacy_prefill?.headline || '');
          setBio(draft.bio || me.legacy_prefill?.bio || '');
          setWhatsapp(draft.whatsapp || me.legacy_prefill?.whatsapp_number || '');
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
  }, [authenticated, profileHydrated, user?.display_name]);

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
  }, [profileHydrated, name, slug, headline, bio, primaryCategoryId, district, yearsExperience, whatsapp]);

  const categories = taxonomies?.categories || [];
  const tier1 = categories.filter((c) => c.tier === 1);
  const selectedCategory = categories.find((c) => c.id === Number(primaryCategoryId));

  async function saveProfileAndProceed(publishNow: boolean) {
    setError('');
    if (!primaryCategoryId) {
      setError('Please choose your primary profession.');
      setStep(1);
      return;
    }
    if (!name.trim() || !headline.trim()) {
      setError('Please enter your display name and a short professional headline.');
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
      setError('Please check the explicit publication consent box to publish publicly.');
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
      setError(err instanceof Error ? err.message : 'Unable to save your profile.');
    } finally {
      setSaving(false);
    }
  }

  if (loading || loadingInit) {
    return (
      <div className="flex flex-1 items-center justify-center bg-[#F7F6F2] p-8 text-sm text-[#525866]">
        Preparing your Blu onboarding workspace...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F6F2] pb-16">
      {/* Minimal Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-white/90 backdrop-blur-xl">
        <div className="blu-container flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <img src="/images/blu-logo.png" alt="Blu" className="h-8 w-8 rounded-full" />
            <span className="font-display text-lg font-bold text-[#111318]">Blu</span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="inline-flex rounded-full border border-[#E5E7EB] bg-[#F7F6F2] p-0.5">
              {(['en', 'si', 'ta'] as BluLocale[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    locale === code ? 'bg-[#111318] text-white' : 'text-[#525866]'
                  }`}
                >
                  {code === 'en' ? 'EN' : code === 'si' ? 'සිං' : 'தமி'}
                </button>
              ))}
            </div>
            <Link
              href="/dashboard"
              className="text-xs font-semibold text-[#525866] hover:text-[#111318]"
            >
              Skip to Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="blu-container max-w-3xl pt-8 sm:pt-12">
        {/* Progress Steps */}
        {taxonomyError && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
            <span>Unable to load trade categories right now. Your entered form fields are preserved.</span>
            <button
              type="button"
              onClick={() => fetchTaxonomies(locale)}
              className="rounded-full bg-amber-900 px-3 py-1 font-semibold text-white"
            >
              Retry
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
                    ? 'border-[#0055FF] bg-white text-[#111318]'
                    : done
                    ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                    : 'border-[#E5E7EB] bg-white/60 text-[#6E6E73]'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    active
                      ? 'bg-[#0055FF] text-white'
                      : done
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#F5F5F7] text-[#525866]'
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
          <div className="mb-6 rounded-2xl border border-[#0055FF]/25 bg-[#F5F9FF] p-4 text-xs leading-relaxed text-[#1E3A8A]">
            <p className="font-bold">Welcome back to the new Blu Professional Platform.</p>
            <p className="mt-1">
              Your existing Blu account, past verification status, and historical records are safely
              preserved. Nothing is published publicly until you review your details below and
              explicitly opt in.
            </p>
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        <div className="rounded-3xl border border-[#E5E7EB] bg-white p-6 sm:p-9">
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#111318] sm:text-3xl">
                  {dict.onboarding.title}
                </h1>
                <p className="mt-1.5 text-sm text-[#525866]">
                  Choose your primary profession and Sri Lankan district. You can add skills,
                  NVQ certificates, and portfolio photos progressively later.
                </p>
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#0055FF]">
                  Priority Technical Trades
                </span>
                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                  {tier1.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setPrimaryCategoryId(cat.id)}
                      className={`rounded-2xl border p-4 text-left transition ${
                        Number(primaryCategoryId) === cat.id
                          ? 'border-[#0055FF] bg-[#0055FF]/5 ring-1 ring-[#0055FF]'
                          : 'border-[#E5E7EB] bg-[#F7F6F2]/50 hover:border-[#111318]'
                      }`}
                    >
                      <div className="font-display text-sm font-bold text-[#111318]">
                        {cat.name}
                      </div>
                      {cat.description && (
                        <p className="mt-1 text-xs text-[#525866] line-clamp-2">{cat.description}</p>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block sm:col-span-1">
                  <span className="text-xs font-semibold text-[#111318]">Or Choose Any Trade</span>
                  <select
                    value={primaryCategoryId}
                    onChange={(e) => setPrimaryCategoryId(e.target.value ? Number(e.target.value) : '')}
                    className="blu-input mt-1.5 text-xs"
                  >
                    <option value="">Select profession...</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[#111318]">Base District *</span>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="blu-input mt-1.5 text-xs"
                  >
                    {(taxonomies?.districts || ['Colombo', 'Gampaha', 'Kandy', 'Galle']).map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[#111318]">Years Experience</span>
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
                      setError('Select a primary trade category to continue.');
                      return;
                    }
                    setError('');
                    if (!headline && selectedCategory) {
                      setHeadline(selectedCategory.name);
                    }
                    setStep(2);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#111318] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0055FF]"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#111318]">
                  Define your professional identity
                </h2>
                <p className="mt-1 text-sm text-[#525866]">
                  This powers your public profile, digital Blu Card, and downloadable PDF CV.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold text-[#111318]">Display Name *</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Kasun Perera"
                    className="blu-input mt-1.5"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-[#111318]">
                    Public Handle (blu.lk/in/...)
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
                <span className="text-xs font-semibold text-[#111318]">
                  Professional Headline * (English, Sinhala, or Tamil supported)
                </span>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g. NVQ Level 4 Industrial & Solar Electrician"
                  className="blu-input mt-1.5"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#111318]">
                  Short Professional Bio (Optional)
                </span>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Briefly summarize your experience, key systems you handle, and districts served..."
                  className="blu-input mt-1.5"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold text-[#111318]">
                    WhatsApp / Contact Number (Optional)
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
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#111318]">
                    <input
                      type="checkbox"
                      checked={openToWork}
                      onChange={(e) => setOpenToWork(e.target.checked)}
                      className="h-4 w-4 rounded accent-[#0055FF]"
                    />
                    Open to full-time employment
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#111318]">
                    <input
                      type="checkbox"
                      checked={availableForContract}
                      onChange={(e) => setAvailableForContract(e.target.checked)}
                      className="h-4 w-4 rounded accent-[#0055FF]"
                    />
                    Available for contract / project work
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D2D2D7] px-5 py-2.5 text-xs font-semibold text-[#111318]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!name.trim() || !headline.trim()) {
                      setError('Enter your name and headline to continue.');
                      return;
                    }
                    setError('');
                    setStep(3);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#111318] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0055FF]"
                >
                  Preview &amp; Privacy
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#111318]">
                  Preview identity &amp; confirm privacy
                </h2>
                <p className="mt-1 text-sm text-[#525866]">
                  Review your live Blu Card preview and decide how your profile appears online.
                </p>
              </div>

              {/* Live Blu Card Preview */}
              <div className="rounded-2xl bg-[#111318] p-6 text-white">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#93B5FF]">
                      Live Blu Identity Preview
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-bold">{name || 'Your Name'}</h3>
                    <p className="mt-0.5 text-sm text-[#D1D5DB]">{headline}</p>
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-[#9CA3AF]">
                      <MapPin className="h-3.5 w-3.5" />
                      {selectedCategory?.name} · {district}, Sri Lanka · {yearsExperience} yrs exp
                    </p>
                  </div>
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white text-[#111318]">
                    <QrCode className="h-9 w-9" />
                  </div>
                </div>
                <p className="mt-4 border-t border-white/10 pt-3 font-mono text-xs text-[#9CA3AF]">
                  blu.lk/in/{slug || 'your-handle'}
                </p>
              </div>

              {/* Privacy & Contact Controls */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2]/70 p-4 space-y-2.5">
                  <p className="text-xs font-bold text-[#111318]">Visibility Mode</p>
                  <label className="flex cursor-pointer items-start gap-2 text-xs">
                    <input
                      type="radio"
                      name="visibility"
                      checked={visibility === 'public'}
                      onChange={() => setVisibility('public')}
                      className="mt-0.5 accent-[#0055FF]"
                    />
                    <span>
                      <strong className="text-[#111318]">Public Directory</strong> (discoverable in
                      search &amp; shareable link)
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-start gap-2 text-xs">
                    <input
                      type="radio"
                      name="visibility"
                      checked={visibility === 'unlisted'}
                      onChange={() => setVisibility('unlisted')}
                      className="mt-0.5 accent-[#0055FF]"
                    />
                    <span>
                      <strong className="text-[#111318]">Unlisted Link Only</strong> (accessible via
                      your Blu Card QR, hidden from public directory)
                    </span>
                  </label>
                  {visibility === 'public' && (
                    <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs text-[#525866]">
                      <input
                        type="checkbox"
                        checked={indexable}
                        onChange={(e) => setIndexable(e.target.checked)}
                        className="h-4 w-4 rounded accent-[#0055FF]"
                      />
                      Allow Google &amp; search engine indexing
                    </label>
                  )}
                </div>

                <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2]/70 p-4 space-y-2.5">
                  <p className="text-xs font-bold text-[#111318]">Contact Preferences</p>
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-[#111318]">
                    <input
                      type="checkbox"
                      checked={showWhatsapp}
                      onChange={(e) => setShowWhatsapp(e.target.checked)}
                      className="h-4 w-4 rounded accent-[#0055FF]"
                    />
                    Allow WhatsApp contact reveal
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-[#111318]">
                    <input
                      type="checkbox"
                      checked={showPhone}
                      onChange={(e) => setShowPhone(e.target.checked)}
                      className="h-4 w-4 rounded accent-[#0055FF]"
                    />
                    Allow direct phone reveal
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-[#111318]">
                    <input
                      type="checkbox"
                      checked={showEmail}
                      onChange={(e) => setShowEmail(e.target.checked)}
                      className="h-4 w-4 rounded accent-[#0055FF]"
                    />
                    Allow email address reveal
                  </label>
                </div>
              </div>

              {/* Explicit Publication Consent Checkbox */}
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#0055FF]/30 bg-[#F5F9FF] p-4 text-xs leading-relaxed text-[#111318]">
                <input
                  type="checkbox"
                  checked={publicationConsent}
                  onChange={(e) => setPublicationConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#0055FF]"
                />
                <span>
                  <strong className="inline-flex items-center gap-1 text-[#0055FF]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Explicit Publication Consent:
                  </strong>{' '}
                  I confirm the professional details above are accurate and consent to publishing my
                  Blu Professional Profile under the visibility and contact settings selected above.
                  I can change privacy settings or unpublish anytime.
                </span>
              </label>

              <div className="flex flex-col-reverse justify-between gap-3 pt-2 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D2D2D7] px-5 py-2.5 text-xs font-semibold text-[#111318]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => saveProfileAndProceed(false)}
                    className="inline-flex items-center justify-center rounded-full border border-[#111318] bg-white px-5 py-2.5 text-xs font-semibold text-[#111318] hover:bg-[#F7F6F2] disabled:opacity-60"
                  >
                    {dict.onboarding.saveDraft}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => saveProfileAndProceed(true)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0055FF] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#0044CC] disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {saving ? 'Publishing...' : dict.onboarding.publishCta}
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
