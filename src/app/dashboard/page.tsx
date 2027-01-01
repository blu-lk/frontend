'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Award,
  Bell,
  Briefcase,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Download,
  ExternalLink,
  FileText,
  FolderKanban,
  IdCard,
  LayoutDashboard,
  MessageCircle,
  MessageSquareQuote,
  Newspaper,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  UserCircle2,
  Users,
  Wrench,
} from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '@/lib/api';
import { isAdminUser, useAuth } from '@/lib/auth';
import { useLocale, useT } from '@/lib/i18n';
import { compressImageForUpload, downloadProfessionalCvPdf } from '@/lib/cv-pdf';
import { DashboardShell, type DashboardNavItem } from '@/components/dashboard/DashboardShell';
import { EmailVerificationBanner } from '@/components/dashboard/EmailVerificationBanner';
import { ProDashboardPostsTab } from '@/components/dashboard/ProDashboardPostsTab';
import { ProDashboardPortfolioTab } from '@/components/dashboard/ProDashboardPortfolioTab';
import { ProDashboardCredentialsTab } from '@/components/dashboard/ProDashboardCredentialsTab';
import { ProDashboardVerificationTab } from '@/components/dashboard/ProDashboardVerificationTab';
import { ProDashboardSettingsTab } from '@/components/dashboard/ProDashboardSettingsTab';
import { ProDashboardNetworkCareersTab } from '@/components/dashboard/ProDashboardNetworkCareersTab';
import { BluCardView } from '@/components/pro/BluCardView';
import type {
  BluCardPayload,
  ProfileCompletionData,
  ProfessionalProfileDetail,
  TaxonomiesBootstrap,
} from '@/types/pro';
import type { ToolWorkspaceItem } from '@/types/blu';

type TabId =
  | 'overview'
  | 'profile'
  | 'skills'
  | 'qualifications'
  | 'portfolio'
  | 'posts'
  | 'card'
  | 'cv'
  | 'network'
  | 'recommendations'
  | 'careers'
  | 'notifications'
  | 'verification'
  | 'toolkit'
  | 'settings';

const TOOLKIT_LINKS = [
  { href: '/tools/warranty', name: 'Job Completion & Warranty Certificate', desc: 'Dual touch signatures & A4 PDF handover.' },
  { href: '/tools/business', name: 'LKR Invoices & Quotations', desc: 'Print-ready quotes, invoices & margins.' },
  { href: '/tools/estimate', name: '16 Trade Estimators', desc: 'Paint, tile, concrete, solar, tank & trade math.' },
  { href: '/tools/studio', name: 'Before & After Studio', desc: 'Side-by-side comparison & promo cards.' },
  { href: '/tools/sign', name: 'Visual PDF Signer', desc: 'Sign contracts & quotations locally.' },
  { href: '/tools/electricity', name: 'CEB Electricity & AC Calculator', desc: 'Domestic tariff & AC savings report.' },
  { href: '/tools/qr', name: 'QR Code Studio', desc: 'WhatsApp, Wi-Fi, vCard & link QR codes.' },
];

export default function ProfessionalDashboardPage() {
  const tx = useT();
  const router = useRouter();
  const { user, authenticated, loading, logout } = useAuth();
  const { dict } = useLocale();
  const [tab, setTab] = useState<TabId>('overview');
  const [siteUrl, setSiteUrl] = useState(
    (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '')
  );

  const [portfolioPrefill, setPortfolioPrefill] = useState<{ title: string; district: string } | null>(null);

  useEffect(() => {
    setSiteUrl(window.location.origin);
    const query = new URLSearchParams(window.location.search);
    const requested = query.get('tab');
    const prefillTitle = query.get('prefill_title')?.trim();
    if (prefillTitle) {
      setPortfolioPrefill({ title: prefillTitle.slice(0, 120), district: query.get('prefill_district')?.trim() || '' });
    }
    const validTabs: TabId[] = [
      'overview', 'profile', 'skills', 'qualifications', 'portfolio', 'posts',
      'card', 'cv', 'network', 'recommendations', 'careers',
      'notifications', 'verification', 'toolkit', 'settings',
    ];
    if (requested && validTabs.includes(requested as TabId)) {
      setTab(requested as TabId);
    }
  }, []);

  const [profile, setProfile] = useState<ProfessionalProfileDetail | null>(null);
  const [completion, setCompletion] = useState<ProfileCompletionData>({ score: 0, checklist: [] });
  const [taxonomies, setTaxonomies] = useState<TaxonomiesBootstrap>({
    locale: 'en',
    categories: [],
    skills: [],
    districts: [],
    nvq_levels: [],
  });
  const [savedTools, setSavedTools] = useState<ToolWorkspaceItem[]>([]);
  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const [loadingData, setLoadingData] = useState(true);

  // My Profile edit form state
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [headline, setHeadline] = useState('');
  const [primaryCategoryId, setPrimaryCategoryId] = useState<number | ''>('');
  const [specInput, setSpecInput] = useState('');
  const [bio, setBio] = useState('');
  const [district, setDistrict] = useState('Colombo');
  const [subLocation, setSubLocation] = useState('');
  const [yearsExp, setYearsExp] = useState(0);
  const [employmentStatus, setEmploymentStatus] = useState('self_employed');
  const [openToWork, setOpenToWork] = useState(false);
  const [availableForContract, setAvailableForContract] = useState(true);
  const [languagesInput, setLanguagesInput] = useState('English, Sinhala');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [cardTheme, setCardTheme] = useState<'graphite' | 'alabaster' | 'cobalt'>('graphite');

  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState<'avatar' | 'cover' | null>(null);
  const [exportingCv, setExportingCv] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [bannerMsg, setBannerMsg] = useState('');
  const [bannerErr, setBannerErr] = useState('');

  const hydrateForm = useCallback((p: ProfessionalProfileDetail) => {
    setName(p.name || '');
    setSlug(p.slug || '');
    setHeadline(p.headline || '');
    setPrimaryCategoryId(p.primary_category_id || '');
    setSpecInput((p.specializations || []).join(', '));
    setBio(p.bio || '');
    setDistrict(p.district || 'Colombo');
    setSubLocation(p.sub_location || '');
    setYearsExp(p.years_experience || 0);
    setEmploymentStatus(p.employment_status || 'self_employed');
    setOpenToWork(Boolean(p.open_to_work));
    setAvailableForContract(Boolean(p.available_for_contract));
    setLanguagesInput((p.languages || ['English', 'Sinhala']).join(', '));
    setPhone(p.phone || '');
    setWhatsapp(p.whatsapp_number || '');
    setEmail(p.email || '');
    setWebsite(p.website || '');
    setCardTheme((p.card_theme as 'graphite' | 'alabaster' | 'cobalt') || 'graphite');
  }, []);

  const loadWorkspace = useCallback(async () => {
    try {
      const [tax, me, toolsRes, notifsRes] = await Promise.all([
        apiFetch<TaxonomiesBootstrap>('/api/v1/taxonomies/bootstrap', { token: null }),
        apiFetch<{
          has_profile: boolean;
          profile: ProfessionalProfileDetail | null;
          completion: ProfileCompletionData;
        }>('/api/v1/me/profile'),
        apiFetch<{ data?: ToolWorkspaceItem[] }>('/api/tools-workspace/items').catch(() => ({
          data: [],
        })),
        apiFetch<{ unread_count?: number }>('/api/v1/me/notifications').catch(() => ({
          unread_count: 0,
        })),
      ]);
      setTaxonomies(tax);
      setProfile(me.profile);
      setCompletion(me.completion || { score: 0, checklist: [] });
      setSavedTools(toolsRes.data || []);
      setUnreadNotifs(notifsRes.unread_count || 0);
      if (me.profile) {
        hydrateForm(me.profile);
      }
    } finally {
      setLoadingData(false);
    }
  }, [hydrateForm]);

  useEffect(() => {
    if (!loading && !authenticated) {
      router.replace('/sign-in?next=' + encodeURIComponent('/dashboard' + window.location.search));
      return;
    }
    if (authenticated) {
      loadWorkspace();
    }
  }, [loading, authenticated, router, loadWorkspace]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setBannerMsg('');
    setBannerErr('');
    try {
      const res = await apiFetch<{
        profile: ProfessionalProfileDetail;
        completion: ProfileCompletionData;
      }>('/api/v1/me/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim() || undefined,
          headline: headline.trim(),
          primary_category_id: primaryCategoryId ? Number(primaryCategoryId) : null,
          specializations: specInput
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          bio: bio.trim() || null,
          district,
          sub_location: subLocation.trim() || null,
          years_experience: Number(yearsExp) || 0,
          employment_status: employmentStatus,
          open_to_work: openToWork,
          available_for_contract: availableForContract,
          languages: languagesInput
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          phone: phone.trim() || null,
          whatsapp_number: whatsapp.trim() || null,
          email: email.trim() || null,
          website: website.trim() || null,
          card_theme: cardTheme,
        }),
      });
      setProfile(res.profile);
      setCompletion(res.completion);
      hydrateForm(res.profile);
      setBannerMsg(tx('Professional profile saved.'));
    } catch (err) {
      setBannerErr(err instanceof Error ? err.message : tx('Unable to save profile.'));
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleProfilePhoto(slot: 'avatar' | 'cover', file?: File | null) {
    if (!file) return;
    setUploadingMedia(slot);
    setBannerMsg('');
    setBannerErr('');
    try {
      const compressed = await compressImageForUpload(file, slot === 'avatar' ? 800 : 1600);
      const fd = new FormData();
      fd.append('image', compressed);
      await apiFetch(`/api/v1/me/profile/${slot}`, { method: 'POST', body: fd });
      setBannerMsg(`${slot === 'avatar' ? tx('Profile photo') : tx('Cover photo')} updated.`);
      await loadWorkspace();
    } catch (err) {
      setBannerErr(err instanceof Error ? err.message : tx('Image upload failed.'));
    } finally {
      setUploadingMedia(null);
    }
  }

  async function handleThemeChange(nextTheme: 'graphite' | 'alabaster' | 'cobalt') {
    setCardTheme(nextTheme);
    if (!profile) return;
    try {
      await apiFetch('/api/v1/me/profile', {
        method: 'PATCH',
        body: JSON.stringify({ card_theme: nextTheme }),
      });
      await loadWorkspace();
    } catch {
      // ignore transient error
    }
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-blu-warm text-sm text-blu-inkSecondary">
        {tx('Loading your Blu Dashboard...')}
      </div>
    );
  }

  const navItems: DashboardNavItem[] = [
    { id: 'overview', label: dict.dashboard.overview || 'Overview', icon: LayoutDashboard, group: tx('Identity') },
    { id: 'profile', label: dict.dashboard.myProfile || 'My Profile', icon: UserCircle2, group: tx('Identity') },
    { id: 'skills', label: tx('Skills & Experience'), icon: Briefcase, group: tx('Identity') },
    { id: 'qualifications', label: tx('Qualifications'), icon: Award, group: tx('Identity') },
    {
      id: 'portfolio',
      label: dict.dashboard.portfolio || 'Portfolio',
      icon: FolderKanban,
      badge: profile?.projects.length || undefined,
      group: tx('Showcase'),
    },
    { id: 'posts', label: tx('Posts'), icon: Newspaper, group: tx('Showcase') },
    { id: 'card', label: dict.dashboard.bluCard || 'Blu Card', icon: IdCard, group: tx('Showcase') },
    { id: 'cv', label: tx('CV Export'), icon: FileText, group: tx('Showcase') },
    { id: 'network', label: dict.dashboard.myNetwork || 'My Network & Affiliations', icon: Users, group: tx('Network & Careers') },
    { id: 'recommendations', label: tx('Recommendations'), icon: MessageSquareQuote, group: tx('Network & Careers') },
    { id: 'careers', label: dict.dashboard.opportunities || 'Opportunities & Apps', icon: Compass, group: tx('Network & Careers') },
    {
      id: 'notifications',
      label: tx('Notifications & Activity'),
      icon: Bell,
      badge: unreadNotifs || undefined,
      group: tx('Network & Careers'),
    },
    { id: 'verification', label: dict.dashboard.verification || 'Verification', icon: ShieldCheck, group: tx('Trust & Tools') },
    { id: 'toolkit', label: dict.dashboard.tradeTools || 'Trade Toolkit', icon: Wrench, group: tx('Trust & Tools') },
    { id: 'settings', label: dict.dashboard.settings || 'Account & Privacy', icon: Settings, group: tx('Trust & Tools') },
  ];

  const publicProfileUrl = profile ? `${siteUrl}/in/${profile.slug}` : '';

  const liveCardPayload: BluCardPayload | null = profile
    ? {
        slug: profile.slug,
        canonical_url: publicProfileUrl,
        card_url: `${siteUrl}/in/${profile.slug}/card`,
        name: profile.name,
        headline: profile.headline,
        primary_trade: profile.primary_category?.name,
        district: profile.district,
        years_experience: profile.years_experience,
        open_to_work: profile.open_to_work,
        available_for_contract: profile.available_for_contract,
        card_theme: cardTheme,
        avatar_url: profile.avatar_url,
        website: profile.website,
        top_skills: profile.skills.slice(0, 5).map((s) => s.name),
        verification: profile.verification,
        contact: {
          phone: profile.contact_preferences?.show_phone ? profile.phone : null,
          whatsapp: profile.contact_preferences?.show_whatsapp
            ? profile.whatsapp_number || profile.phone
            : null,
          whatsapp_url:
            profile.contact_preferences?.show_whatsapp && (profile.whatsapp_number || profile.phone)
              ? (() => {
                  const digits = (profile.whatsapp_number || profile.phone || '').replace(/[^\d]/g, '');
                  const e164 = /^0\d{9}$/.test(digits) ? `94${digits.slice(1)}` : digits;
                  return e164 ? `https://wa.me/${e164}` : null;
                })()
              : null,
          email: profile.contact_preferences?.show_email ? profile.email : null,
        },
      }
    : null;

  const copyLink = async () => {
    if (!publicProfileUrl) return;
    try {
      await navigator.clipboard.writeText(publicProfileUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <DashboardShell
      brandBadge={tx('Professional')}
      title={tx(navItems.find((n) => n.id === tab)?.label) || tx('Dashboard')}
      subtitle={profile
          ? tx('{0} · blu.lk/in/{1}', [profile.published ? tx('Published') : tx('Private Draft'), profile.slug])
          : tx('Complete onboarding to claim your blu.lk/in/ profile')}
      user={user}
      navItems={navItems}
      activeId={tab}
      onSelect={(id) => {
        setTab(id as TabId);
        setBannerMsg('');
        setBannerErr('');
      }}
      onLogout={async () => {
        await logout();
        router.push('/');
      }}
      footerLinks={[
        ...(isAdminUser(user) ? [{ label: tx('Admin Moderation Console'), href: '/admin' }] : []),
        { label: tx('Employer Portal'), href: '/employer/dashboard' },
        { label: tx('Browse Opportunities'), href: '/jobs' },
        { label: tx('Discover Professionals'), href: '/professionals' },
        { label: tx('Blu Trade Toolkit'), href: '/tools' },
        { label: tx('Public Website'), href: '/' },
      ]}
      topAction={
        profile?.published ? (
          <Link
            href={`/in/${profile.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-full bg-blu-charcoal px-4 py-2 text-xs font-semibold text-white transition hover:bg-blu-electric"
          >
            {tx('View Live Profile')}
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <Link
            href="/onboarding"
            className="inline-flex items-center gap-1.5 rounded-full bg-blu-electric px-4 py-2 text-xs font-semibold text-white transition hover:bg-blu-electricHover"
          >
            {profile ? tx('Publish Profile') : tx('Start Onboarding')}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )
      }
    >
      <EmailVerificationBanner />
      {loadingData ? (
        <div className="rounded-2xl border border-blu-border bg-white p-10 text-center text-sm text-blu-inkSecondary">
          {tx('Loading your professional identity...')}
        </div>
      ) : !profile && tab !== 'settings' && tab !== 'toolkit' && !(tab === 'posts' && isAdminUser(user)) ? (
        /* Prompt un-onboarded users cleanly into 3-minute onboarding */
        <div className="rounded-3xl border border-blu-border bg-white p-8 sm:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blu-electric">
            {tx('Get Started')}
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-blu-ink sm:text-3xl">
            {tx('Set up your Blu Professional Profile')}
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-blu-inkSecondary">
            {tx('Choose your trade, district, and headline in under 3 minutes to unlock your public profile, integrated Blu Card, PDF CV export, and portfolio manager. Nothing is published until you explicitly opt in.')}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/onboarding" className="blu-btn-primary">
              {tx('Launch Guided Onboarding')}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/employer/dashboard" className="blu-btn-outline">
              {tx('Open Employer Portal')}
            </Link>
            <Link href="/tools" className="blu-btn-outline">
              {tx('Open Trade Toolkit')}
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {bannerMsg && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
              {bannerMsg}
            </div>
          )}
          {bannerErr && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {bannerErr}
            </div>
          )}

          {/* 1. OVERVIEW (Actionable Completion + Real Status — Zero Fake Analytics Charts) */}
          {tab === 'overview' && profile && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-blu-border bg-white p-5">
                  <p className="text-xs font-semibold text-blu-inkMuted">{tx('Profile Completion')}</p>
                  <p className="mt-1 font-display text-3xl font-bold text-blu-ink tabular-nums">
                    {completion.score}%
                  </p>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-blu-iceSubtle">
                    <div
                      className="h-full rounded-full bg-blu-electric transition-[width] duration-200"
                      style={{ width: `${completion.score}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-blu-border bg-white p-5">
                  <p className="text-xs font-semibold text-blu-inkMuted">{tx('Publication Status')}</p>
                  <p className="mt-1 font-display text-2xl font-bold text-blu-ink">
                    {profile.moderation_status === 'restricted'
                      ? tx('Restricted')
                      : profile.published
                      ? profile.visibility === 'unlisted'
                        ? tx('Unlisted Link')
                        : tx('Public & Live')
                      : tx('Private Draft')}
                  </p>
                  <p className="mt-1 text-xs text-blu-inkSecondary">
                    {profile.published
                      ? tx('{0} total profile views recorded', [profile.profile_views_count ?? 0])
                      : tx('Hidden from public directory until you opt in')}
                  </p>
                </div>

                <div className="rounded-2xl border border-blu-border bg-white p-5">
                  <p className="text-xs font-semibold text-blu-inkMuted">{tx('Verification Status')}</p>
                  <p className="mt-1 font-display text-2xl font-bold text-blu-ink">
                    {profile.verification.identity_verified ? tx('Identity Verified') : tx('Self-Declared')}
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('verification')}
                    className="mt-1 text-xs font-semibold text-blu-electric hover:underline"
                  >
                    {tx('Manage NIC & NVQ verification')}
                  </button>
                </div>
              </div>

              {/* Quick Share Bar */}
              <div className="flex flex-col justify-between gap-4 rounded-2xl bg-blu-charcoal p-6 text-white sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-blu-sky">
                    {tx('Your Canonical Profile URL')}
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold">{publicProfileUrl}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={copyLink}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-blu-ink hover:bg-blu-iceSubtle"
                  >
                    {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedLink ? tx('Copied') : tx('Copy Link')}
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      `${profile.name} · ${profile.headline}\n${publicProfileUrl}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    {tx('Share WhatsApp')}
                  </a>
                  <button
                    type="button"
                    onClick={() => setTab('card')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    {tx('Open Blu Card')}
                  </button>
                </div>
              </div>

              {/* Actionable Completion Checklist */}
              <div className="rounded-2xl border border-blu-border bg-white p-6">
                <h2 className="font-display text-base font-bold text-blu-ink">
                  {tx('Actionable Profile Checklist')}
                </h2>
                <div className="mt-4 divide-y divide-blu-iceSubtle">
                  {completion.checklist.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full ${
                            item.done
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-blu-iceSubtle text-blu-inkMuted'
                          }`}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </span>
                        <span className={item.done ? 'text-blu-inkMuted line-through' : 'font-medium text-blu-ink'}>
                          {tx(item.label)}
                        </span>
                      </div>
                      {!item.done && (
                        <button
                          type="button"
                          onClick={() => {
                            if (item.key === 'skills' || item.key === 'experience') setTab('skills');
                            else if (item.key === 'credentials') setTab('qualifications');
                            else if (item.key === 'portfolio') setTab('portfolio');
                            else setTab('profile');
                          }}
                          className="text-xs font-semibold text-blu-electric hover:underline"
                        >
                          {tx('Complete')}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. MY PROFILE */}
          {tab === 'profile' && profile && (
            <form
              onSubmit={handleSaveProfile}
              className="rounded-2xl border border-blu-border bg-white p-6 space-y-6"
            >
              {/* Avatar & Cover Upload */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-4 rounded-xl bg-blu-warm p-4">
                  {profile.avatar_url ? (
                    <img
                      src={resolveMediaUrl(profile.avatar_url) || ''}
                      alt={profile.name}
                      className="h-16 w-16 rounded-full object-cover ring-2 ring-white"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blu-charcoal font-display text-lg font-bold text-white">
                      {profile.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-bold text-blu-ink">{tx('Profile Photograph')}</p>
                    <label className="mt-1.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-blu-ink ring-1 ring-blu-borderStrong hover:ring-blu-electric">
                      <Upload className="h-3.5 w-3.5" />
                      {uploadingMedia === 'avatar' ? tx('Uploading...') : tx('Upload Avatar')}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          handleProfilePhoto('avatar', e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 rounded-xl bg-blu-warm p-4">
                  <div>
                    <p className="text-xs font-bold text-blu-ink">{tx('Cover Banner')}</p>
                    <p className="text-[11px] text-blu-inkMuted">
                      {profile.cover_url ? tx('Custom cover active') : tx('Using default graphite banner')}
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-blu-ink ring-1 ring-blu-borderStrong hover:ring-blu-electric">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingMedia === 'cover' ? tx('Uploading...') : tx('Upload Cover')}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        handleProfilePhoto('cover', e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Display Name *')}</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="blu-input mt-1"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">
                    {tx('Public URL Slug (blu.lk/in/...)')}
                  </span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
                    className="blu-input mt-1 font-mono text-xs"
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Professional Headline')}</span>
                  <input
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    className="blu-input mt-1"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Primary Profession')}</span>
                  <select
                    value={primaryCategoryId}
                    onChange={(e) => setPrimaryCategoryId(e.target.value ? Number(e.target.value) : '')}
                    className="blu-input mt-1 text-xs"
                  >
                    <option value="">{tx('Select profession...')}</option>
                    {taxonomies.categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">
                    {tx('Specializations (comma separated)')}
                  </span>
                  <input
                    type="text"
                    value={specInput}
                    onChange={(e) => setSpecInput(e.target.value)}
                    placeholder={tx('3-Phase Panels, Hybrid Solar, Earthing')}
                    className="blu-input mt-1 text-xs"
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Professional Biography')}</span>
                  <textarea
                    rows={4}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="blu-input mt-1 text-xs"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('District')}</span>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="blu-input mt-1 text-xs"
                  >
                    {taxonomies.districts.map((d) => (
                      <option key={d} value={d}>
                        {tx(d)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Town / Sub-area')}</span>
                  <input
                    type="text"
                    value={subLocation}
                    onChange={(e) => setSubLocation(e.target.value)}
                    placeholder={tx('e.g. Nawala, Kadawatha, Peradeniya')}
                    className="blu-input mt-1 text-xs"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Years of Experience')}</span>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={yearsExp}
                    onChange={(e) => setYearsExp(Math.max(0, Number(e.target.value) || 0))}
                    className="blu-input mt-1 text-xs"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Employment Status')}</span>
                  <select
                    value={employmentStatus}
                    onChange={(e) => setEmploymentStatus(e.target.value)}
                    className="blu-input mt-1 text-xs"
                  >
                    <option value="self_employed">{tx('Self-Employed / Independent')}</option>
                    <option value="employed">{tx('Employed')}</option>
                    <option value="contractor">{tx('Contractor / Crew Lead')}</option>
                    <option value="seeking">{tx('Actively Seeking Work')}</option>
                    <option value="apprentice">{tx('Apprentice')}</option>
                    <option value="student">{tx('Vocational Student / Graduate')}</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Languages')}</span>
                  <input
                    type="text"
                    value={languagesInput}
                    onChange={(e) => setLanguagesInput(e.target.value)}
                    className="blu-input mt-1 text-xs"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('WhatsApp Number')}</span>
                  <input
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="blu-input mt-1 text-xs"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Direct Phone')}</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="blu-input mt-1 text-xs"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Public Email')}</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="blu-input mt-1 text-xs"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Website / Portfolio URL')}</span>
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://..."
                    className="blu-input mt-1 text-xs"
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-5 border-t border-blu-border pt-4 text-xs font-semibold text-blu-ink">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={openToWork}
                    onChange={(e) => setOpenToWork(e.target.checked)}
                    className="h-4 w-4 rounded accent-blu-electric"
                  />
                  {tx('Open to full-time work')}
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={availableForContract}
                    onChange={(e) => setAvailableForContract(e.target.checked)}
                    className="h-4 w-4 rounded accent-blu-electric"
                  />
                  {tx('Available for contracts')}
                </label>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="rounded-full bg-blu-electric px-6 py-2.5 text-xs font-semibold text-white hover:bg-blu-electricHover disabled:opacity-60"
              >
                {savingProfile ? tx('Saving...') : tx('Save Profile Changes')}
              </button>
            </form>
          )}

          {/* 3. SKILLS & EXPERIENCE */}
          {tab === 'skills' && profile && (
            <ProDashboardCredentialsTab
              mode="skills_experience"
              profile={profile}
              taxonomies={taxonomies}
              onProfileUpdated={loadWorkspace}
            />
          )}

          {/* 4. QUALIFICATIONS & EDUCATION */}
          {tab === 'qualifications' && profile && (
            <ProDashboardCredentialsTab
              mode="qualifications"
              profile={profile}
              taxonomies={taxonomies}
              onProfileUpdated={loadWorkspace}
            />
          )}

          {/* 5. PORTFOLIO */}
          {tab === 'portfolio' && profile && (
            <ProDashboardPortfolioTab
              profile={profile}
              taxonomies={taxonomies}
              prefill={portfolioPrefill}
              onProfileUpdated={async () => {
                setPortfolioPrefill(null);
                await loadWorkspace();
              }}
            />
          )}

          {tab === 'posts' && (profile || isAdminUser(user)) && <ProDashboardPostsTab profile={profile} />}

          {/* 6. INTEGRATED BLU CARD */}
          {tab === 'card' && liveCardPayload && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blu-border bg-white p-5">
                <div>
                  <h2 className="font-display text-base font-bold text-blu-ink">
                    {tx('Integrated Digital Blu Card')}
                  </h2>
                  <p className="text-xs text-blu-inkMuted">
                    {tx('Synced directly from your Blu Profile and contact privacy settings.')}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  {(['graphite', 'alabaster', 'cobalt'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handleThemeChange(t)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                        cardTheme === t
                          ? 'bg-blu-charcoal text-white'
                          : 'bg-blu-iceSubtle text-blu-inkSecondary hover:text-blu-ink'
                      }`}
                    >
                      {tx(t)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="max-w-xl">
                <BluCardView card={liveCardPayload} />
              </div>
            </div>
          )}

          {/* 7. CV EXPORT */}
          {tab === 'cv' && profile && (
            <div className="rounded-2xl border border-blu-border bg-white p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-blu-ink">
                    {tx('Professional CV & Portfolio PDF Export')}
                  </h2>
                  <p className="mt-1 text-xs text-blu-inkSecondary">
                    {tx('Generated directly from your live Blu Profile with QR code verification link, clear Verified vs Self-Declared credential badges, permitted contacts, and full English, Sinhala, and Tamil script support.')}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={exportingCv}
                  onClick={async () => {
                    setExportingCv(true);
                    try {
                      await downloadProfessionalCvPdf(profile);
                    } finally {
                      setExportingCv(false);
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-blu-electric px-5 py-2.5 text-xs font-semibold text-white hover:bg-blu-electricHover disabled:opacity-60"
                >
                  <Download className="h-4 w-4" />
                  {exportingCv ? tx('Building A4 PDF...') : tx('Download PDF CV')}
                </button>
              </div>

              <div className="rounded-2xl border border-blu-border bg-blu-warm p-5 text-xs space-y-2.5">
                <p className="font-bold text-blu-ink">{tx('Included in your generated PDF:')}</p>
                <ul className="grid gap-1.5 text-blu-inkSecondary sm:grid-cols-2">
                  <li>{tx('· Name, Headline, Trade & District ({0})', [profile.district || tx('Not set')])}</li>
                  <li>{tx('· {0} selected trade skill(s)', [profile.skills.length])}</li>
                  <li>{tx('· {0} work experience entry(ies)', [profile.experiences.length])}</li>
                  <li>{tx('· {0} qualification(s) & {1} education item(s)', [profile.qualifications.length, profile.educations.length])}</li>
                  <li>{tx('· {0} portfolio project highlight(s)', [profile.projects.length])}</li>
                  <li>{tx('· QR code linking to blu.lk/in/{0}', [profile.slug])}</li>
                </ul>
              </div>
            </div>
          )}

          {/* 7B. NETWORK, RECOMMENDATIONS, CAREERS & NOTIFICATIONS (MILESTONE 3) */}
          {(tab === 'network' ||
            tab === 'recommendations' ||
            tab === 'careers' ||
            tab === 'notifications') && (
            <ProDashboardNetworkCareersTab
              mode={tab}
              profile={profile}
              onProfileUpdated={loadWorkspace}
              onUnreadCountChange={setUnreadNotifs}
            />
          )}

          {/* 8. VERIFICATION */}
          {tab === 'verification' && profile && (
            <ProDashboardVerificationTab
              profile={profile}
              onProfileUpdated={loadWorkspace}
              onOpenQualifications={() => setTab('qualifications')}
            />
          )}

          {/* 9. TRADE TOOLKIT */}
          {tab === 'toolkit' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-blu-border bg-white p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-base font-bold text-blu-ink">
                      {tx('Blu Trade Toolkit')}
                    </h2>
                    <p className="text-xs text-blu-inkMuted">
                      {tx('Browser-native utilities for field quotations, warranties, and calculations.')}
                    </p>
                  </div>
                  <Link href="/tools" className="text-xs font-semibold text-blu-electric hover:underline">
                    {tx('Open all trade tools')}
                  </Link>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {TOOLKIT_LINKS.map((t) => (
                    <Link
                      key={t.href}
                      href={t.href}
                      className="rounded-xl border border-blu-border p-4 transition hover:border-blu-ink hover:bg-blu-warm"
                    >
                      <p className="font-display text-sm font-bold text-blu-ink">{tx(t.name)}</p>
                      <p className="mt-1 text-xs text-blu-inkSecondary">{tx(t.desc)}</p>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-blu-border bg-white p-6">
                <h3 className="font-display text-sm font-bold text-blu-ink">
                  {tx('Cloud-Saved Tool Documents ({0})', [savedTools.length])}
                </h3>
                {savedTools.length === 0 ? (
                  <p className="mt-2 text-xs text-blu-inkMuted">
                    {tx('No cloud saves yet. Save any invoice, warranty certificate, sheet, or document to sync it here.')}
                  </p>
                ) : (
                  <div className="mt-3 divide-y divide-blu-iceSubtle text-xs">
                    {savedTools.map((item) => {
                      const VALID_TOOL_ROUTES = new Set([
                        'business',
                        'warranty',
                        'sheets',
                        'docs',
                        'studio',
                        'crew',
                        'hvac',
                        'plumbing',
                        'wire-sizing',
                        'solar',
                        'handover',
                        'electricity',
                        'estimate',
                        'sign',
                        'qr',
                        'card',
                        'portfolio',
                        'pdf',
                        'image',
                      ]);
                      const toolHref = VALID_TOOL_ROUTES.has(item.kind) ? `/tools/${item.kind}` : '/tools';
                      return (
                        <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                          <div className="min-w-0">
                            <span className="font-semibold text-blu-ink">{item.title}</span>
                            <span className="ml-2 rounded-full bg-blu-iceSubtle px-2.5 py-0.5 uppercase text-blu-inkSecondary">
                              {item.kind}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Link
                              href={toolHref}
                              className="inline-flex items-center gap-1 font-semibold text-blu-electric hover:underline"
                            >
                              {tx('Open')}
                              <ExternalLink className="h-3 w-3" />
                            </Link>
                            <button
                              type="button"
                              aria-label={tx('Delete saved document {0}', [item.title])}
                              onClick={async () => {
                                try {
                                  await apiFetch(`/api/tools-workspace/items/${item.id}`, { method: 'DELETE' });
                                  setSavedTools((prev) => prev.filter((x) => x.id !== item.id));
                                  setBannerMsg(tx('Removed saved document "{0}".', [item.title]));
                                } catch (err) {
                                  setBannerErr(
                                    err instanceof Error ? err.message : tx('Unable to delete saved item.')
                                  );
                                }
                              }}
                              className="inline-flex items-center gap-1 text-rose-600 hover:underline"
                            >
                              <Trash2 className="h-3 w-3" />
                              {tx('Delete')}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 10. ACCOUNT & PRIVACY SETTINGS */}
          {tab === 'settings' && (
            <ProDashboardSettingsTab profile={profile} onProfileUpdated={loadWorkspace} />
          )}
        </div>
      )}
    </DashboardShell>
  );
}
