import { ImageResponse } from 'next/og';
import { apiFetch } from '@/lib/api';
import type { CompanySummary } from '@/types/pro';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function CompanyOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let company: CompanySummary | null = null;
  try {
    const res = await apiFetch<{ company?: CompanySummary }>(
      `/api/v1/companies/${encodeURIComponent(slug)}`,
      { token: null, cache: 'no-store' }
    );
    company = res.company ?? null;
  } catch {
    company = null;
  }

  const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' };
  if (!company) return new Response(null, { status: 404, headers });

  const name = company?.name || 'BLU Employer';
  const sub = company?.industry || 'Skilled Workforce Employer · Sri Lanka';
  const loc = company?.district ? `${company.district}, Sri Lanka` : 'Sri Lanka';
  const badge = company?.is_verified ? 'Verified Employer' : 'BLU Company Profile';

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
            <div style={{ display: 'flex', fontSize: 24, fontWeight: 700, color: '#8CB7EE', letterSpacing: 2 }}>
              BLU EMPLOYERS · SRI LANKA
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 20,
              fontWeight: 700,
              backgroundColor: 'rgba(50, 104, 198, 0.35)',
              border: '1px solid rgba(140, 183, 238, 0.4)',
              color: '#DAEAFE',
              padding: '10px 22px',
              borderRadius: 999,
            }}
          >
            {badge}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', fontSize: 60, fontWeight: 800, lineHeight: 1.08, color: '#FFFFFF' }}>{name}</div>
          <div style={{ display: 'flex', fontSize: 28, color: '#DAEAFE', fontWeight: 500 }}>{sub}</div>
          <div style={{ display: 'flex', fontSize: 24, color: '#8CB7EE' }}>{loc}</div>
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
          <div style={{ display: 'flex', color: '#8CB7EE', fontWeight: 700 }}>{`blu.lk/company/${slug}`}</div>
          <div style={{ display: 'flex', color: '#DAEAFE', fontWeight: 700 }}>
            Skilled Careers &amp; Teams
          </div>
        </div>
      </div>
    ),
    { ...size, headers }
  );
}
