'use client';

import { useState } from 'react';
import { CreditCard, Loader2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import type { PayHereCheckoutData } from '@/types/blu';

export function PayHereButton({ bookingId }: { bookingId: number }) {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function initiate() {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch<{ data?: PayHereCheckoutData }>('/api/payments/payhere/initiate', {
        method: 'POST',
        token,
        body: JSON.stringify({ booking_id: bookingId }),
      });

      const checkout = res.data;
      if (!checkout) throw new Error('PayHere checkout data was not returned.');

      const actionUrl =
        checkout.action ||
        checkout.checkout_url ||
        (checkout.sandbox
          ? 'https://sandbox.payhere.lk/pay/checkout'
          : 'https://www.payhere.lk/pay/checkout');

      const fields = (checkout.fields ?? checkout) as Record<string, unknown>;
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = String(actionUrl);

      Object.entries(fields).forEach(([key, val]) => {
        if (['action', 'checkout_url', 'sandbox', 'fields'].includes(key) || val == null) return;
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = key;
        input.value = String(val);
        form.appendChild(input);
      });

      document.body.appendChild(form);
      form.submit();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start PayHere checkout.');
      setLoading(false);
    }
  }

  return (
    <div>
      <button onClick={initiate} disabled={loading} className="blu-btn-primary">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
        {loading ? 'Redirecting to PayHere...' : 'Pay Securely with PayHere'}
      </button>
      {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
    </div>
  );
}
