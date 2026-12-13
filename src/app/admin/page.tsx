'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CreditCard,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  LayoutDashboard,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { apiFetch, formatLkr } from '@/lib/api';
import { isAdminUser, useAuth } from '@/lib/auth';
import type { BluBooking, BluCategory, BluService } from '@/types/blu';
import {
  DashboardShell,
  type DashboardNavItem,
} from '@/components/dashboard/DashboardShell';

type AdminTab = 'overview' | 'bookings' | 'verification' | 'services' | 'users' | 'payments';

interface AdminOverview {
  total_booking?: number;
  total_service?: number;
  total_active_service?: number;
  total_worker?: number;
  total_active_worker?: number;
  my_earning?: number;
  total_revenue?: number;
  booking_status_counts?: Record<string, number>;
  operations?: {
    pending_booking?: number;
    pending_approval_booking?: number;
    completed_booking?: number;
    cancelled_booking?: number;
    pending_cash_payment?: number;
    pending_cash_amount?: number;
  };
}

interface VerificationDoc {
  id: number;
  user_id: number;
  verification_type?: string;
  user_type?: string;
  status: string;
  created_at?: string;
  user?: {
    id: number;
    first_name?: string;
    last_name?: string;
    email?: string;
    user_type?: string;
  };
}

interface DirectoryUser {
  id: number;
  display_name?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  contact_number?: string;
  user_type?: string;
  status?: number;
  is_verify_worker?: number | boolean;
}

interface AdminPayment {
  id: number;
  booking_id?: number;
  customer_name?: string;
  payment_method?: string;
  payment_status?: string;
  total_amount?: number;
  datetime?: string;
}

const LARAVEL_ADMIN_URL = `${(process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000').replace(
  /\/$/,
  ''
)}/admin`;

export default function AdminPortalPage() {
  const router = useRouter();
  const { user, token, loading, login, logout } = useAuth();
  const isAdmin = isAdminUser(user);

  // Admin sign-in state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');

  // Dashboard state
  const [tab, setTab] = useState<AdminTab>('overview');
  const [busy, setBusy] = useState(false);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [bookings, setBookings] = useState<BluBooking[]>([]);
  const [docs, setDocs] = useState<VerificationDoc[]>([]);
  const [services, setServices] = useState<BluService[]>([]);
  const [categories, setCategories] = useState<BluCategory[]>([]);
  const [workers, setWorkers] = useState<DirectoryUser[]>([]);
  const [customers, setCustomers] = useState<DirectoryUser[]>([]);
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [actionNote, setActionNote] = useState('');

  async function loadAdminData(activeToken: string) {
    setBusy(true);
    try {
      const results = await Promise.allSettled([
        apiFetch<AdminOverview>('/api/admin-dashboard', { token: activeToken }),
        apiFetch<{ data?: BluBooking[] }>('/api/booking-list?per_page=30', { token: activeToken }),
        apiFetch<{ data?: { data?: VerificationDoc[] } | VerificationDoc[] }>(
          '/api/admin/verification/documents?per_page=30',
          { token: activeToken }
        ),
        apiFetch<{ data?: BluService[] }>('/api/get-service-list?per_page=40', { token: activeToken }),
        apiFetch<{ data?: BluCategory[] }>('/api/get-category-list?per_page=30', { token: activeToken }),
        apiFetch<{ data?: DirectoryUser[] }>('/api/get-user-list?user_type=worker&per_page=30', {
          token: activeToken,
        }),
        apiFetch<{ data?: DirectoryUser[] }>('/api/get-user-list?user_type=user&per_page=30', {
          token: activeToken,
        }),
        apiFetch<{ data?: AdminPayment[] }>('/api/get-payment-list?per_page=30', { token: activeToken }),
      ]);

      if (results[0].status === 'fulfilled') setOverview(results[0].value);
      if (results[1].status === 'fulfilled') setBookings(results[1].value.data || []);
      if (results[2].status === 'fulfilled') {
        const raw = results[2].value.data;
        setDocs(Array.isArray(raw) ? raw : raw?.data || []);
      }
      if (results[3].status === 'fulfilled') setServices(results[3].value.data || []);
      if (results[4].status === 'fulfilled') setCategories(results[4].value.data || []);
      if (results[5].status === 'fulfilled') setWorkers(results[5].value.data || []);
      if (results[6].status === 'fulfilled') setCustomers(results[6].value.data || []);
      if (results[7].status === 'fulfilled') setPayments(results[7].value.data || []);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (token && isAdmin) {
      loadAdminData(token);
    }
  }, [token, isAdmin]);

  async function handleAdminSignIn(e: React.FormEvent) {
    e.preventDefault();
    setSigningIn(true);
    setAuthError('');
    try {
      const signedIn = await login(email, password);
      if (!isAdminUser(signedIn)) {
        setAuthError(
          'This account does not have Administrator privileges. Use the Customer/Worker sign-in instead.'
        );
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid administrator credentials.');
    } finally {
      setSigningIn(false);
    }
  }

  async function reviewDocument(docId: number, decision: 'verify' | 'reject') {
    if (!token) return;
    setActionNote('');
    try {
      await apiFetch(`/api/verification/documents/${docId}/${decision}`, {
        method: 'POST',
        token,
        body: JSON.stringify(
          decision === 'reject' ? { rejection_reason: 'Document unclear or incomplete.' } : {}
        ),
      });
      setDocs((prev) =>
        prev.map((d) =>
          d.id === docId ? { ...d, status: decision === 'verify' ? 'verified' : 'rejected' } : d
        )
      );
      setActionNote(
        `Document #${docId} marked as ${decision === 'verify' ? 'verified' : 'rejected'}.`
      );
    } catch (err) {
      setActionNote(err instanceof Error ? err.message : 'Unable to update document status.');
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111318]">
        <Loader2 className="h-6 w-6 animate-spin text-[#0055FF]" />
      </div>
    );
  }

  // Standalone Architectural Admin Sign-In Gate
  if (!user || !isAdmin) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-[#111318] px-6 py-10 text-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <img
              src="/images/blu-logo.png"
              alt="Blu"
              className="h-10 w-10 rounded-full object-contain ring-1 ring-white/20"
            />
            <div>
              <div className="font-display text-xl font-bold leading-none">Blu</div>
              <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#93B5FF]">
                Admin Portal
              </div>
            </div>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#252830] bg-[#181B22] px-3.5 py-2 text-xs font-semibold text-[#D1D5DB] transition hover:border-white/30 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Blu
          </Link>
        </div>

        <div className="mx-auto my-12 w-full max-w-[440px]">
          <div className="rounded-2xl border border-[#252830] bg-[#171A21] p-8 sm:p-10">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0055FF]/15 text-[#93B5FF]">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="mt-5 font-display text-2xl font-semibold tracking-[-0.03em] text-white">
              Blu Admin Sign In
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">
              Sign in with your Blu administrator credentials to access live bookings, KYC
              verification, payments, and operations.
            </p>

            {user && !isAdmin && (
              <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
                Currently signed in as <span className="font-semibold">{user.email}</span> (
                {user.user_type}). Sign out or enter an administrator account below.
                <div className="mt-3 flex gap-2">
                  <Link
                    href="/account"
                    className="rounded-lg bg-white/10 px-3 py-1.5 font-semibold text-white hover:bg-white/20"
                  >
                    Open Customer Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => logout()}
                    className="rounded-lg border border-white/20 px-3 py-1.5 font-semibold text-white hover:bg-white/10"
                  >
                    Sign out
                  </button>
                </div>
              </div>
            )}

            {authError && (
              <div className="mt-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-200">
                {authError}
              </div>
            )}

            <form onSubmit={handleAdminSignIn} className="mt-6 space-y-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
                  Administrator Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@blu.lk"
                  className="mt-2 w-full rounded-xl border border-[#252830] bg-[#111318] px-4 py-3 text-sm text-white placeholder:text-[#6B7280] focus:border-[#0055FF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
                  Password
                </label>
                <div className="relative mt-2">
                  <input
                    type={showPw ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter administrator password"
                    className="w-full rounded-xl border border-[#252830] bg-[#111318] px-4 py-3 pr-11 text-sm text-white placeholder:text-[#6B7280] focus:border-[#0055FF] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-white"
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={signingIn}
                className="blu-btn-primary mt-2 w-full !py-3.5"
              >
                {signingIn ? 'Verifying...' : 'Sign in to Admin Command'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 border-t border-[#252830] pt-5 text-center">
              <a
                href={LARAVEL_ADMIN_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#93B5FF] hover:text-white"
              >
                Open Classic Laravel Admin Backend <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-6xl text-center text-xs text-[#6B7280]">
          Blu Innovations (Private) Limited · Restricted Administrative Access
        </div>
      </div>
    );
  }

  const pendingDocsCount = docs.filter((d) => d.status === 'pending').length;

  const navItems: DashboardNavItem[] = [
    { id: 'overview', label: 'Command Overview', icon: LayoutDashboard, group: 'Operations' },
    {
      id: 'bookings',
      label: 'All Bookings',
      icon: Calendar,
      count: overview?.total_booking ?? bookings.length,
      group: 'Operations',
    },
    {
      id: 'verification',
      label: 'KYC Verification',
      icon: ShieldCheck,
      count: pendingDocsCount,
      group: 'Operations',
    },
    {
      id: 'payments',
      label: 'Payments & Ledger',
      icon: CreditCard,
      count: payments.length,
      group: 'Operations',
    },
    {
      id: 'services',
      label: 'Catalogue & Categories',
      icon: Wrench,
      count: overview?.total_service ?? services.length,
      group: 'Directory',
    },
    {
      id: 'users',
      label: 'Workers & Customers',
      icon: Users,
      count: workers.length + customers.length,
      group: 'Directory',
    },
  ];

  const tabTitles: Record<AdminTab, { title: string; subtitle: string }> = {
    overview: {
      title: 'Blu Admin Command',
      subtitle: 'Live platform metrics, operations queues, and marketplace health across Sri Lanka.',
    },
    bookings: {
      title: 'Bookings Operations',
      subtitle: 'Real-time booking queue, status distribution, and settlement monitoring.',
    },
    verification: {
      title: 'KYC & Document Review',
      subtitle: 'Approve or reject Sri Lankan NIC, selfie, and trade verification submissions.',
    },
    services: {
      title: 'Service Catalogue',
      subtitle: 'Published services and marketplace categories.',
    },
    users: {
      title: 'Workers & Customers',
      subtitle: 'Registered professionals and household accounts.',
    },
    payments: {
      title: 'Payments & Commission Ledger',
      subtitle: 'Live PayHere and manual settlement records in LKR.',
    },
  };

  return (
    <DashboardShell
      workspaceLabel="Admin Command"
      title={tabTitles[tab].title}
      subtitle={tabTitles[tab].subtitle}
      user={user}
      navItems={navItems}
      activeId={tab}
      onSelect={(id) => setTab(id as AdminTab)}
      onLogout={async () => {
        await logout();
        router.push('/admin');
      }}
      footerLinks={[
        { label: 'Full Laravel Admin Panel', href: LARAVEL_ADMIN_URL, external: true },
        { label: 'Public Blu Website', href: '/' },
        { label: 'Digital Tools Suite', href: '/tools' },
      ]}
      topAction={
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => token && loadAdminData(token)}
            disabled={busy}
            className="blu-btn-outline !px-3.5 !py-2 !text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <a
            href={LARAVEL_ADMIN_URL}
            target="_blank"
            rel="noreferrer"
            className="blu-btn-dark !px-3.5 !py-2 !text-xs"
          >
            Laravel CRUD <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      }
    >
      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: 'Total Bookings',
                val: overview?.total_booking ?? bookings.length,
                meta: `${overview?.operations?.pending_booking ?? 0} pending · ${
                  overview?.operations?.completed_booking ?? 0
                } completed`,
              },
              {
                label: 'Total Revenue',
                val: formatLkr(overview?.total_revenue ?? 0),
                meta: `Platform earning: ${formatLkr(overview?.my_earning ?? 0)}`,
              },
              {
                label: 'Active Workers',
                val: overview?.total_active_worker ?? workers.length,
                meta: `${overview?.total_worker ?? workers.length} registered pros`,
              },
              {
                label: 'Active Services',
                val: overview?.total_active_service ?? services.length,
                meta: `${categories.length} categories · ${pendingDocsCount} KYC pending`,
              },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B7280]">
                  {kpi.label}
                </div>
                <div className="mt-3 font-display text-3xl font-semibold text-[#111318] tabular-nums">
                  {busy && !overview ? '...' : kpi.val}
                </div>
                <div className="mt-1.5 text-xs text-[#6B7280]">{kpi.meta}</div>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Operations Breakdown */}
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 lg:col-span-5">
              <h2 className="font-display text-base font-semibold text-[#111318]">
                Operations Queue
              </h2>
              <div className="mt-4 divide-y divide-[#E5E7EB] text-sm">
                {[
                  ['Pending Bookings', overview?.operations?.pending_booking ?? 0],
                  ['Pending Approval', overview?.operations?.pending_approval_booking ?? 0],
                  ['Completed Visits', overview?.operations?.completed_booking ?? 0],
                  ['Cancelled Bookings', overview?.operations?.cancelled_booking ?? 0],
                  ['Pending Cash Reviews', overview?.operations?.pending_cash_payment ?? 0],
                  ['Pending KYC Documents', pendingDocsCount],
                ].map(([label, val]) => (
                  <div key={String(label)} className="flex items-center justify-between py-3">
                    <span className="text-[#525866]">{label}</span>
                    <span className="font-semibold text-[#111318] tabular-nums">{val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Latest Bookings */}
            <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white lg:col-span-7">
              <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4">
                <h2 className="font-display text-base font-semibold text-[#111318]">
                  Recent Bookings
                </h2>
                <button
                  type="button"
                  onClick={() => setTab('bookings')}
                  className="text-xs font-semibold text-[#0055FF] hover:underline"
                >
                  Open queue
                </button>
              </div>
              <div className="divide-y divide-[#E5E7EB]">
                {bookings.slice(0, 6).map((b) => (
                  <div key={b.id} className="flex items-center justify-between px-6 py-3.5 text-sm">
                    <div className="min-w-0">
                      <div className="font-semibold text-[#111318] truncate">
                        #{b.id} · {b.service_name || `Service #${b.service_id}`}
                      </div>
                      <div className="text-xs text-[#6B7280]">
                        {b.customer_name || 'Customer'} · {b.date}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-semibold text-[#111318] tabular-nums">
                        {formatLkr(b.total_amount ?? b.price)}
                      </div>
                      <div className="text-[11px] capitalize text-[#6B7280]">
                        {(b.status_label || b.status).replace(/_/g, ' ')}
                      </div>
                    </div>
                  </div>
                ))}
                {bookings.length === 0 && (
                  <div className="p-10 text-center text-sm text-[#6B7280]">No bookings loaded.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BOOKINGS */}
      {tab === 'bookings' && (
        <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5E7EB] bg-[#F7F6F2] text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                <tr>
                  <th className="px-6 py-3">ID</th>
                  <th className="px-6 py-3">Service</th>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-[#F7F6F2]/60">
                    <td className="px-6 py-3.5 font-mono text-xs">#{b.id}</td>
                    <td className="px-6 py-3.5 font-semibold text-[#111318]">
                      {b.service_name || `Service #${b.service_id}`}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-[#525866]">
                      {b.customer_name || `#${b.customer_id}`}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-[#525866]">{b.date}</td>
                    <td className="px-6 py-3.5">
                      <span className="rounded-md bg-[#F7F6F2] px-2 py-0.5 text-[11px] font-semibold capitalize">
                        {(b.status_label || b.status).replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right font-semibold tabular-nums">
                      {formatLkr(b.total_amount ?? b.price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* KYC VERIFICATION */}
      {tab === 'verification' && (
        <div className="space-y-4">
          {actionNote && (
            <div className="rounded-xl border border-[#0055FF]/25 bg-[#0055FF]/5 px-4 py-3 text-xs font-semibold text-[#111318]">
              {actionNote}
            </div>
          )}
          <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white">
            <div className="border-b border-[#E5E7EB] px-6 py-4">
              <h2 className="font-display text-base font-semibold text-[#111318]">
                Submitted Verification Documents ({docs.length})
              </h2>
            </div>
            {docs.length === 0 ? (
              <div className="p-12 text-center text-sm text-[#6B7280]">
                No verification documents in the queue.
              </div>
            ) : (
              <div className="divide-y divide-[#E5E7EB]">
                {docs.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex flex-col justify-between gap-4 px-6 py-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#6B7280]">
                        <span className="font-mono">Doc #{doc.id}</span>
                        <span>·</span>
                        <span className="uppercase font-semibold text-[#111318]">
                          {(doc.verification_type || 'KYC').replace(/_/g, ' ')}
                        </span>
                        <span>·</span>
                        <span className="capitalize">{doc.status}</span>
                      </div>
                      <div className="mt-1 text-sm font-semibold text-[#111318]">
                        {doc.user
                          ? `${doc.user.first_name || ''} ${doc.user.last_name || ''} (${
                              doc.user.email || ''
                            })`.trim()
                          : `User #${doc.user_id}`}
                      </div>
                    </div>

                    {doc.status === 'pending' && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => reviewDocument(doc.id, 'verify')}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <Check className="h-3.5 w-3.5" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => reviewDocument(doc.id, 'reject')}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <X className="h-3.5 w-3.5" /> Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SERVICES & CATEGORIES */}
      {tab === 'services' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
            <h2 className="font-display text-base font-semibold text-[#111318]">
              Categories ({categories.length})
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {categories.map((c) => (
                <span
                  key={c.id}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#F7F6F2] px-3 py-1.5 text-xs font-semibold text-[#111318]"
                >
                  <FolderKanban className="h-3.5 w-3.5 text-[#0055FF]" />
                  {c.name}
                </span>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white">
            <div className="border-b border-[#E5E7EB] px-6 py-4">
              <h2 className="font-display text-base font-semibold text-[#111318]">
                Published Services ({services.length})
              </h2>
            </div>
            <div className="divide-y divide-[#E5E7EB]">
              {services.map((s) => (
                <div key={s.id} className="flex items-center justify-between px-6 py-3.5 text-sm">
                  <div>
                    <div className="font-semibold text-[#111318]">{s.name}</div>
                    <div className="text-xs text-[#6B7280]">
                      {s.category_name || 'Category'} · {s.worker_name || `Worker #${s.worker_id}`}
                    </div>
                  </div>
                  <div className="font-semibold text-[#111318] tabular-nums">
                    {s.price_format || formatLkr(s.price)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* USERS & WORKERS */}
      {tab === 'users' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white">
            <div className="border-b border-[#E5E7EB] px-6 py-4">
              <h2 className="font-display text-base font-semibold text-[#111318]">
                Workers ({workers.length})
              </h2>
            </div>
            <div className="divide-y divide-[#E5E7EB]">
              {workers.map((w) => (
                <div key={w.id} className="flex items-center justify-between px-6 py-3.5 text-sm">
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-[#111318]">
                      {w.display_name || `${w.first_name || ''} ${w.last_name || ''}`.trim() || w.email}
                    </div>
                    <div className="truncate text-xs text-[#6B7280]">{w.email}</div>
                  </div>
                  <span className="rounded-md bg-[#F7F6F2] px-2 py-0.5 text-[11px] font-semibold text-[#111318]">
                    {w.is_verify_worker ? 'Verified' : 'Standard'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white">
            <div className="border-b border-[#E5E7EB] px-6 py-4">
              <h2 className="font-display text-base font-semibold text-[#111318]">
                Customers ({customers.length})
              </h2>
            </div>
            <div className="divide-y divide-[#E5E7EB]">
              {customers.map((c) => (
                <div key={c.id} className="flex items-center justify-between px-6 py-3.5 text-sm">
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-[#111318]">
                      {c.display_name || `${c.first_name || ''} ${c.last_name || ''}`.trim() || c.email}
                    </div>
                    <div className="truncate text-xs text-[#6B7280]">{c.email}</div>
                  </div>
                  <span className="text-xs text-[#6B7280]">{c.contact_number || 'Active'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PAYMENTS */}
      {tab === 'payments' && (
        <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5E7EB] bg-[#F7F6F2] text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                <tr>
                  <th className="px-6 py-3">ID</th>
                  <th className="px-6 py-3">Booking</th>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Method</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-6 py-3.5 font-mono text-xs">#{p.id}</td>
                    <td className="px-6 py-3.5 text-xs">#{p.booking_id}</td>
                    <td className="px-6 py-3.5 text-xs text-[#525866]">{p.customer_name || 'Customer'}</td>
                    <td className="px-6 py-3.5 text-xs capitalize">
                      {(p.payment_method || 'Standard').replace(/_/g, ' ')}
                    </td>
                    <td className="px-6 py-3.5 text-xs capitalize">{p.payment_status || 'paid'}</td>
                    <td className="px-6 py-3.5 text-right font-semibold tabular-nums">
                      {formatLkr(p.total_amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
