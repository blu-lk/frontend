import { apiFetch } from '@/lib/api';
import { HomeClientView } from '@/components/home/HomeClientView';
import type { PublicHomeV1Payload } from '@/types/pro';

export const dynamic = 'force-dynamic';

async function loadPublicHome(): Promise<PublicHomeV1Payload | null> {
  try {
    return await apiFetch<PublicHomeV1Payload>('/api/v1/public/home', {
      token: null,
      cache: 'no-store',
    });
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const data = await loadPublicHome();
  return <HomeClientView data={data} />;
}
