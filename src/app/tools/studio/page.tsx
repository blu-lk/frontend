'use client';

import { useEffect, useRef, useState } from 'react';
import { useT } from '@/lib/i18n';
import { Download, Layers, Upload } from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';

export default function BluStudioPage() {
  const tx = useT();
  const [tab, setTab] = useState<'compare' | 'poster'>('compare');

  // Before / After comparator state
  const [beforeUrl, setBeforeUrl] = useState('/images/editorial/whole_room_painting_1.png');
  const [afterUrl, setAfterUrl] = useState('/images/editorial/spiff_up_your_home_1.png');
  const [splitPct, setSplitPct] = useState(50);

  // Promo Poster Canvas state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [headline, setHeadline] = useState('AC Deep Service & Gas Check');
  const [subline, setSubline] = useState('Colombo, Dehiwala & Gampaha · Verified Technician');
  const [price, setPrice] = useState('LKR 6,500');
  const [phone, setPhone] = useState('+94 77 123 4567');
  const [posterBg, setPosterBg] = useState<'#3268C6' | '#19345F' | '#FFFFFF'>('#3268C6');

  function loadImg(file: File | undefined, setter: (v: string) => void) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setter(reader.result);
    };
    reader.readAsDataURL(file);
  }

  useEffect(() => {
    if (tab !== 'poster' || !canvasRef.current) return;
    const c = canvasRef.current;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    const isWhite = posterBg === '#FFFFFF';
    ctx.fillStyle = posterBg;
    ctx.fillRect(0, 0, c.width, c.height);

    // Subtle accent bar
    ctx.fillStyle = isWhite ? '#3268C6' : '#FFFFFF';
    ctx.fillRect(64, 64, 72, 8);

    ctx.fillStyle = isWhite ? '#3268C6' : '#8CB7EE';
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.fillText('BLU SKILLED PROFESSIONAL SHOWCASE', 64, 120);

    ctx.fillStyle = isWhite ? '#19345F' : '#FFFFFF';
    ctx.font = '800 58px system-ui, sans-serif';
    ctx.fillText(headline.slice(0, 32), 64, 225);

    ctx.fillStyle = isWhite ? '#4B5563' : '#D1D5DB';
    ctx.font = '500 26px system-ui, sans-serif';
    ctx.fillText(subline.slice(0, 56), 64, 282);

    // Price / Scope pill (dynamically sized so long labels never overflow)
    ctx.font = '800 36px system-ui, sans-serif';
    const pillText = price.slice(0, 28);
    const pillWidth = Math.min(c.width - 128, Math.max(240, ctx.measureText(pillText).width + 64));
    ctx.fillStyle = isWhite ? '#19345F' : '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(64, 345, pillWidth, 86, 20);
    ctx.fill();

    ctx.fillStyle = isWhite ? '#FFFFFF' : '#19345F';
    ctx.fillText(pillText, 94, 401);

    ctx.fillStyle = isWhite ? '#19345F' : '#FFFFFF';
    ctx.font = '700 28px system-ui, sans-serif';
    ctx.fillText(`WhatsApp / Contact: ${phone}`, 64, 515);
  }, [tab, headline, subline, price, phone, posterBg]);

  function downloadPoster() {
    if (!canvasRef.current) return;
    const a = document.createElement('a');
    a.href = canvasRef.current.toDataURL('image/png');
    a.download = 'blu-service-poster.png';
    a.click();
  }

  return (
    <ToolShell
      title={tx('Blu Visual Studio')}
      subtitle={tx('Build interactive before-and-after job comparisons and clean service promo posters for WhatsApp & social.')}
    >
      <div className="flex gap-2">
        <button
          onClick={() => setTab('compare')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold ${
            tab === 'compare'
              ? 'bg-blu-charcoal text-white'
              : 'border border-blu-border bg-white text-blu-inkSecondary'
          }`}
        >
          <Layers className="h-4 w-4 text-blu-electric" />{' '}{tx('Before & After Slider')}
        </button>
        <button
          onClick={() => setTab('poster')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold ${
            tab === 'poster'
              ? 'bg-blu-charcoal text-white'
              : 'border border-blu-border bg-white text-blu-inkSecondary'
          }`}
        >
          {tx('Service Promo Poster')}
        </button>
      </div>

      {tab === 'compare' ? (
        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          <div className="blu-card p-6 space-y-4 lg:col-span-4 h-fit">
            <h2 className="text-base font-bold text-blu-charcoal">{tx('Upload Job Photos')}</h2>
            <label className="cursor-pointer blu-btn-outline w-full">
              <Upload className="h-4 w-4" />{' '}{tx('Upload “Before” Photo')}
              <input type="file" accept="image/*" className="hidden" onChange={(e) => loadImg(e.target.files?.[0], setBeforeUrl)} />
            </label>
            <label className="cursor-pointer blu-btn-outline w-full">
              <Upload className="h-4 w-4" />{' '}{tx('Upload “After” Photo')}
              <input type="file" accept="image/*" className="hidden" onChange={(e) => loadImg(e.target.files?.[0], setAfterUrl)} />
            </label>
            <div>
              <label htmlFor="studio-split-range" className="text-xs font-bold text-blu-charcoal">{tx('Slider Position: {0}%', [splitPct])}</label>
              <input
                id="studio-split-range"
                type="range"
                aria-label={tx('Before and after split slider position')}
                min={0}
                max={100}
                value={splitPct}
                onChange={(e) => setSplitPct(Number(e.target.value))}
                className="mt-2 w-full accent-blu-electric"
              />
            </div>
          </div>

          <div className="blu-card p-4 lg:col-span-8">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-blu-iceSubtle select-none">
              <img src={afterUrl} alt={tx('After')} className="absolute inset-0 h-full w-full object-cover" />
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
              >
                <img src={beforeUrl} alt={tx('Before')} className="h-full w-full object-cover" />
              </div>
              <div
                className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow"
                style={{ left: `${splitPct}%` }}
              />
              <span className="absolute left-4 top-4 rounded-lg bg-blu-charcoal/80 px-2.5 py-1 text-xs font-bold text-white">
                {tx('Before')}
              </span>
              <span className="absolute right-4 top-4 rounded-lg bg-blu-electric px-2.5 py-1 text-xs font-bold text-white">
                {tx('After')}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          <div className="blu-card p-6 space-y-4 lg:col-span-4">
            <h2 className="text-base font-bold text-blu-charcoal">{tx('Poster Details')}</h2>
            <div>
              <label className="text-xs font-bold text-blu-charcoal">{tx('Service Headline')}</label>
              <input value={headline} onChange={(e) => setHeadline(e.target.value)} className="blu-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-bold text-blu-charcoal">{tx('Coverage & Subtitle')}</label>
              <input value={subline} onChange={(e) => setSubline(e.target.value)} className="blu-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-bold text-blu-charcoal">{tx('Starting Rate')}</label>
              <input value={price} onChange={(e) => setPrice(e.target.value)} className="blu-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-bold text-blu-charcoal">{tx('Phone / WhatsApp')}</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="blu-input mt-1" />
            </div>
            <div className="flex gap-2">
              {(
                [
                  ['#3268C6', 'BLU Royal'],
                  ['#19345F', 'Deep Navy'],
                  ['#FFFFFF', 'White'],
                ] as const
              ).map(([hex, label]) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setPosterBg(hex)}
                  className={`flex-1 rounded-lg py-2 text-xs font-bold border ${
                    posterBg === hex ? 'border-blu-electric bg-blu-electric text-white' : 'border-blu-border bg-white text-blu-charcoal'
                  }`}
                >
                  {tx(label)}
                </button>
              ))}
            </div>
            <button onClick={downloadPoster} className="blu-btn-primary w-full">
              <Download className="h-4 w-4" />{' '}{tx('Download PNG Poster')}
            </button>
          </div>

          <div className="blu-card p-6 lg:col-span-8 flex items-center justify-center bg-blu-iceSubtle">
            <canvas
              ref={canvasRef}
              width={1080}
              height={600}
              className="w-full rounded-2xl border border-blu-border shadow-blu-soft"
            />
          </div>
        </div>
      )}
    </ToolShell>
  );
}
