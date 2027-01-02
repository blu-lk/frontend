'use client';

import { useState } from 'react';
import { useT } from '@/lib/i18n';
import {
  Cable,
  Check,
  Compass,
  Copy,
  Droplets,
  MessageCircle,
  Ruler,
  TrendingUp,
} from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';

type MathTab = 'units' | 'slope' | 'conduit' | 'stairs';

const BEND_ANGLES: { deg: number; mult: number; shrinkPerInch: number; label: string }[] = [
  { deg: 10, mult: 5.76, shrinkPerInch: 0.0625, label: '10° (Shallow)' },
  { deg: 22.5, mult: 2.61, shrinkPerInch: 0.1875, label: '22.5° (Standard)' },
  { deg: 30, mult: 2.0, shrinkPerInch: 0.25, label: '30° (Most Common)' },
  { deg: 45, mult: 1.414, shrinkPerInch: 0.375, label: '45° (Tight Offset)' },
  { deg: 60, mult: 1.155, shrinkPerInch: 0.5, label: '60° (Steep)' },
];

export default function FieldMathToolPage() {
  const tx = useT();
  const [tab, setTab] = useState<MathTab>('units');
  const [copied, setCopied] = useState(false);

  // Tab 1: Feet / Inches / mm & Sri Lankan Perches
  const [feet, setFeet] = useState(12);
  const [inches, setInches] = useState(6);
  const [sqFt, setSqFt] = useState(1361.25);

  // Tab 2: Pipe Drainage Slope & Fall
  const [pipeRunM, setPipeRunM] = useState(12);
  const [gradientRatio, setGradientRatio] = useState(60); // 1 in 60
  const [startDepthMm, setStartDepthMm] = useState(300);

  // Tab 3: Electrical Conduit Offset & 3-Point Saddle
  const [offsetMm, setOffsetMm] = useState(150);
  const [bendDeg, setBendDeg] = useState(30);

  // Tab 4: Staircase & Roof Pitch Rafter
  const [totalRiseMm, setTotalRiseMm] = useState(3000);
  const [targetRiserMm, setTargetRiserMm] = useState(175);
  const [treadDepthMm, setTreadDepthMm] = useState(260);
  const [roofSpanM, setRoofSpanM] = useState(6);
  const [roofPitchDeg, setRoofPitchDeg] = useState(25);

  // Computed: Units
  const totalInches = Math.max(0, feet) * 12 + Math.max(0, inches);
  const totalMm = totalInches * 25.4;
  const totalMeters = totalMm / 1000;
  const perches = Math.max(0, sqFt) / 272.25; // 1 Sri Lankan Perch = 272.25 sq.ft
  const sqMeters = Math.max(0, sqFt) * 0.092903;
  const acres = perches / 160;

  // Computed: Pipe Slope
  const safeRunM = Math.max(0.1, pipeRunM);
  const safeRatio = Math.max(10, gradientRatio);
  const totalDropMm = (safeRunM * 1000) / safeRatio;
  const totalDropInches = totalDropMm / 25.4;
  const slopePct = (1 / safeRatio) * 100;
  const endDepthMm = Math.max(0, startDepthMm) + totalDropMm;

  // Computed: Conduit Bend
  const bendSpec = BEND_ANGLES.find((b) => b.deg === bendDeg) || BEND_ANGLES[2];
  const safeOffsetMm = Math.max(10, offsetMm);
  const distanceBetweenBendsMm = safeOffsetMm * bendSpec.mult;
  const shrinkMm = (safeOffsetMm / 25.4) * bendSpec.shrinkPerInch * 25.4;
  const saddleCenterDeg = Math.min(60, bendDeg * 2);

  // Computed: Stairs & Roof
  const safeTotalRise = Math.max(300, totalRiseMm);
  const risers = Math.max(2, Math.round(safeTotalRise / Math.max(120, targetRiserMm)));
  const exactRiserMm = safeTotalRise / risers;
  const treads = risers - 1;
  const totalStairRunMm = treads * Math.max(180, treadDepthMm);
  const stringerLengthMm = Math.hypot(safeTotalRise, totalStairRunMm);
  const comfortRule = 2 * exactRiserMm + treadDepthMm; // Ideal 2R + T = 600–650 mm

  const halfSpanM = Math.max(0.5, roofSpanM) / 2;
  const pitchRad = (Math.max(5, Math.min(60, roofPitchDeg)) * Math.PI) / 180;
  const ridgeRiseM = halfSpanM * Math.tan(pitchRad);
  const rafterLengthM = halfSpanM / Math.cos(pitchRad);

  const summaryText =
    tab === 'units'
      ? `BLU Field Units:\n${feet}ft ${inches}in = ${totalMm.toFixed(0)} mm (${totalMeters.toFixed(3)} m)\n${sqFt} sq.ft = ${perches.toFixed(2)} Perches (${sqMeters.toFixed(2)} m²)`
      : tab === 'slope'
        ? `BLU Pipe Slope (1:${safeRatio}):\nRun: ${safeRunM} m | Drop: ${totalDropMm.toFixed(0)} mm (${totalDropInches.toFixed(1)} in)\nSlope: ${slopePct.toFixed(2)}% | Invert: ${startDepthMm} mm -> ${endDepthMm.toFixed(0)} mm`
        : tab === 'conduit'
          ? `BLU Conduit Offset (${bendSpec.deg}°):\nObstacle Height: ${safeOffsetMm} mm\nDistance Between Bends: ${distanceBetweenBendsMm.toFixed(0)} mm\nShrink Allowance: ${shrinkMm.toFixed(0)} mm`
          : `BLU Stair & Roof Math:\nStairs (${safeTotalRise} mm rise): ${risers} risers @ ${exactRiserMm.toFixed(1)} mm | ${treads} treads @ ${treadDepthMm} mm | Run: ${(totalStairRunMm / 1000).toFixed(2)} m | Stringer: ${(stringerLengthMm / 1000).toFixed(2)} m\nRoof (${roofSpanM}m span @ ${roofPitchDeg}°): Ridge Rise ${ridgeRiseM.toFixed(2)} m | Rafter ${rafterLengthM.toFixed(2)} m`;

  function copySummary() {
    navigator.clipboard?.writeText(summaryText).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const TABS: { id: MathTab; label: string; icon: typeof Ruler }[] = [
    { id: 'units', label: 'Feet, mm & Perches', icon: Ruler },
    { id: 'slope', label: 'Pipe Slope & Fall', icon: Droplets },
    { id: 'conduit', label: 'Conduit Offset Bends', icon: Cable },
    { id: 'stairs', label: 'Stairs & Roof Pitch', icon: TrendingUp },
  ];

  return (
    <ToolShell
      title={tx('BLU Field Math, Slope & Conduit Calculator')}
      subtitle={tx('Fast job-site math for electricians, plumbers, carpenters, and masons: feet-inches to mm & Sri Lankan perches, drainage fall, conduit offsets, and stairs/rafters.')}
      actions={
        <>
          <button type="button" onClick={copySummary} className="blu-btn-outline !px-3 !py-1.5 !text-xs">
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {copied ? tx('Copied') : tx('Copy Result')}
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(summaryText)}`}
            target="_blank"
            rel="noreferrer"
            className="blu-btn-primary !px-3.5 !py-1.5 !text-xs"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            {tx('Share on WhatsApp')}
          </a>
        </>
      }
    >
      {/* Clean Mode Tabs */}
      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label={tx('Field math calculators')}>
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.97] ${
                active
                  ? 'bg-blu-charcoal text-white shadow-sm'
                  : 'border border-blu-border bg-white text-blu-inkSecondary hover:border-blu-electric hover:text-blu-ink'
              }`}
            >
              <t.icon className="h-4 w-4" aria-hidden="true" />
              {tx(t.label)}
            </button>
          );
        })}
      </div>

      {/* TAB 1: FEET / INCHES / MM & SRI LANKAN PERCHES */}
      {tab === 'units' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="blu-bento-card p-6">
            <h2 className="font-display text-base font-extrabold text-blu-ink">
              {tx('Length: Feet & Inches ↔ Metric (mm / m)')}
            </h2>
            <p className="mt-1 text-xs text-blu-inkSecondary">
              {tx('Convert imperial tape measurements to millimeters and meters accurately on site.')}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">{tx('Feet (ft)')}</span>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={feet}
                  onChange={(e) => setFeet(Number(e.target.value) || 0)}
                  className="blu-input mt-1.5 tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">{tx('Inches (in)')}</span>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={inches}
                  onChange={(e) => setInches(Number(e.target.value) || 0)}
                  className="blu-input mt-1.5 tabular-nums"
                />
              </label>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl bg-blu-charcoal p-5 text-white">
              <div>
                <p className="text-[11px] text-blu-sky">{tx('Millimeters')}</p>
                <p className="mt-1 font-display text-xl font-extrabold tabular-nums">
                  {totalMm.toFixed(0)} <span className="text-xs font-normal">mm</span>
                </p>
              </div>
              <div>
                <p className="text-[11px] text-blu-sky">{tx('Meters')}</p>
                <p className="mt-1 font-display text-xl font-extrabold tabular-nums">
                  {totalMeters.toFixed(3)} <span className="text-xs font-normal">m</span>
                </p>
              </div>
              <div>
                <p className="text-[11px] text-blu-sky">{tx('Total Inches')}</p>
                <p className="mt-1 font-display text-xl font-extrabold tabular-nums">
                  {totalInches.toFixed(1)}&quot;
                </p>
              </div>
            </div>
          </div>

          <div className="blu-bento-card p-6">
            <h2 className="font-display text-base font-extrabold text-blu-ink">
              {tx('Area: Square Feet ↔ Sri Lankan Perches & m²')}
            </h2>
            <p className="mt-1 text-xs text-blu-inkSecondary">
              {tx('1 Sri Lankan Perch = 272.25 sq.ft (25.29 m²) · 160 Perches = 1 Acre.')}
            </p>
            <label className="mt-5 block">
              <span className="text-xs font-semibold text-blu-ink">{tx('Area in Square Feet (sq.ft)')}</span>
              <input
                type="number"
                min={0}
                step="any"
                value={sqFt}
                onChange={(e) => setSqFt(Number(e.target.value) || 0)}
                className="blu-input mt-1.5 tabular-nums"
              />
            </label>
            <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl bg-blu-ice p-5 text-blu-ink">
              <div>
                <p className="text-[11px] font-semibold text-blu-electric">{tx('Perches')}</p>
                <p className="mt-1 font-display text-xl font-extrabold tabular-nums">
                  {perches.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-blu-electric">{tx('Square Meters')}</p>
                <p className="mt-1 font-display text-xl font-extrabold tabular-nums">
                  {sqMeters.toFixed(2)} m²
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-blu-electric">{tx('Acres')}</p>
                <p className="mt-1 font-display text-xl font-extrabold tabular-nums">
                  {acres.toFixed(3)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PIPE DRAINAGE SLOPE & FALL */}
      {tab === 'slope' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="blu-bento-card space-y-4 p-6 lg:col-span-6">
            <h2 className="font-display text-base font-extrabold text-blu-ink">
              {tx('Drainage & Waste Pipe Gradient')}
            </h2>
            <div className="flex flex-wrap gap-2">
              {[
                { ratio: 40, label: '1:40 (110mm Soil / WC)' },
                { ratio: 60, label: '1:60 (50mm Waste)' },
                { ratio: 80, label: '1:80 (Storm / Rain)' },
                { ratio: 100, label: '1:100 (Large Drain)' },
              ].map((preset) => (
                <button
                  key={preset.ratio}
                  type="button"
                  onClick={() => setGradientRatio(preset.ratio)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    gradientRatio === preset.ratio
                      ? 'bg-blu-electric text-white'
                      : 'border border-blu-border bg-blu-warm text-blu-inkSecondary hover:text-blu-ink'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">{tx('Pipe Run (meters)')}</span>
                <input
                  type="number"
                  min={0.5}
                  step="0.5"
                  value={pipeRunM}
                  onChange={(e) => setPipeRunM(Number(e.target.value) || 0)}
                  className="blu-input mt-1.5 tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">{tx('Slope Ratio (1 in X)')}</span>
                <input
                  type="number"
                  min={10}
                  max={200}
                  value={gradientRatio}
                  onChange={(e) => setGradientRatio(Number(e.target.value) || 60)}
                  className="blu-input mt-1.5 tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">{tx('Start Depth (mm)')}</span>
                <input
                  type="number"
                  min={0}
                  value={startDepthMm}
                  onChange={(e) => setStartDepthMm(Number(e.target.value) || 0)}
                  className="blu-input mt-1.5 tabular-nums"
                />
              </label>
            </div>
          </div>

          <div className="blu-bento-card flex flex-col justify-between border-white/15 bg-blu-charcoal p-6 text-white lg:col-span-6">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-blu-sky">
                {tx('Required Fall / Drop')}
              </p>
              <p className="mt-2 font-display text-4xl font-extrabold tabular-nums">
                {totalDropMm.toFixed(0)} mm{' '}
                <span className="text-lg font-semibold text-blu-sky">
                  ({totalDropInches.toFixed(1)} in)
                </span>
              </p>
              <p className="mt-2 text-xs text-blu-darkSecondary">
                {tx('Gradient: 1:{0} ({1}% slope · {2} mm drop per meter)', [
                  safeRatio,
                  slopePct.toFixed(2),
                  (1000 / safeRatio).toFixed(1),
                ])}
              </p>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-xs">
              <div>
                <p className="text-blu-darkMuted">{tx('Start Invert Depth')}</p>
                <p className="mt-1 font-display text-lg font-bold tabular-nums">{startDepthMm} mm</p>
              </div>
              <div>
                <p className="text-blu-darkMuted">{tx('End Invert Depth')}</p>
                <p className="mt-1 font-display text-lg font-bold tabular-nums text-emerald-300">
                  {endDepthMm.toFixed(0)} mm
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CONDUIT OFFSET & SADDLE BENDS */}
      {tab === 'conduit' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="blu-bento-card space-y-5 p-6 lg:col-span-6">
            <h2 className="font-display text-base font-extrabold text-blu-ink">
              {tx('Electrical Conduit Offset Multiplier')}
            </h2>
            <label className="block">
              <span className="text-xs font-semibold text-blu-ink">
                {tx('Obstacle / Box Offset Depth (mm)')}
              </span>
              <input
                type="number"
                min={10}
                step={5}
                value={offsetMm}
                onChange={(e) => setOffsetMm(Number(e.target.value) || 0)}
                className="blu-input mt-1.5 tabular-nums"
              />
            </label>
            <div>
              <p className="mb-2 text-xs font-semibold text-blu-ink">{tx('Bend Angle')}</p>
              <div className="flex flex-wrap gap-2">
                {BEND_ANGLES.map((b) => (
                  <button
                    key={b.deg}
                    type="button"
                    onClick={() => setBendDeg(b.deg)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      bendDeg === b.deg
                        ? 'bg-blu-electric text-white'
                        : 'border border-blu-border bg-blu-warm text-blu-inkSecondary hover:text-blu-ink'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="blu-bento-card flex flex-col justify-between border-white/15 bg-blu-charcoal p-6 text-white lg:col-span-6">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-blu-sky">
                {tx('Mark-to-Mark Distance Between Bends')}
              </p>
              <p className="mt-2 font-display text-4xl font-extrabold tabular-nums">
                {distanceBetweenBendsMm.toFixed(0)} mm{' '}
                <span className="text-lg font-semibold text-blu-sky">
                  ({(distanceBetweenBendsMm / 25.4).toFixed(2)} in)
                </span>
              </p>
              <p className="mt-2 text-xs text-blu-darkSecondary">
                {tx('Multiplier: {0}× · Add {1} mm shrink allowance when bending toward an obstacle.', [
                  bendSpec.mult,
                  shrinkMm.toFixed(0),
                ])}
              </p>
            </div>
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-xs text-blu-darkSecondary">
              <strong className="text-white">{tx('3-Point Saddle Tip:')}</strong>{' '}
              {tx('Use a {0}° center bend flanked by two {1}° outer bends spaced {2} mm apart on either side of center.', [
                saddleCenterDeg,
                bendSpec.deg,
                distanceBetweenBendsMm.toFixed(0),
              ])}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: STAIRCASE & ROOF PITCH */}
      {tab === 'stairs' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="blu-bento-card space-y-4 p-6">
            <h2 className="font-display text-base font-extrabold text-blu-ink">
              {tx('Staircase Riser, Tread & Stringer Layout')}
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">{tx('Floor-to-Floor Rise (mm)')}</span>
                <input
                  type="number"
                  min={300}
                  value={totalRiseMm}
                  onChange={(e) => setTotalRiseMm(Number(e.target.value) || 0)}
                  className="blu-input mt-1 tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">{tx('Target Riser (mm)')}</span>
                <input
                  type="number"
                  min={120}
                  max={210}
                  value={targetRiserMm}
                  onChange={(e) => setTargetRiserMm(Number(e.target.value) || 175)}
                  className="blu-input mt-1 tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">{tx('Tread Depth (mm)')}</span>
                <input
                  type="number"
                  min={180}
                  max={350}
                  value={treadDepthMm}
                  onChange={(e) => setTreadDepthMm(Number(e.target.value) || 260)}
                  className="blu-input mt-1 tabular-nums"
                />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3 rounded-2xl bg-blu-charcoal p-5 text-white sm:grid-cols-4">
              <div>
                <p className="text-[11px] text-blu-sky">{tx('Risers')}</p>
                <p className="mt-1 font-display text-xl font-extrabold tabular-nums">{risers}</p>
              </div>
              <div>
                <p className="text-[11px] text-blu-sky">{tx('Exact Riser')}</p>
                <p className="mt-1 font-display text-xl font-extrabold tabular-nums">
                  {exactRiserMm.toFixed(1)}mm
                </p>
              </div>
              <div>
                <p className="text-[11px] text-blu-sky">{tx('Total Run')}</p>
                <p className="mt-1 font-display text-xl font-extrabold tabular-nums">
                  {(totalStairRunMm / 1000).toFixed(2)}m
                </p>
              </div>
              <div>
                <p className="text-[11px] text-blu-sky">{tx('Stringer')}</p>
                <p className="mt-1 font-display text-xl font-extrabold tabular-nums">
                  {(stringerLengthMm / 1000).toFixed(2)}m
                </p>
              </div>
            </div>
            <p className="text-xs text-blu-inkSecondary">
              <strong className="text-blu-ink">{tx('Comfort check (2R + T):')}</strong>{' '}
              <span className="tabular-nums font-bold">{comfortRule.toFixed(0)} mm</span>{' '}
              {comfortRule >= 580 && comfortRule <= 660
                ? tx('— Comfortable standard stair step.')
                : tx('— Adjust riser or tread toward 600–650 mm for easier climbing.')}
            </p>
          </div>

          <div className="blu-bento-card space-y-4 p-6">
            <h2 className="font-display text-base font-extrabold text-blu-ink">
              {tx('Gable Roof Pitch & Common Rafter Length')}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">{tx('Total Building Span (m)')}</span>
                <input
                  type="number"
                  min={1}
                  step="0.5"
                  value={roofSpanM}
                  onChange={(e) => setRoofSpanM(Number(e.target.value) || 0)}
                  className="blu-input mt-1 tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">{tx('Roof Pitch Angle (degrees)')}</span>
                <input
                  type="number"
                  min={5}
                  max={55}
                  value={roofPitchDeg}
                  onChange={(e) => setRoofPitchDeg(Number(e.target.value) || 25)}
                  className="blu-input mt-1 tabular-nums"
                />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-3 rounded-2xl bg-blu-ice p-5 text-blu-ink">
              <div>
                <p className="text-[11px] font-semibold text-blu-electric">{tx('Half Run')}</p>
                <p className="mt-1 font-display text-xl font-extrabold tabular-nums">
                  {halfSpanM.toFixed(2)} m
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-blu-electric">{tx('Ridge Rise')}</p>
                <p className="mt-1 font-display text-xl font-extrabold tabular-nums">
                  {ridgeRiseM.toFixed(2)} m
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-blu-electric">{tx('Rafter Length')}</p>
                <p className="mt-1 font-display text-xl font-extrabold tabular-nums">
                  {rafterLengthM.toFixed(2)} m
                </p>
              </div>
            </div>
            <p className="inline-flex items-center gap-1.5 text-xs text-blu-inkMuted">
              <Compass className="h-3.5 w-3.5 text-blu-electric" aria-hidden="true" />
              {tx('Remember to add eaves overhang (typically 0.6 m – 0.9 m in Sri Lanka) to the rafter length.')}
            </p>
          </div>
        </div>
      )}
    </ToolShell>
  );
}
