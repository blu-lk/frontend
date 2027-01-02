'use client';

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { apiFetch, formatLkr } from '@/lib/api';
import { getServicePhoto } from '@/lib/media';
import { useAuth } from '@/lib/auth';
import type { AvailabilityResponse, BluService, BluServiceDetailResponse } from '@/types/blu';

function todayIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export default function BookServicePage({
  params,
}: {
  params: Promise<{ serviceId: string }>;
}) {
  const { serviceId } = use(params);
  const router = useRouter();
  const { user, token, loading: authLoading } = useAuth();

  const [service, setService] = useState<BluService | null>(null);
  const [loadingService, setLoadingService] = useState(true);

  const [day, setDay] = useState(todayIso());
  const [slots, setSlots] = useState<{ time: string; label: string; available: boolean }[]>([]);
  const [scheduled, setScheduled] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedTime, setSelectedTime] = useState('10:00');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState(1);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdBookingId, setCreatedBookingId] = useState<number | null>(null);

  useEffect(() => {
    if (user?.address && !address) {
      setAddress(user.address);
    }
  }, [user, address]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoadingService(true);
      try {
        const res = await apiFetch<BluServiceDetailResponse>(`/api/web/services/${Number(serviceId)}`, {
          token: null,
        });
        if (active) setService(res.service_detail || null);
      } catch {
        if (active) setService(null);
      } finally {
        if (active) setLoadingService(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [serviceId]);

  useEffect(() => {
    if (!service || !day) return;
    let active = true;
    async function loadSlots() {
      setLoadingSlots(true);
      try {
        const res = await apiFetch<AvailabilityResponse>(
          `/api/service-availability?service_id=${service!.id}&day=${day}`,
          { token: null }
        );
        if (!active) return;
        setScheduled(Boolean(res.scheduled));
        const normalized = (res.slots || []).map((s) =>
          typeof s === 'string'
            ? { time: s.slice(0, 5), label: s.slice(0, 5), available: true }
            : {
                time: String(s.time).slice(0, 5),
                label: s.label || String(s.time).slice(0, 5),
                available: s.available !== false,
              }
        );
        setSlots(normalized);
        const firstAvailable = normalized.find((s) => s.available);
        if (firstAvailable) {
          setSelectedTime(firstAvailable.time);
        }
      } catch {
        if (active) {
          setSlots([]);
          setScheduled(false);
        }
      } finally {
        if (active) setLoadingSlots(false);
      }
    }
    loadSlots();
    return () => {
      active = false;
    };
  }, [service, day]);

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!service || !token) return;
    if (!address.trim()) {
      setError('Please enter the service address.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const idempotencyKey =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

      const bookingDate = `${day} ${selectedTime.length === 5 ? `${selectedTime}:00` : selectedTime}`;
      const dayOfWeek = new Date(`${day}T12:00:00`)
        .toLocaleDateString('en-US', { weekday: 'short' })
        .toLowerCase();

      const payload: Record<string, unknown> = {
        service_id: service.id,
        worker_id: service.worker_id,
        customer_id: user?.id,
        date: bookingDate,
        address: address.trim(),
        description: description.trim(),
        quantity,
        type: 'service',
        status: 'pending',
        idempotency_key: idempotencyKey,
      };

      if (scheduled) {
        payload.booking_slot = selectedTime.length === 5 ? `${selectedTime}:00` : selectedTime;
        payload.booking_day = dayOfWeek;
      }

      const res = await apiFetch<{ booking_id?: number; message?: string }>('/api/booking-save', {
        method: 'POST',
        token,
        body: JSON.stringify(payload),
      });

      if (!res.booking_id) {
        throw new Error(res.message || 'Booking could not be created.');
      }
      setCreatedBookingId(res.booking_id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete booking.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingService || authLoading) {
    return (
      <div className="blu-container py-20 text-center text-sm text-blu-inkMuted">
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-blu-electric" />
        <p className="mt-3">Preparing booking details...</p>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="blu-container max-w-xl py-20 text-center">
        <div className="blu-card p-10">
          <h1 className="text-xl font-bold text-blu-charcoal">Service not found</h1>
          <Link href="/services" className="blu-btn-primary mt-5">
            Browse Services
          </Link>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="blu-container max-w-xl py-16">
        <div className="blu-card p-8 text-center sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blu-electric/10 text-blu-action">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-blu-charcoal">Sign in to confirm your booking</h1>
          <p className="mt-2 text-sm text-blu-inkSecondary">
            You&apos;re booking <strong className="text-blu-charcoal">{service.name}</strong>. Sign in
            with your Blu account to schedule a live slot and track progress.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href={`/sign-in?next=${encodeURIComponent(`/book/${service.id}`)}`}
              className="blu-btn-primary"
            >
              Sign in to Continue
            </Link>
            <Link
              href={`/sign-up?next=${encodeURIComponent(`/book/${service.id}`)}`}
              className="blu-btn-outline"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (createdBookingId) {
    return (
      <div className="blu-container max-w-xl py-16">
        <div className="blu-card p-8 text-center sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-5 text-2xl font-extrabold text-blu-charcoal">Booking Request Sent!</h1>
          <p className="mt-2 text-sm text-blu-inkSecondary">
            Reference <strong className="text-blu-charcoal">#{createdBookingId}</strong> for{' '}
            <strong className="text-blu-charcoal">{service.name}</strong> on {day} at {selectedTime}.
          </p>
          <p className="mt-2 text-xs text-blu-inkMuted">
            Once your professional accepts and completes the job, you can pay online via PayHere or
            in cash right from your workspace.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              onClick={() => router.push(`/account/bookings/${createdBookingId}`)}
              className="blu-btn-primary"
            >
              Track Booking #{createdBookingId}
            </button>
            <Link href="/account" className="blu-btn-outline">
              Go to Workspace
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const image = getServicePhoto(service.name, service.category_name, service.attchments);
  const estimatedTotal = Number(service.price || 0) * quantity;

  return (
    <div className="blu-container py-10">
      <Link
        href={`/services/${service.id}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-blu-inkSecondary hover:text-blu-charcoal"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Service
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        <form onSubmit={handleConfirm} className="space-y-6 lg:col-span-8">
          <div className="blu-card p-7">
            <span className="text-xs font-bold uppercase tracking-widest text-blu-action">
              Step 1 of 2
            </span>
            <h1 className="mt-1 text-2xl font-extrabold text-blu-charcoal">Select Date & Time Slot</h1>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="flex items-center gap-1.5 text-sm font-bold text-blu-charcoal">
                  <Calendar className="h-3.5 w-3.5 text-blu-electric" /> Preferred Date *
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().slice(0, 10)}
                  value={day}
                  onChange={(e) => setDay(e.target.value)}
                  className="blu-input mt-1.5"
                />
              </div>

              {!scheduled && (
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-bold text-blu-charcoal">
                    <Clock className="h-3.5 w-3.5 text-blu-electric" /> Preferred Time *
                  </label>
                  <input
                    type="time"
                    required
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    className="blu-input mt-1.5"
                  />
                </div>
              )}
            </div>

            {scheduled && (
              <div className="mt-6">
                <label className="text-sm font-bold text-blu-charcoal">
                  Available Time Slots
                </label>
                {loadingSlots ? (
                  <p className="mt-2 text-xs text-blu-inkMuted">Checking live availability...</p>
                ) : slots.length === 0 ? (
                  <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                    No pre-configured slots on {day}. Choose another date.
                  </p>
                ) : (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {slots.map((slot) => {
                      const active = selectedTime === slot.time;
                      return (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={!slot.available}
                          onClick={() => setSelectedTime(slot.time)}
                          className={`rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                            !slot.available
                              ? 'cursor-not-allowed bg-blu-iceSubtle/60 text-blu-inkMuted line-through'
                              : active
                              ? 'bg-blu-electric text-white shadow-blu-soft'
                              : 'border border-blu-border bg-white text-blu-charcoal hover:border-blu-electric'
                          }`}
                        >
                          {slot.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="blu-card p-7">
            <span className="text-xs font-bold uppercase tracking-widest text-blu-action">
              Step 2 of 2
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-blu-charcoal">Location & Job Details</h2>

            <div className="mt-5 space-y-4">
              <div>
                <label className="flex items-center gap-1.5 text-sm font-bold text-blu-charcoal">
                  <MapPin className="h-3.5 w-3.5 text-blu-electric" /> Service Address *
                </label>
                <input
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Apt No, Street, City (e.g., 42 Galle Rd, Colombo 03)"
                  className="blu-input mt-1.5"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="text-sm font-bold text-blu-charcoal">Quantity / Units</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                    className="blu-input mt-1.5"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-bold text-blu-charcoal">
                    Notes for the Professional (Optional)
                  </label>
                  <input
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Gate code, AC model, specific issue..."
                    className="blu-input mt-1.5"
                  />
                </div>
              </div>
            </div>

            {error && (
              <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || (scheduled && slots.filter((s) => s.available).length === 0)}
              className="blu-btn-primary mt-6 w-full !py-4 text-base"
            >
              {submitting ? 'Confirming Booking...' : `Confirm Booking • ${formatLkr(estimatedTotal)}`}
            </button>
          </div>
        </form>

        {/* Summary Sidebar */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 blu-card overflow-hidden">
            {image && (
              <div className="aspect-[16/9] bg-blu-iceSubtle">
                <img src={image} alt={service.name} className="h-full w-full object-cover" />
              </div>
            )}
            <div className="p-6">
              <span className="inline-flex items-center rounded-full bg-blu-ice px-3 py-1 text-xs font-semibold text-blu-electric">{service.category_name || 'Service'}</span>
              <h3 className="mt-3 text-lg font-bold text-blu-charcoal">{service.name}</h3>
              <p className="mt-1 text-xs text-blu-inkMuted">
                Pro: {service.worker_name || 'Verified Blu Professional'}
              </p>

              <div className="mt-5 space-y-2.5 border-y border-blu-border py-4 text-sm">
                <div className="flex justify-between text-blu-inkSecondary">
                  <span>Unit Price</span>
                  <span className="font-semibold text-blu-charcoal">{formatLkr(service.price)}</span>
                </div>
                <div className="flex justify-between text-blu-inkSecondary">
                  <span>Quantity</span>
                  <span className="font-semibold text-blu-charcoal">× {quantity}</span>
                </div>
                <div className="flex justify-between text-blu-inkSecondary">
                  <span>Taxes & Fees</span>
                  <span className="font-semibold text-emerald-700">LKR 0</span>
                </div>
                <div className="flex justify-between border-t border-blu-border pt-3 text-base font-extrabold text-blu-charcoal">
                  <span>Estimated Total</span>
                  <span>{formatLkr(estimatedTotal)}</span>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2 text-xs text-blu-inkMuted">
                <ShieldCheck className="h-4 w-4 shrink-0 text-blu-electric" />
                <span>
                  No upfront card charge required to book. Settle securely via PayHere or cash once
                  your job is approved.
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
