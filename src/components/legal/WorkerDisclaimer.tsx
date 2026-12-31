'use client';

import Link from 'next/link';
import { Info } from 'lucide-react';
import { useT } from '@/lib/i18n';

/** Short form of the platform disclaimer, shown wherever workers are listed or presented. */
export function WorkerDisclaimer({ className = '' }: { className?: string }) {
  const tx = useT();
  return (
    <aside
      aria-label={tx('Disclaimer')}
      className={`flex items-start gap-2.5 rounded-2xl border border-blu-border bg-white p-4 text-xs leading-relaxed text-blu-inkSecondary ${className}`}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-blu-electric" aria-hidden="true" />
      <p>
        {tx(
          'Blu is only a platform where workers present themselves. Blu does not recommend or endorse any worker, workers are not employed by or affiliated with Blu, and Blu takes no responsibility for their skills, the quality of their work, or anything they claim.'
        )}{' '}
        <Link href="/legal/disclaimer" className="font-semibold text-blu-electric hover:underline">
          {tx('Read the full disclaimer')}
        </Link>
      </p>
    </aside>
  );
}
