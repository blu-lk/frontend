'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { getDashboardHomeForUser, useAuth } from '@/lib/auth';

export default function DashboardRedirectPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/sign-in?next=/dashboard');
      return;
    }
    router.replace(getDashboardHomeForUser(user));
  }, [user, loading, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F6F2] text-[#111318]">
      <div className="flex items-center gap-3 text-sm font-medium text-[#525866]">
        <Loader2 className="h-4 w-4 animate-spin text-[#0055FF]" />
        Opening your Blu workspace...
      </div>
    </div>
  );
}
