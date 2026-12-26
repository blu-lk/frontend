'use client';

import Link from 'next/link';
import { useT } from '@/lib/i18n';
import { Loader2, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/auth';

export function ToolAuthGate({
  toolName,
  description,
  returnPath,
  highlights,
  children,
}: {
  toolName: string;
  description: string;
  returnPath: string;
  highlights: string[];
  children: React.ReactNode;
}) {
  const tx = useT();
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="blu-card flex flex-col items-center justify-center py-20 text-sm text-[#6B7280]">
        <Loader2 className="h-6 w-6 animate-spin text-[#3769E8]" />
        <span className="mt-3">{tx('Checking account access...')}</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl rounded-[32px] border border-[#E5E7EB] bg-white p-9 text-center shadow-blu-elevated sm:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFF3FE] text-[#3769E8]">
          <Lock className="h-6 w-6" />
        </div>
        <span className="mt-5 inline-block rounded-full bg-[#F3F4F6] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#374151]">
          {tx('Blu Member Workspace')}
        </span>
        <h2 className="mt-3 text-2xl font-extrabold text-[#0F1115] sm:text-3xl">
          {tx('Sign in to open {0}', [toolName])}
        </h2>
        <p className="mx-auto mt-2.5 max-w-lg text-base leading-relaxed text-[#4B5563]">
          {description}
        </p>

        <ul className="mx-auto mt-6 max-w-md space-y-2.5 rounded-2xl bg-[#F8F9FB] p-5 text-left text-sm text-[#1F242D]">
          {highlights.map((h) => (
            <li key={h} className="flex items-center gap-2.5 font-medium">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#3769E8]" />
              <span>{h}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href={`/sign-in?next=${encodeURIComponent(returnPath)}`}
            className="blu-btn-primary !px-8"
          >
            {tx('Sign in to continue')}
          </Link>
          <Link
            href={`/sign-up?next=${encodeURIComponent(returnPath)}`}
            className="blu-btn-outline !px-8"
          >
            {tx('Create free account')}
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
