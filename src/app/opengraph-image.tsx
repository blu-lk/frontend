import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Blu | Professional Network & Portfolios for Sri Lanka Skilled Trades';

export default function OpenGraphImage() {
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
          borderTop: '12px solid #0055FF',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 999,
                backgroundColor: '#0055FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 22,
                fontWeight: 800,
                color: '#FFFFFF',
              }}
            >
              Blu
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#93C5FD', letterSpacing: 2 }}>
              SRI LANKA SKILLED WORKFORCE NETWORK
            </div>
          </div>
          <div
            style={{
              fontSize: 18,
              fontWeight: 600,
              color: '#D1D5DB',
              border: '1px solid rgba(255,255,255,0.16)',
              borderRadius: 8,
              padding: '8px 16px',
            }}
          >
            ENGLISH · SINHALA · TAMIL
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 960 }}>
          <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>
            Real people. Real skills. Real work.
          </div>
          <div style={{ fontSize: 28, color: '#CBD5E1', lineHeight: 1.4 }}>
            Verified professional profiles, proof-of-work portfolios, digital Blu Cards, domestic
            skilled careers, and free trade calculators across all 25 districts of Sri Lanka.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(255,255,255,0.14)',
            paddingTop: 24,
            fontSize: 22,
            color: '#9CA3AF',
          }}
        >
          <div style={{ display: 'flex', color: '#FFFFFF', fontWeight: 700 }}>blu.lk</div>
          <div style={{ display: 'flex' }}>
            Electrical · HVAC · Solar PV · Plumbing &amp; MEP · Automotive · NVQ
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
