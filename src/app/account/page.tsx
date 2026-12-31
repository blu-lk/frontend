'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { BluLogo } from '@/components/brand/BluLogo';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Briefcase,
  Calculator,
  Calendar,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  FileText,
  FolderKanban,
  Heart,
  HelpCircle,
  IdCard,
  KeyRound,
  LayoutDashboard,
  LifeBuoy,
  Loader2,
  Plus,
  Receipt,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Wallet,
  Wrench,
} from 'lucide-react';
import { apiFetch, formatLkr } from '@/lib/api';
import {
  getPreferredPortalMode,
  isAdminUser,
  isWorkerUser,
  setPreferredPortalMode,
  useAuth,
} from '@/lib/auth';
import { getServicePhoto } from '@/lib/media';
import type { BluBooking, BluService, ToolWorkspaceItem } from '@/types/blu';
import {
  DashboardShell,
  type DashboardNavItem,
} from '@/components/dashboard/DashboardShell';

type Tab =
  | 'overview'
  | 'bookings'
  | 'favourites'
  | 'payments'
  | 'tools'
  | 'verification'
  | 'notifications'
  | 'support'
  | 'worker_services'
  | 'worker_earnings'
  | 'profile'
  | 'security';

interface PaymentRecord {
  id: number;
  booking_id?: number;
  payment_method?: string;
  payment_status?: string;
  total_amount?: number;
  amount?: number;
  datetime?: string;
  created_at?: string;
  service_name?: string;
}

interface NotificationRecord {
  id: string | number;
  data?: {
    subject?: string;
    message?: string;
    type?: string;
    id?: number;
  };
  read_at?: string | null;
  created_at?: string;
}

interface HelpDeskRecord {
  id: number;
  subject: string;
  description?: string;
  status?: string | number;
  created_at?: string;
}

interface VerificationStatusPayload {
  status?: string;
  tier?: number;
  trust_score?: number;
  is_verified?: boolean;
  is_customer_id_verified?: boolean;
  is_customer_selfie_verified?: boolean;
  is_worker_tier1_id_verified?: boolean;
  is_worker_tier1_selfie_verified?: boolean;
  documents_count?: number;
  [key: string]: unknown;
}

interface WorkerBalancePayload {
  available_balance?: number;
  total_earnings?: number;
  pending_payout?: number;
  paid_out?: number;
  [key: string]: unknown;
}

const STATUS_DOT: Record<string, string> = {
  pending: 'bg-amber-500',
  accept: 'bg-sky-500',
  on_going: 'bg-blu-electric',
  in_progress: 'bg-blu-electric',
  pending_approval: 'bg-violet-500',
  completed: 'bg-emerald-500',
  cancelled: 'bg-rose-500',
};

const QUICK_TOOLS = [
  { href: '/tools/card', name: 'Blu Business Card', desc: 'Digital card & vCard QR', icon: IdCard },
  { href: '/tools/portfolio', name: 'Pro Portfolio', desc: 'Print-ready PDF profile', icon: Briefcase },
  { href: '/tools/business', name: 'Invoices & Quotes', desc: 'LKR invoice generator', icon: Receipt },
  { href: '/tools/estimate', name: '16 Home Estimators', desc: 'Paint, tile & AC sizing', icon: Calculator },
  { href: '/tools/pdf', name: 'PDF Studio', desc: 'Merge, split & watermark', icon: FileText },
  { href: '/tools/sheets', name: 'Formula Sheets', desc: 'Multi-sheet budgets', icon: FolderKanban },
];

export default function AccountWorkspacePage() {
  const router = useRouter();
  const { user, token, loading, logout, refreshUser } = useAuth();
  const [tab, setTab] = useState<Tab>('overview');

  const [bookings, setBookings] = useState<BluBooking[]>([]);
  const [favourites, setFavourites] = useState<BluService[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [toolItems, setToolItems] = useState<ToolWorkspaceItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [tickets, setTickets] = useState<HelpDeskRecord[]>([]);
  const [verification, setVerification] = useState<VerificationStatusPayload | null>(null);
  const [workerServices, setWorkerServices] = useState<BluService[]>([]);
  const [workerBalance, setWorkerBalance] = useState<WorkerBalancePayload | null>(null);
  const [loadingData, setLoadingData] = useState(true);

  // Booking search & status filter
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingFilter, setBookingFilter] = useState('all');

  // Support ticket form
  const [ticketForm, setTicketForm] = useState({ subject: '', description: '' });
  const [ticketBusy, setTicketBusy] = useState(false);
  const [ticketMsg, setTicketMsg] = useState('');

  // Profile & Security forms
  const [profileForm, setProfileForm] = useState({
    first_name: '',
    last_name: '',
    contact_number: '',
    address: '',
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  const [pwForm, setPwForm] = useState({ old_password: '', new_password: '', confirm_password: '' });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState('');

  const isWorkerAccount = isWorkerUser(user);
  const isAdmin = isAdminUser(user);
  const [portalMode, setPortalMode] = useState<'customer' | 'worker'>('customer');

  useEffect(() => {
    setPortalMode(getPreferredPortalMode(user));
  }, [user]);

  const showWorkerWorkspace = isWorkerAccount && portalMode === 'worker';

  function togglePortalMode(nextMode: 'customer' | 'worker') {
    setPortalMode(nextMode);
    setPreferredPortalMode(nextMode);
    if (
      nextMode === 'customer' &&
      ['worker_services', 'worker_earnings', 'verification'].includes(tab)
    ) {
      setTab('overview');
    }
  }

  useEffect(() => {
    if (!user) return;
    setProfileForm({
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      contact_number: user.contact_number || '',
      address: user.address || '',
    });
  }, [user]);

  useEffect(() => {
    if (!token || !user) return;
    let active = true;

    async function loadWorkspace() {
      setLoadingData(true);
      try {
        const requests: Promise<unknown>[] = [
          apiFetch<{ data?: BluBooking[] }>('/api/booking-list?per_page=50', { token }),
          apiFetch<{ data?: ToolWorkspaceItem[] }>('/api/tools-workspace/items', { token }),
          apiFetch<{ data?: BluService[] }>('/api/user-favourite-service?per_page=30', { token }),
          apiFetch<{ data?: PaymentRecord[] }>('/api/payment-list?per_page=30', { token }),
          apiFetch<{ notification_data?: NotificationRecord[]; data?: NotificationRecord[] }>(
            '/api/notification-list',
            {
              method: 'POST',
              token,
              body: JSON.stringify({ per_page: 25 }),
            }
          ),
          apiFetch<{ data?: HelpDeskRecord[] }>('/api/helpdesk-list?per_page=25', { token }),
          apiFetch<{ data?: VerificationStatusPayload } & VerificationStatusPayload>(
            '/api/verification/status',
            { token }
          ),
        ];

        if (isWorkerUser(user)) {
          requests.push(
            apiFetch<{ data?: BluService[] }>('/api/worker-service-list?per_page=30', { token }),
            apiFetch<{ data?: WorkerBalancePayload } & WorkerBalancePayload>(
              '/api/worker-earnings/balance',
              { token }
            )
          );
        }

        const results = await Promise.allSettled(requests);
        if (!active) return;

        const bRes = results[0];
        if (bRes.status === 'fulfilled') {
          const val = bRes.value as { data?: BluBooking[] };
          setBookings(val.data || []);
        }

        const tRes = results[1];
        if (tRes.status === 'fulfilled') {
          const val = tRes.value as { data?: ToolWorkspaceItem[] };
          setToolItems(val.data || []);
        }

        const fRes = results[2];
        if (fRes.status === 'fulfilled') {
          const val = fRes.value as { data?: BluService[] };
          setFavourites(val.data || []);
        }

        const pRes = results[3];
        if (pRes.status === 'fulfilled') {
          const val = pRes.value as { data?: PaymentRecord[] };
          setPayments(val.data || []);
        }

        const nRes = results[4];
        if (nRes.status === 'fulfilled') {
          const val = nRes.value as {
            notification_data?: NotificationRecord[];
            data?: NotificationRecord[];
          };
          setNotifications(val.notification_data || val.data || []);
        }

        const hRes = results[5];
        if (hRes.status === 'fulfilled') {
          const val = hRes.value as { data?: HelpDeskRecord[] };
          setTickets(val.data || []);
        }

        const vRes = results[6];
        if (vRes.status === 'fulfilled') {
          const val = vRes.value as { data?: VerificationStatusPayload } & VerificationStatusPayload;
          setVerification(val.data || val);
        }

        if (results[7] && results[7].status === 'fulfilled') {
          const val = results[7].value as { data?: BluService[] };
          setWorkerServices(val.data || []);
        }
        if (results[8] && results[8].status === 'fulfilled') {
          const val = results[8].value as { data?: WorkerBalancePayload } & WorkerBalancePayload;
          setWorkerBalance(val.data || val);
        }
      } finally {
        if (active) setLoadingData(false);
      }
    }

    loadWorkspace();
    return () => {
      active = false;
    };
  }, [token, user]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (bookingFilter !== 'all') {
        if (bookingFilter === 'active') {
          if (!['pending', 'accept', 'on_going', 'in_progress', 'pending_approval'].includes(b.status)) {
            return false;
          }
        } else if (b.status !== bookingFilter) {
          return false;
        }
      }
      if (bookingSearch.trim()) {
        const q = bookingSearch.toLowerCase();
        const hay = `${b.id} ${b.service_name || ''} ${b.address || ''} ${b.worker_name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookings, bookingFilter, bookingSearch]);

  const activeBookingsCount = useMemo(
    () =>
      bookings.filter((b) =>
        ['pending', 'accept', 'on_going', 'in_progress', 'pending_approval'].includes(b.status)
      ).length,
    [bookings]
  );

  const completedBookingsCount = useMemo(
    () => bookings.filter((b) => b.status === 'completed').length,
    [bookings]
  );

  const totalPaidLkr = useMemo(
    () =>
      payments.reduce((acc, p) => {
        const amt = Number(p.total_amount ?? p.amount ?? 0);
        return acc + (Number.isNaN(amt) ? 0 : amt);
      }, 0),
    [payments]
  );

  async function removeFavourite(serviceId: number) {
    if (!token) return;
    try {
      await apiFetch('/api/delete-favourite', {
        method: 'POST',
        token,
        body: JSON.stringify({ service_id: serviceId }),
      });
      setFavourites((prev) => prev.filter((item) => item.id !== serviceId));
    } catch {
      // ignore error
    }
  }

  async function deleteToolItem(id: string) {
    if (!token) return;
    try {
      await apiFetch(`/api/tools-workspace/items/${id}`, {
        method: 'DELETE',
        token,
      });
      setToolItems((prev) => prev.filter((item) => item.id !== id));
    } catch {
      // ignore error
    }
  }

  async function submitTicket(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !ticketForm.subject.trim()) return;
    setTicketBusy(true);
    setTicketMsg('');
    try {
      await apiFetch('/api/helpdesk-save', {
        method: 'POST',
        token,
        body: JSON.stringify({
          subject: ticketForm.subject.trim(),
          description: ticketForm.description.trim(),
          employee_id: user?.id,
        }),
      });
      setTicketMsg('Support ticket submitted. Our Colombo desk will respond shortly.');
      setTicketForm({ subject: '', description: '' });
      const refreshed = await apiFetch<{ data?: HelpDeskRecord[] }>('/api/helpdesk-list?per_page=25', {
        token,
      });
      setTickets(refreshed.data || []);
    } catch (err) {
      setTicketMsg(err instanceof Error ? err.message : 'Unable to submit ticket.');
    } finally {
      setTicketBusy(false);
    }
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setProfileSaving(true);
    setProfileMsg('');
    try {
      await apiFetch('/api/update-profile', {
        method: 'POST',
        token,
        body: JSON.stringify(profileForm),
      });
      await refreshUser();
      setProfileMsg('Profile changes saved.');
    } catch (err) {
      setProfileMsg(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setProfileSaving(false);
    }
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    if (pwForm.new_password !== pwForm.confirm_password) {
      setPwMsg('New password and confirmation do not match.');
      return;
    }
    setPwSaving(true);
    setPwMsg('');
    try {
      await apiFetch('/api/change-password', {
        method: 'POST',
        token,
        body: JSON.stringify({
          old_password: pwForm.old_password,
          new_password: pwForm.new_password,
        }),
      });
      setPwForm({ old_password: '', new_password: '', confirm_password: '' });
      setPwMsg('Password updated successfully.');
    } catch (err) {
      setPwMsg(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setPwSaving(false);
    }
  }

  async function handleLogout() {
    await logout();
    router.push('/');
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-blu-warm">
        <Loader2 className="h-6 w-6 animate-spin text-blu-electric" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-blu-warm px-6 py-16">
        <div className="w-full max-w-md rounded-2xl border border-blu-border bg-white p-9 text-center shadow-blu-soft">
          <div className="flex justify-center">
            <BluLogo variant="stacked" theme="light" className="h-16" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-semibold text-blu-ink">
            Sign in to Blu Dashboard
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-blu-inkSecondary">
            Access your bookings, PayHere receipts, saved services, KYC verification, and cloud
            Digital Tools in one dedicated workspace.
          </p>
          <div className="mt-7 flex flex-col gap-2.5">
            <Link href="/sign-in?next=/account" className="blu-btn-primary w-full">
              Sign in to Dashboard
            </Link>
            <Link href="/" className="blu-btn-outline w-full">
              Return to Blu Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems: DashboardNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, group: 'Workspace' },
    { id: 'bookings', label: 'Bookings', icon: Calendar, count: bookings.length, group: 'Workspace' },
    { id: 'favourites', label: 'Saved Services', icon: Heart, count: favourites.length, group: 'Workspace' },
    { id: 'payments', label: 'Payments & Receipts', icon: CreditCard, count: payments.length, group: 'Workspace' },
    { id: 'tools', label: 'Saved Digital Tools', icon: FolderKanban, count: toolItems.length, group: 'Workspace' },
    ...(showWorkerWorkspace
      ? [
          {
            id: 'worker_services',
            label: 'My Listings',
            icon: Wrench,
            count: workerServices.length,
            group: 'Professional',
          },
          {
            id: 'worker_earnings',
            label: 'Earnings & Payouts',
            icon: Wallet,
            group: 'Professional',
          },
          {
            id: 'verification',
            label: 'Verification & Trust',
            icon: ShieldCheck,
            group: 'Professional',
          },
        ]
      : []),
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      count: notifications.length,
      group: 'Account',
    },
    {
      id: 'support',
      label: 'Help & Tickets',
      icon: LifeBuoy,
      count: tickets.length,
      group: 'Account',
    },
    { id: 'profile', label: 'Profile & Address', icon: Settings, group: 'Account' },
    { id: 'security', label: 'Security & Password', icon: KeyRound, group: 'Account' },
  ];

  const tabMeta: Record<Tab, { title: string; subtitle: string }> = {
    overview: {
      title: `Welcome back, ${user.first_name || user.display_name || 'Member'}`,
      subtitle: 'Live summary of your bookings, receipts, verification status, and Digital Tools.',
    },
    bookings: {
      title: 'Bookings & Service History',
      subtitle: 'Track scheduled visits, settle PayHere payments, and review completed jobs.',
    },
    favourites: {
      title: 'Saved Services',
      subtitle: 'Quickly re-book your preferred Blu professionals and home care packages.',
    },
    payments: {
      title: 'Payments & Receipts',
      subtitle: 'Complete LKR ledger of your PayHere card, LankaQR, and manual settlements.',
    },
    tools: {
      title: 'Saved Digital Tools',
      subtitle: 'Cloud-synced documents, spreadsheets, invoices, and studios saved to your Blu account.',
    },
    worker_services: {
      title: 'My Service Listings',
      subtitle: 'Active services published under your Blu professional profile.',
    },
    worker_earnings: {
      title: 'Earnings & Payouts',
      subtitle: 'Available LKR balance, completed earnings, and payout history.',
    },
    verification: {
      title: 'Verification & Trust',
      subtitle: 'Identity checks and account verification status on Blu Sri Lanka.',
    },
    notifications: {
      title: 'Notifications',
      subtitle: 'Booking confirmations, technician updates, and payment alerts.',
    },
    support: {
      title: 'Help Desk & Support Tickets',
      subtitle: 'Open a direct request with our Colombo operations team or check ticket updates.',
    },
    profile: {
      title: 'Profile & Service Address',
      subtitle: 'Keep your contact number and primary Sri Lankan address updated for faster booking.',
    },
    security: {
      title: 'Security & Password',
      subtitle: 'Manage your password and active Sanctum API session.',
    },
  };

  return (
    <DashboardShell
      workspaceLabel={showWorkerWorkspace ? 'Worker Account' : 'Customer Account'}
      title={tabMeta[tab].title}
      subtitle={tabMeta[tab].subtitle}
      user={user}
      navItems={navItems}
      activeId={tab}
      onSelect={(id) => setTab(id as Tab)}
      onLogout={handleLogout}
      footerLinks={[
        ...(isAdmin ? [{ label: 'Open Admin Command', href: '/admin' }] : []),
        { label: 'Blu Marketplace', href: '/services' },
        { label: '17 Digital Tools', href: '/tools' },
        { label: 'Blu Website', href: '/' },
      ]}
      topAction={
        <div className="flex items-center gap-2.5">
          {isWorkerAccount && (
            <button
              type="button"
              onClick={() =>
                togglePortalMode(showWorkerWorkspace ? 'customer' : 'worker')
              }
              className="hidden rounded-lg border border-blu-border bg-blu-warm px-3 py-2 text-xs font-semibold text-blu-ink transition hover:border-blu-ink sm:inline-flex"
            >
              {showWorkerWorkspace ? 'Switch to Customer View' : 'Switch to Worker View'}
            </button>
          )}
          {isAdmin && (
            <Link
              href="/admin"
              className="hidden rounded-lg border border-blu-border bg-blu-warm px-3.5 py-2 text-xs font-semibold text-blu-ink transition hover:border-blu-ink sm:inline-flex"
            >
              Admin Portal
            </Link>
          )}
          <Link href="/services" className="blu-btn-primary !px-4 !py-2 !text-xs">
            <Plus className="h-3.5 w-3.5" /> Book Service
          </Link>
        </div>
      }
    >
      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-8">
          {/* 4 Precision KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: 'Active Bookings',
                value: activeBookingsCount,
                meta: `${bookings.length} total scheduled`,
                action: () => setTab('bookings'),
              },
              {
                label: 'Completed Jobs',
                value: completedBookingsCount,
                meta: `${favourites.length} saved services`,
                action: () => setTab('bookings'),
              },
              {
                label: 'Total Settled',
                value: formatLkr(totalPaidLkr),
                meta: `${payments.length} payment records`,
                action: () => setTab('payments'),
              },
              {
                label: 'Saved Tool Files',
                value: toolItems.length,
                meta: '14 free studios ready',
                action: () => setTab('tools'),
              },
            ].map((kpi) => (
              <button
                key={kpi.label}
                type="button"
                onClick={kpi.action}
                className="group rounded-2xl border border-blu-border bg-white p-6 text-left transition hover:border-blu-ink"
              >
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-blu-inkMuted">
                  <span>{kpi.label}</span>
                  <ArrowUpRight className="h-4 w-4 text-blu-darkMuted transition group-hover:text-blu-electric" />
                </div>
                <div className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-blu-ink tabular-nums">
                  {loadingData ? '...' : kpi.value}
                </div>
                <div className="mt-1.5 text-xs text-blu-inkMuted">{kpi.meta}</div>
              </button>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Recent Bookings Panel */}
            <div className="rounded-2xl border border-blu-border bg-white lg:col-span-8">
              <div className="flex items-center justify-between border-b border-blu-border px-6 py-4">
                <h2 className="font-display text-base font-semibold text-blu-ink">
                  Recent Bookings
                </h2>
                <button
                  type="button"
                  onClick={() => setTab('bookings')}
                  className="text-xs font-semibold text-blu-electric hover:underline"
                >
                  View all ({bookings.length})
                </button>
              </div>
              {loadingData ? (
                <div className="p-10 text-center text-sm text-blu-inkMuted">Loading bookings...</div>
              ) : bookings.length === 0 ? (
                <div className="p-12 text-center">
                  <Calendar className="mx-auto h-7 w-7 text-blu-darkMuted" />
                  <p className="mt-3 text-sm font-semibold text-blu-ink">No service bookings yet</p>
                  <p className="mt-1 text-xs text-blu-inkMuted">
                    Browse verified home services across Colombo, Gampaha, Kandy, and Galle.
                  </p>
                  <Link href="/services" className="blu-btn-dark mt-5 !py-2.5 !text-xs">
                    Explore Blu Services <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-blu-border">
                  {bookings.slice(0, 5).map((b) => (
                    <Link
                      key={b.id}
                      href={`/account/bookings/${b.id}`}
                      className="flex items-center justify-between gap-4 px-6 py-4 transition hover:bg-blu-warm"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-blu-inkMuted">
                          <span className="font-mono">#{b.id}</span>
                          <span className="inline-flex items-center gap-1.5 font-medium capitalize text-blu-ink">
                            <span
                              className={`h-2 w-2 rounded-full ${
                                STATUS_DOT[b.status] || 'bg-blu-inkMuted'
                              }`}
                            />
                            {(b.status_label || b.status).replace(/_/g, ' ')}
                          </span>
                          <span>·</span>
                          <span>{b.date}</span>
                        </div>
                        <div className="mt-1 truncate text-sm font-semibold text-blu-ink">
                          {b.service_name || `Service #${b.service_id}`}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-sm font-semibold text-blu-ink tabular-nums">
                          {formatLkr(b.total_amount ?? b.price)}
                        </span>
                        <ChevronRight className="h-4 w-4 text-blu-darkMuted" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Right Rail: Role-Appropriate Account Card & Quick Support */}
            <div className="space-y-5 lg:col-span-4">
              {showWorkerWorkspace ? (
                <div className="rounded-2xl border border-blu-charcoal3 bg-blu-charcoal p-6 text-white">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blu-sky">
                      Worker Verification
                    </span>
                    <ShieldCheck className="h-5 w-5 text-blu-electric" />
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold">
                    {verification?.is_verified || verification?.is_worker_tier1_id_verified
                      ? 'Verified Blu Professional'
                      : 'Complete Worker Verification'}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-blu-darkMuted">
                    Complete Tier-1 NIC and live selfie checks in the Blu Worker App to appear in
                    verified search listings.
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('verification')}
                    className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-blu-sky hover:text-white"
                  >
                    Inspect verification status <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl border border-blu-charcoal3 bg-blu-charcoal p-6 text-white">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blu-sky">
                      Customer Account
                    </span>
                    <CheckCircle2 className="h-5 w-5 text-blu-electric" />
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold">
                    {user.display_name || user.first_name || 'Blu Customer'}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-blu-darkMuted">
                    {user.address
                      ? `Default address: ${user.address}`
                      : 'Add your primary Sri Lankan service address in Profile for faster one-tap booking.'}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      href="/services"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blu-sky hover:text-white"
                    >
                      Book a service <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setTab('profile')}
                      className="text-xs font-medium text-blu-darkMuted hover:text-white"
                    >
                      Edit address
                    </button>
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-blu-border bg-white p-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-semibold text-blu-ink">
                    Quick Support
                  </h3>
                  <HelpCircle className="h-4 w-4 text-blu-inkMuted" />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-blu-inkMuted">
                  Need help with a booking, reschedule, or payment receipt? Open a support ticket
                  directly from your dashboard.
                </p>
                <button
                  type="button"
                  onClick={() => setTab('support')}
                  className="blu-btn-outline mt-4 w-full !py-2.5 !text-xs"
                >
                  Open Help Desk ({tickets.length})
                </button>
              </div>
            </div>
          </div>

          {/* Quick Digital Tools Strip */}
          <div className="rounded-2xl border border-blu-border bg-white p-6">
            <div className="flex items-center justify-between border-b border-blu-border pb-4">
              <div>
                <h2 className="font-display text-base font-semibold text-blu-ink">
                  Blu Digital Tools
                </h2>
                <p className="text-xs text-blu-inkMuted">
                  Launch any browser utility and sync documents to your account.
                </p>
              </div>
              <Link href="/tools" className="text-xs font-semibold text-blu-electric hover:underline">
                All 17 tools
              </Link>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {QUICK_TOOLS.map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="group flex items-center gap-3.5 rounded-xl border border-blu-border p-3.5 transition hover:border-blu-ink hover:bg-blu-warm"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blu-warm text-blu-ink transition group-hover:bg-blu-charcoal group-hover:text-white">
                    <tool.icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-blu-ink">{tool.name}</div>
                    <div className="truncate text-xs text-blu-inkMuted">{tool.desc}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* BOOKINGS */}
      {tab === 'bookings' && (
        <div className="space-y-5">
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-blu-border bg-white p-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'All' },
                { id: 'active', label: 'Active' },
                { id: 'pending', label: 'Pending' },
                { id: 'completed', label: 'Completed' },
                { id: 'cancelled', label: 'Cancelled' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setBookingFilter(f.id)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                    bookingFilter === f.id
                      ? 'bg-blu-charcoal text-white'
                      : 'bg-blu-warm text-blu-inkSecondary hover:text-blu-ink'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="relative sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-blu-darkMuted" />
              <input
                type="text"
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                placeholder="Search ID, service, address..."
                className="blu-input !py-2 !pl-9 !text-xs"
              />
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-blu-border bg-white">
            {loadingData ? (
              <div className="p-12 text-center text-sm text-blu-inkMuted">Loading bookings...</div>
            ) : filteredBookings.length === 0 ? (
              <div className="p-14 text-center">
                <p className="text-sm font-semibold text-blu-ink">No matching bookings found</p>
                <p className="mt-1 text-xs text-blu-inkMuted">
                  Adjust your filter or book a new verified home service.
                </p>
                <Link href="/services" className="blu-btn-primary mt-5 !py-2.5 !text-xs">
                  Browse Blu Services
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-blu-border">
                {filteredBookings.map((b) => (
                  <Link
                    key={b.id}
                    href={`/account/bookings/${b.id}`}
                    className="flex flex-col justify-between gap-4 px-6 py-4 transition hover:bg-blu-warm sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5 text-xs text-blu-inkMuted">
                        <span className="font-mono font-semibold text-blu-ink">#{b.id}</span>
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-blu-warm px-2 py-0.5 font-semibold capitalize text-blu-ink">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              STATUS_DOT[b.status] || 'bg-blu-inkMuted'
                            }`}
                          />
                          {(b.status_label || b.status).replace(/_/g, ' ')}
                        </span>
                        <span>{b.date}</span>
                        {b.booking_slot && <span>· {b.booking_slot}</span>}
                      </div>
                      <div className="mt-1.5 truncate text-sm font-semibold text-blu-ink">
                        {b.service_name || `Service #${b.service_id}`}
                      </div>
                      {b.address && (
                        <div className="mt-0.5 truncate text-xs text-blu-inkMuted">{b.address}</div>
                      )}
                    </div>

                    <div className="flex items-center gap-4 shrink-0 tabular-nums">
                      <div className="text-right">
                        <div className="text-sm font-bold text-blu-ink">
                          {formatLkr(b.total_amount ?? b.price)}
                        </div>
                        <div className="text-[11px] capitalize text-blu-inkMuted">
                          {b.payment_status || 'Unpaid'}
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-blu-darkMuted" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* FAVOURITES */}
      {tab === 'favourites' && (
        <div className="rounded-2xl border border-blu-border bg-white p-6">
          {favourites.length === 0 ? (
            <div className="py-14 text-center">
              <Heart className="mx-auto h-7 w-7 text-blu-darkMuted" />
              <p className="mt-3 text-sm font-semibold text-blu-ink">No saved services yet</p>
              <p className="mt-1 text-xs text-blu-inkMuted">
                Save services you book often to access them quickly from your dashboard.
              </p>
              <Link href="/services" className="blu-btn-dark mt-5 !py-2.5 !text-xs">
                Discover Services
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {favourites.map((svc, idx) => (
                <div
                  key={svc.id}
                  className="overflow-hidden rounded-xl border border-blu-border bg-white"
                >
                  <div className="aspect-[16/10] bg-blu-warm overflow-hidden">
                    <img
                      src={getServicePhoto(svc.name, svc.category_name, svc.attchments, idx)}
                      alt={svc.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="truncate text-sm font-semibold text-blu-ink">{svc.name}</h3>
                    <div className="mt-1 text-sm font-bold text-blu-electric tabular-nums">
                      {svc.price_format || formatLkr(svc.price)}
                    </div>
                    <div className="mt-4 flex items-center gap-2">
                      <Link
                        href={`/services/${svc.id}`}
                        className="blu-btn-dark flex-1 !py-2 !text-xs"
                      >
                        Book Now
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFavourite(svc.id)}
                        className="rounded-lg border border-blu-border p-2 text-blu-inkMuted hover:border-rose-200 hover:text-rose-600"
                        title="Remove from saved"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PAYMENTS */}
      {tab === 'payments' && (
        <div className="overflow-hidden rounded-2xl border border-blu-border bg-white">
          <div className="flex items-center justify-between border-b border-blu-border px-6 py-4">
            <h2 className="font-display text-base font-semibold text-blu-ink">
              Transaction Ledger
            </h2>
            <span className="text-xs font-semibold text-blu-ink tabular-nums">
              Total: {formatLkr(totalPaidLkr)}
            </span>
          </div>
          {payments.length === 0 ? (
            <div className="p-14 text-center text-sm text-blu-inkMuted">
              No payment receipts recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-blu-border bg-blu-warm text-[11px] font-semibold uppercase tracking-wider text-blu-inkMuted">
                  <tr>
                    <th className="px-6 py-3">Payment ID</th>
                    <th className="px-6 py-3">Booking</th>
                    <th className="px-6 py-3">Method</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blu-border">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-blu-warm/60">
                      <td className="px-6 py-3.5 font-mono text-xs text-blu-ink">#{p.id}</td>
                      <td className="px-6 py-3.5 text-xs text-blu-inkSecondary">
                        {p.booking_id ? (
                          <Link
                            href={`/account/bookings/${p.booking_id}`}
                            className="font-semibold text-blu-electric hover:underline"
                          >
                            Booking #{p.booking_id}
                          </Link>
                        ) : (
                          'Direct'
                        )}
                      </td>
                      <td className="px-6 py-3.5 text-xs capitalize text-blu-ink">
                        {(p.payment_method || 'Standard').replace(/_/g, ' ')}
                      </td>
                      <td className="px-6 py-3.5">
                        <span className="rounded-md bg-blu-warm px-2 py-0.5 text-[11px] font-semibold capitalize text-blu-ink">
                          {p.payment_status || 'recorded'}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-right font-semibold text-blu-ink tabular-nums">
                        {formatLkr(p.total_amount ?? p.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SAVED TOOLS */}
      {tab === 'tools' && (
        <div className="space-y-6">
          <div className="overflow-hidden rounded-2xl border border-blu-border bg-white">
            <div className="flex items-center justify-between border-b border-blu-border px-6 py-4">
              <h2 className="font-display text-base font-semibold text-blu-ink">
                Cloud-Saved Projects ({toolItems.length})
              </h2>
              <Link href="/tools" className="text-xs font-semibold text-blu-electric hover:underline">
                Open 17 Digital Tools
              </Link>
            </div>
            {toolItems.length === 0 ? (
              <div className="p-12 text-center text-sm text-blu-inkMuted">
                No cloud saves yet. Open Docs, Sheets, Business Invoices, or Diagrams and click Save
                to Cloud.
              </div>
            ) : (
              <div className="divide-y divide-blu-border">
                {toolItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-blu-warm"
                  >
                    <Link
                      href={`/tools/${item.kind}?item=${item.id}`}
                      className="flex min-w-0 flex-1 items-center gap-3"
                    >
                      <span className="rounded-md bg-blu-charcoal px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                        {item.kind}
                      </span>
                      <span className="truncate text-sm font-semibold text-blu-ink">
                        {item.title}
                      </span>
                    </Link>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className="text-xs text-blu-inkMuted tabular-nums">
                        v{item.version} · {new Date(item.updated_at).toLocaleDateString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteToolItem(item.id)}
                        className="rounded-lg p-1.5 text-blu-darkMuted hover:bg-rose-50 hover:text-rose-600"
                        title="Delete saved item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {QUICK_TOOLS.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="flex items-center justify-between rounded-xl border border-blu-border bg-white p-4 transition hover:border-blu-ink"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <tool.icon className="h-5 w-5 shrink-0 text-blu-electric" />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-blu-ink">{tool.name}</div>
                    <div className="truncate text-xs text-blu-inkMuted">{tool.desc}</div>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-blu-darkMuted" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* WORKER: MY SERVICES */}
      {tab === 'worker_services' && showWorkerWorkspace && (
        <div className="rounded-2xl border border-blu-border bg-white p-6">
          {workerServices.length === 0 ? (
            <div className="py-12 text-center text-sm text-blu-inkMuted">
              No active service listings linked to your worker profile yet. Publish services in the
              Blu Worker App.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {workerServices.map((svc) => (
                <Link
                  key={svc.id}
                  href={`/services/${svc.id}`}
                  className="rounded-xl border border-blu-border p-4 transition hover:border-blu-ink"
                >
                  <div className="text-xs font-semibold uppercase tracking-wider text-blu-electric">
                    {svc.category_name || 'Service'}
                  </div>
                  <div className="mt-1 text-sm font-semibold text-blu-ink">{svc.name}</div>
                  <div className="mt-3 text-base font-bold text-blu-ink tabular-nums">
                    {svc.price_format || formatLkr(svc.price)}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* WORKER: EARNINGS */}
      {tab === 'worker_earnings' && showWorkerWorkspace && (
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: 'Available Balance', val: formatLkr(workerBalance?.available_balance ?? 0) },
            { label: 'Total Earnings', val: formatLkr(workerBalance?.total_earnings ?? 0) },
            { label: 'Total Paid Out', val: formatLkr(workerBalance?.paid_out ?? 0) },
          ].map((c) => (
            <div key={c.label} className="rounded-2xl border border-blu-border bg-white p-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-blu-inkMuted">
                {c.label}
              </div>
              <div className="mt-2 font-display text-3xl font-semibold text-blu-ink tabular-nums">
                {c.val}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* VERIFICATION (Worker Only) */}
      {tab === 'verification' && showWorkerWorkspace && (
        <div className="rounded-2xl border border-blu-border bg-white p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-blu-border pb-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-blu-ink">
                Blu Verification Status
              </h2>
              <p className="mt-1 text-xs text-blu-inkMuted">
                Identity checks build trust between Sri Lankan households and professionals.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-lg bg-blu-charcoal px-3.5 py-1.5 text-xs font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-blu-electric" />
              {verification?.is_verified ||
              verification?.is_customer_id_verified ||
              verification?.is_worker_tier1_id_verified
                ? 'Verified'
                : 'Pending / Standard'}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-blu-border bg-blu-warm p-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-blu-inkMuted">
                Account Role
              </div>
              <div className="mt-2 text-base font-semibold capitalize text-blu-ink">
                {user.user_type}
              </div>
            </div>
            <div className="rounded-xl border border-blu-border bg-blu-warm p-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-blu-inkMuted">
                Verification Tier
              </div>
              <div className="mt-2 text-base font-semibold text-blu-ink">
                {verification?.tier ? `Tier ${verification.tier}` : 'Tier 0 (Standard)'}
              </div>
            </div>
            <div className="rounded-xl border border-blu-border bg-blu-warm p-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-blu-inkMuted">
                Trust Score
              </div>
              <div className="mt-2 text-base font-semibold text-blu-ink tabular-nums">
                {typeof verification?.trust_score === 'number' ? `${verification.trust_score} / 100` : 'Active'}
              </div>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-blu-inkSecondary">
            To upload Sri Lankan NIC documents, live selfies, or NVQ trade certificates, sign into
            the Blu mobile application with this same email address. Uploaded documents are reviewed
            by the Blu Compliance Team.
          </p>
        </div>
      )}

      {/* NOTIFICATIONS */}
      {tab === 'notifications' && (
        <div className="overflow-hidden rounded-2xl border border-blu-border bg-white">
          <div className="border-b border-blu-border px-6 py-4">
            <h2 className="font-display text-base font-semibold text-blu-ink">
              Recent Notifications ({notifications.length})
            </h2>
          </div>
          {notifications.length === 0 ? (
            <div className="p-14 text-center text-sm text-blu-inkMuted">
              You are all caught up. No notifications yet.
            </div>
          ) : (
            <div className="divide-y divide-blu-border">
              {notifications.map((n) => (
                <div key={n.id} className="flex items-start justify-between gap-4 px-6 py-4">
                  <div>
                    <div className="text-sm font-semibold text-blu-ink">
                      {n.data?.subject || 'Blu Update'}
                    </div>
                    <p className="mt-0.5 text-xs text-blu-inkSecondary">
                      {n.data?.message || 'Activity recorded on your account.'}
                    </p>
                  </div>
                  {n.created_at && (
                    <span className="shrink-0 text-[11px] text-blu-inkMuted tabular-nums">
                      {new Date(n.created_at).toLocaleDateString()}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUPPORT / HELP DESK */}
      {tab === 'support' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={submitTicket}
            className="rounded-2xl border border-blu-border bg-white p-6 space-y-4 lg:col-span-5"
          >
            <h2 className="font-display text-base font-semibold text-blu-ink">
              Open a Support Ticket
            </h2>
            {ticketMsg && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
                {ticketMsg}
              </div>
            )}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-blu-inkSecondary">
                Subject
              </label>
              <input
                required
                value={ticketForm.subject}
                onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                placeholder="e.g. Reschedule Booking #124"
                className="blu-input mt-1.5"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-blu-inkSecondary">
                Details
              </label>
              <textarea
                rows={4}
                required
                value={ticketForm.description}
                onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                placeholder="Share booking number, preferred timing, or issue..."
                className="blu-input mt-1.5"
              />
            </div>
            <button type="submit" disabled={ticketBusy} className="blu-btn-primary w-full">
              {ticketBusy ? 'Submitting...' : 'Submit Ticket'}
            </button>
          </form>

          <div className="overflow-hidden rounded-2xl border border-blu-border bg-white lg:col-span-7">
            <div className="border-b border-blu-border px-6 py-4">
              <h2 className="font-display text-base font-semibold text-blu-ink">
                Your Support Requests ({tickets.length})
              </h2>
            </div>
            {tickets.length === 0 ? (
              <div className="p-12 text-center text-sm text-blu-inkMuted">
                No support tickets yet. Need urgent help? Call +94 777 934 540.
              </div>
            ) : (
              <div className="divide-y divide-blu-border">
                {tickets.map((t) => (
                  <div key={t.id} className="px-6 py-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-blu-ink">{t.subject}</span>
                      <span className="rounded-md bg-blu-warm px-2 py-0.5 text-[11px] font-semibold capitalize text-blu-ink">
                        {String(t.status ?? 'open')}
                      </span>
                    </div>
                    {t.description && (
                      <p className="mt-1 text-xs leading-relaxed text-blu-inkSecondary">{t.description}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PROFILE */}
      {tab === 'profile' && (
        <form
          onSubmit={saveProfile}
          className="max-w-2xl rounded-2xl border border-blu-border bg-white p-7 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-blu-border pb-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-blu-ink">
                Personal Details
              </h2>
              <p className="text-xs text-blu-inkMuted">Account ID #{user.id} · {user.email}</p>
            </div>
          </div>

          {profileMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              {profileMsg}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-blu-inkSecondary">
                First name
              </label>
              <input
                value={profileForm.first_name}
                onChange={(e) => setProfileForm({ ...profileForm, first_name: e.target.value })}
                className="blu-input mt-1.5"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-blu-inkSecondary">
                Last name
              </label>
              <input
                value={profileForm.last_name}
                onChange={(e) => setProfileForm({ ...profileForm, last_name: e.target.value })}
                className="blu-input mt-1.5"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-blu-inkSecondary">
              Phone number (Sri Lanka)
            </label>
            <input
              value={profileForm.contact_number}
              onChange={(e) => setProfileForm({ ...profileForm, contact_number: e.target.value })}
              placeholder="+94 77 000 0000"
              className="blu-input mt-1.5"
            />
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-blu-inkSecondary">
              Primary service address
            </label>
            <textarea
              rows={3}
              value={profileForm.address}
              onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
              placeholder="House/Apartment no., Street, City / District"
              className="blu-input mt-1.5"
            />
          </div>

          <button type="submit" disabled={profileSaving} className="blu-btn-primary">
            {profileSaving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </form>
      )}

      {/* SECURITY */}
      {tab === 'security' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={savePassword}
            className="rounded-2xl border border-blu-border bg-white p-7 space-y-5 lg:col-span-7"
          >
            <h2 className="font-display text-lg font-semibold text-blu-ink">
              Update Password
            </h2>
            {pwMsg && (
              <div className="rounded-xl border border-blu-border bg-blu-warm px-4 py-3 text-xs font-semibold text-blu-ink">
                {pwMsg}
              </div>
            )}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-blu-inkSecondary">
                Current password
              </label>
              <input
                type="password"
                required
                value={pwForm.old_password}
                onChange={(e) => setPwForm({ ...pwForm, old_password: e.target.value })}
                className="blu-input mt-1.5"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-blu-inkSecondary">
                New password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={pwForm.new_password}
                onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
                className="blu-input mt-1.5"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-blu-inkSecondary">
                Confirm new password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={pwForm.confirm_password}
                onChange={(e) => setPwForm({ ...pwForm, confirm_password: e.target.value })}
                className="blu-input mt-1.5"
              />
            </div>
            <button type="submit" disabled={pwSaving} className="blu-btn-dark">
              {pwSaving ? 'Updating...' : 'Update Password'}
            </button>
          </form>

          <div className="rounded-2xl border border-blu-border bg-white p-7 space-y-4 lg:col-span-5">
            <h2 className="font-display text-base font-semibold text-blu-ink">
              Active Session
            </h2>
            <p className="text-xs leading-relaxed text-blu-inkSecondary">
              You are authenticated via encrypted Sanctum personal access tokens tied to{' '}
              <span className="font-semibold text-blu-ink">{user.email}</span>.
            </p>
            <button
              type="button"
              onClick={handleLogout}
              className="blu-btn-outline w-full !border-rose-200 !text-rose-600 hover:!bg-rose-50"
            >
              Sign out of this device
            </button>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
