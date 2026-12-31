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

  const name = profile?.name || 'BLU Professional';
  const headline = profile?.headline || profile?.primary_category?.name || 'Skilled Professional · Sri Lanka';
  const location = profile?.district ? `${profile.district}, Sri Lanka` : 'Sri Lanka';
  const verifiedLabel = profile?.verification.identity_verified
    ? 'Identity Verified'
    : 'BLU Professional Profile';

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#19345F',
          color: '#FFFFFF',
          padding: '64px 72px',
          borderTop: '14px solid #3268C6',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <svg width="46" height="44" viewBox="0 0 120 116" fill="none">
              <path
                d="M23.2 2.2C23.8 1.2 25.1 1.1 25.9 1.9L47.3 23.3C48 24 47.9 25.1 47.2 25.7L3.3 68.7C2.1 69.8 0.2 68.6 0.8 67.1L23.2 2.2Z"
                fill="#DAEAFE"
              />
              <path
                d="M71.5 1.9C72.3 1.1 73.6 1.3 74.2 2.3L118.9 113.1C119.5 114.6 117.6 115.9 116.5 114.7L49.7 25.7C49.1 25 49.1 23.9 49.8 23.3L71.5 1.9Z"
                fill="#DAEAFE"
              />
            </svg>
            <div style={{ fontSize: 24, fontWeight: 700, color: '#8CB7EE', letterSpacing: 2 }}>
              BLU · SRI LANKA
            </div>
          </div>
          <div
            style={{
              fontSize: 20,
              fontWeight: 700,
              backgroundColor: 'rgba(50, 104, 198, 0.35)',
              border: '1px solid rgba(140, 183, 238, 0.4)',
              color: '#DAEAFE',
              padding: '10px 22px',
              borderRadius: 999,
            }}
          >
            {verifiedLabel}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.08, color: '#FFFFFF' }}>{name}</div>
          <div style={{ fontSize: 30, color: '#DAEAFE', fontWeight: 500 }}>{headline}</div>
          <div style={{ fontSize: 24, color: '#8CB7EE' }}>{location}</div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(140, 183, 238, 0.25)',
            paddingTop: 26,
            fontSize: 24,
            color: '#B7CFF0',
          }}
        >
          <div style={{ display: 'flex', color: '#8CB7EE', fontWeight: 700 }}>{`blu.lk/in/${username}`}</div>
          <div style={{ display: 'flex', color: '#DAEAFE', fontWeight: 700 }}>
            Professional Profile &amp; Portfolio
          </div>
        </div>
      </div>
    ),
    { ...size, headers }
  );
}
