import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';

export default function PayHereReturnPage() {
  return (
    <div className="blu-container max-w-lg py-20">
      <div className="blu-card p-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="mt-5 text-2xl font-extrabold text-blu-ink">Payment Submitted</h1>
        <p className="mt-2 text-sm text-blu-readable">
          Thank you! PayHere is confirming your transaction with Blu. Your booking status will
          update automatically in your workspace.
        </p>
        <Link href="/account" className="blu-btn-primary mt-6">
          View My Bookings
        </Link>
      </div>
    </div>
  );
}
