import Link from 'next/link';
import { XCircle } from 'lucide-react';

export default function PayHereCancelPage() {
  return (
    <div className="blu-container max-w-lg py-20">
      <div className="blu-card p-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-600">
          <XCircle className="h-8 w-8" />
        </div>
        <h1 className="mt-5 text-2xl font-extrabold text-blu-ink">Payment Cancelled</h1>
        <p className="mt-2 text-sm text-blu-readable">
          No charge was made. You can retry PayHere checkout anytime from your booking page.
        </p>
        <Link href="/account" className="blu-btn-dark mt-6">
          Return to Workspace
        </Link>
      </div>
    </div>
  );
}
