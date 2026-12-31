import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'BLU Sri Lanka | Professional Network & Portfolios for Skilled Trades';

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
          backgroundColor: '#19345F',
          color: '#FFFFFF',
          padding: '64px 72px',
          borderTop: '14px solid #3268C6',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <svg width="56" height="54" viewBox="0 0 120 116" fill="none">
              <path
                d="M23.2 2.2C23.8 1.2 25.1 1.1 25.9 1.9L47.3 23.3C48 24 47.9 25.1 47.2 25.7L3.3 68.7C2.1 69.8 0.2 68.6 0.8 67.1L23.2 2.2Z"
                fill="#DAEAFE"
              />
              <path
                d="M71.5 1.9C72.3 1.1 73.6 1.3 74.2 2.3L118.9 113.1C119.5 114.6 117.6 115.9 116.5 114.7L49.7 25.7C49.1 25 49.1 23.9 49.8 23.3L71.5 1.9Z"
                fill="#DAEAFE"
              />
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: 30, fontWeight: 800, color: '#DAEAFE', letterSpacing: 1 }}>
                BLU
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#8CB7EE', letterSpacing: 2.5 }}>
                SRI LANKA SKILLED WORKFORCE NETWORK
              </div>
            </div>
          </div>
          <div
            style={{
              fontSize: 17,
              fontWeight: 700,
              color: '#DAEAFE',
              border: '1px solid rgba(140, 183, 238, 0.35)',
              backgroundColor: 'rgba(20, 42, 78, 0.8)',
              borderRadius: 8,
              padding: '10px 18px',
            }}
          >
            ENGLISH · SINHALA · TAMIL
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 960 }}>
          <div style={{ fontSize: 66, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, color: '#FFFFFF' }}>
            Real people. Real skills. Real work.
          </div>
          <div style={{ fontSize: 27, color: '#DAEAFE', lineHeight: 1.4 }}>
            Verified professional profiles, proof-of-work portfolios, digital BLU Cards, domestic
            skilled careers, hardware stores, and free trade tools across all 25 districts.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(140, 183, 238, 0.25)',
            paddingTop: 24,
            fontSize: 22,
            color: '#B7CFF0',
          }}
        >
          <div style={{ display: 'flex', color: '#8CB7EE', fontWeight: 700 }}>blu.lk</div>
          <div style={{ display: 'flex' }}>
            Electrical · HVAC · Solar PV · Plumbing &amp; MEP · Automotive · NVQ
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
