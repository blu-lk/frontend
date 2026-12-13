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

  const name = company?.name || 'Blu Employer';
  const sub = company?.industry || 'Skilled Workforce Employer · Sri Lanka';
  const loc = company?.district ? `${company.district}, Sri Lanka` : 'Sri Lanka';
  const badge = company?.is_verified ? 'Verified Employer' : 'Blu Company Profile';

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
          <div style={{ display: 'flex', fontSize: 24, fontWeight: 700, color: '#93C5FD', letterSpacing: 2 }}>
            BLU EMPLOYERS · SRI LANKA
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 20,
              fontWeight: 700,
              backgroundColor: 'rgba(0, 85, 255, 0.22)',
              color: '#93C5FD',
              padding: '10px 22px',
              borderRadius: 999,
            }}
          >
            {badge}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', fontSize: 60, fontWeight: 800, lineHeight: 1.08 }}>{name}</div>
          <div style={{ display: 'flex', fontSize: 28, color: '#D1D5DB', fontWeight: 500 }}>{sub}</div>
          <div style={{ display: 'flex', fontSize: 24, color: '#9CA3AF' }}>{loc}</div>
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
          <div style={{ display: 'flex' }}>{`blu.lk/company/${slug}`}</div>
          <div style={{ display: 'flex', color: '#FFFFFF', fontWeight: 700 }}>
            Skilled Careers &amp; Teams
          </div>
        </div>
      </div>
    ),
    { ...size, headers }
  );
}
