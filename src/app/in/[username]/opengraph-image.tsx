import { ImageResponse } from 'next/og';
import { apiFetch } from '@/lib/api';
import type { ProfessionalProfileDetail } from '@/types/pro';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  let profile: ProfessionalProfileDetail | null = null;
  try {
    const res = await apiFetch<{ profile?: ProfessionalProfileDetail }>(
      `/api/v1/professionals/${encodeURIComponent(username)}`,
      { token: null, cache: 'no-store' }
    );
    profile = res.profile ?? null;
  } catch {
    profile = null;
  }

  const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' };
  if (!profile?.is_indexable) return new Response(null, { status: 404, headers });

  const name = profile?.name || 'Blu Professional';
  const headline = profile?.headline || profile?.primary_category?.name || 'Skilled Professional · Sri Lanka';
  const location = profile?.district ? `${profile.district}, Sri Lanka` : 'Sri Lanka';
  const verifiedLabel = profile?.verification.identity_verified
    ? 'Identity Verified'
    : 'Blu Professional Profile';

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#111318',
          color: '#FFFFFF',
          padding: '64px 72px',
          borderTop: '14px solid #0055FF',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#93C5FD', letterSpacing: 2 }}>
            BLU · SRI LANKA
          </div>
          <div
            style={{
              fontSize: 20,
              fontWeight: 700,
              backgroundColor: 'rgba(0, 85, 255, 0.22)',
              color: '#93C5FD',
              padding: '10px 22px',
              borderRadius: 999,
            }}
          >
            {verifiedLabel}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.08 }}>{name}</div>
          <div style={{ fontSize: 30, color: '#D1D5DB', fontWeight: 500 }}>{headline}</div>
          <div style={{ fontSize: 24, color: '#9CA3AF' }}>{location}</div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(255,255,255,0.14)',
            paddingTop: 26,
            fontSize: 24,
            color: '#9CA3AF',
          }}
        >
          <div style={{ display: 'flex' }}>{`blu.lk/in/${username}`}</div>
          <div style={{ display: 'flex', color: '#FFFFFF', fontWeight: 700 }}>
            Professional Profile &amp; Portfolio
          </div>
        </div>
      </div>
    ),
    { ...size, headers }
  );
}
