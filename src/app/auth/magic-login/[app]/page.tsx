import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getT } from '@/lib/i18n-server';

// The Blu phone apps open this address themselves. People see this page only when the app did not catch the link.
export const metadata: Metadata = {
  title: 'Open the Blu app to sign in',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

export default async function MagicLoginPage({ params }: { params: Promise<{ app: string }> }) {
  const { app } = await params;
  if (app !== 'customer' && app !== 'worker') notFound();
  const tx = await getT();

  return (
    <div className="blu-container max-w-xl py-16 text-center">
      <h1 className="font-display text-2xl font-bold text-blu-ink">{tx('Open the Blu app to finish signing in')}</h1>
      <p className="mt-4 text-sm leading-relaxed text-blu-inkSecondary">
        {tx('This sign-in link works only in the Blu phone app. Open the email on the phone where the app is installed, then tap the link again.')}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-blu-inkSecondary">
        {tx('Links work once and expire after 15 minutes. You can ask for a new one in the app.')}
      </p>
    </div>
  );
}
