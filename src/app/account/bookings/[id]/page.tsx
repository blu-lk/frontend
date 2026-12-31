'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  CreditCard,
  FolderKanban,
  LayoutDashboard,
  Loader2,
  MapPin,
  Star,
} from 'lucide-react';
import { apiFetch, formatLkr } from '@/lib/api';
import { isWorkerUser, useAuth } from '@/lib/auth';
import type { BluBooking } from '@/types/blu';
import { PayHereButton } from '@/components/booking/PayHereButton';
import { DashboardShell } from '@/components/dashboard/DashboardShell';

export default function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user, token, loading: authLoading, logout } = useAuth();
  const [booking, setBooking] = useState<BluBooking | null>(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');

  useEffect(() => {
    if (!token) return;
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await apiFetch<{ booking_detail?: BluBooking }>('/api/booking-detail', {
          method: 'POST',
          token,
          body: JSON.stringify({ booking_id: Number(id) }),
        });
        if (active) setBooking(res.booking_detail || null);
      } catch {
        if (active) setBooking(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [token, id]);

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !booking) return;
    setReviewMsg('');
    try {
      await apiFetch('/api/save-booking-rating', {
        method: 'POST',
        token,
        body: JSON.stringify({
          booking_id: booking.id,
          service_id: booking.service_id,
          customer_id: user?.id,
          rating,
          review,
        }),
      });
      setReviewMsg('Thank you for rating this service.');
      setReview('');
    } catch (err) {
      setReviewMsg(err instanceof Error ? err.message : 'Unable to submit review.');
    }
  }

  if (authLoading || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-blu-warm">
        <Loader2 className="h-6 w-6 animate-spin text-blu-electric" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-blu-warm p-6">
        <div className="w-full max-w-md rounded-2xl border border-blu-border bg-white p-8 text-center">
          <h1 className="font-display text-xl font-semibold text-blu-ink">Sign in required</h1>
          <Link href={`/sign-in?next=/account/bookings/${id}`} className="blu-btn-primary mt-5">
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  const canPayOnline =
    user.user_type === 'user' &&
    booking &&
    ['pending_approval', 'completed'].includes(booking.status) &&
    booking.payment_status !== 'paid';

  return (
    <DashboardShell
      workspaceLabel={isWorkerUser(user) ? 'Worker Workspace' : 'Customer Workspace'}
      title={booking ? `Booking #${booking.id}` : 'Booking Detail'}
      subtitle={booking?.service_name || 'Service appointment record'}
      user={user}
      activeId="bookings"
      navItems={[
        { id: 'overview', label: 'Overview', icon: LayoutDashboard, href: '/account', group: 'Workspace' },
        { id: 'bookings', label: 'Bookings', icon: Calendar, href: '/account', group: 'Workspace' },
        { id: 'payments', label: 'Payments', icon: CreditCard, href: '/account', group: 'Workspace' },
        { id: 'tools', label: 'Digital Tools', icon: FolderKanban, href: '/tools', group: 'Workspace' },
      ]}
      onLogout={async () => {
        await logout();
        router.push('/');
      }}
      topAction={
        <Link href="/account" className="blu-btn-outline !py-2 !px-3.5 !text-xs">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
        </Link>
      }
    >
      {!booking ? (
        <div className="max-w-lg rounded-2xl border border-blu-border bg-white p-10 text-center">
          <h2 className="font-display text-xl font-semibold text-blu-ink">Booking not found</h2>
          <Link href="/account" className="blu-btn-primary mt-5">
            Return to Dashboard
          </Link>
        </div>
      ) : (
        <div className="max-w-4xl rounded-2xl border border-blu-border bg-white p-7 sm:p-9">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-blu-border pb-6">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blu-inkMuted">
                Booking #{booking.id}
              </span>
              <h2 className="mt-1 font-display text-2xl font-semibold text-blu-ink sm:text-3xl">
                {booking.service_name || `Service #${booking.service_id}`}
              </h2>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-blu-inkSecondary">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-blu-electric" /> {booking.date}
                </span>
                {booking.address && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-blu-electric" /> {booking.address}
                  </span>
                )}
              </div>
            </div>

            <div className="text-right">
              <span className="inline-block rounded-lg bg-blu-charcoal px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
                {(booking.status_label || booking.status).replace(/_/g, ' ')}
              </span>
              <div className="mt-2 font-display text-2xl font-bold text-blu-ink tabular-nums">
                {formatLkr(booking.total_amount ?? booking.price)}
              </div>
              {booking.payment_status && (
                <div className="text-xs capitalize text-blu-inkMuted">
                  Payment: {booking.payment_status}
                </div>
              )}
            </div>
          </div>

          {booking.description && (
            <div className="mt-6">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blu-inkMuted">
                Job Notes
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-blu-charcoal3">{booking.description}</p>
            </div>
          )}

          {canPayOnline && (
            <div className="mt-8 rounded-2xl border border-blu-electric/25 bg-blu-electric/5 p-6">
              <h3 className="font-display text-base font-semibold text-blu-ink">
                Ready for Online Settlement
              </h3>
              <p className="mt-1 text-xs text-blu-inkSecondary">
                Pay securely via PayHere using Sri Lankan cards or LankaQR.
              </p>
              <div className="mt-4">
                <PayHereButton bookingId={booking.id} />
              </div>
            </div>
          )}

          {booking.status === 'completed' && user.user_type === 'user' && (
            <form onSubmit={submitReview} className="mt-8 border-t border-blu-border pt-6 space-y-4">
              <h3 className="font-display text-base font-semibold text-blu-ink">
                Rate Your Professional
              </h3>
              {reviewMsg && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" /> {reviewMsg}
                </div>
              )}
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`h-6 w-6 ${
                        star <= rating ? 'fill-amber-400 text-amber-400' : 'text-[#D4D7DD]'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="Share your feedback on quality, punctuality, and communication..."
                className="blu-input"
              />
              <button type="submit" className="blu-btn-dark">
                Submit Review
              </button>
            </form>
          )}
        </div>
      )}
    </DashboardShell>
  );
}
