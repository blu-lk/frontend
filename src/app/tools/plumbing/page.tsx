'use client';

import { useMemo, useState } from 'react';
import { useT } from '@/lib/i18n';
import { Copy, Droplets, Gauge, Info, MessageCircle, Printer } from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

const SL_TANK_SIZES = [500, 1000, 1500, 2000, 2500, 3000, 5000, 10000];
const PUMP_HP_STEPS = [0.5, 0.75, 1.0, 1.5, 2.0, 3.0];

export default function PlumbingPumpSizerPage() {
  const tx = useT();
  const [occupants, setOccupants] = useState(5);
  const [floors, setFloors] = useState(2);
  const [bathrooms, setBathrooms] = useState(3);
  const [pipeRunM, setPipeRunM] = useState(22);
  const [reserveDays, setReserveDays] = useState(1.5);
  const [targetBar, setTargetBar] = useState(2.2);
  const [hotWater, setHotWater] = useState(true);
  const [copied, setCopied] = useState(false);

  const calc = useMemo(() => {
    // Sri Lanka urban residential demand ~150 L / person / day
    const dailyDemandL = Math.max(1, occupants) * 150;
    const rawTankL = dailyDemandL * Math.max(0.5, reserveDays);
    const recommendedTankL = SL_TANK_SIZES.find((s) => s >= rawTankL) ?? Math.ceil(rawTankL / 1000) * 1000;

    // Simultaneous peak flow (1 bathroom ~12 L/min, diversity factor for multi-bath homes)
    const simultaneousFixtures = Math.max(1, Math.min(bathrooms, Math.ceil(bathrooms * 0.65)));
    const peakFlowLpm = Math.round(simultaneousFixtures * 14);
    const flowM3s = peakFlowLpm / 60000;

    // Hydraulic Total Dynamic Head (m): static lift + friction (~12% of total run) + outlet pressure head (1 bar = 10.2m)
    const safePipeRunM = Math.max(1, Number.isFinite(pipeRunM) ? pipeRunM : 1);
    const staticHeadM = Math.max(3, Math.max(1, floors) * 3.3);
    const frictionHeadM = Math.max(1.5, safePipeRunM * 0.12);
    const pressureHeadM = Math.max(0.5, targetBar) * 10.2;
    const totalHeadM = staticHeadM + frictionHeadM + pressureHeadM;

    // Hydraulic shaft power P = (rho * g * Q * H) / (eta * 745.7) with ~52% pump+motor efficiency
    const rawHp = (1000 * 9.81 * flowM3s * totalHeadM) / (0.52 * 745.7);
    const requiredHp = rawHp * 1.15;
    const matchedDomesticHp = PUMP_HP_STEPS.find((hp) => hp >= requiredHp) ?? null;
    const exceedsDomesticPump = matchedDomesticHp === null;
    const recommendedHp = matchedDomesticHp ?? Math.ceil(requiredHp * 2) / 2;

    // Pipe sizing (uPVC SL Type 1000 / PPR PN20)
    const mainRiser = peakFlowLpm > 45 ? '32 mm (1 1/4")' : peakFlowLpm > 25 ? '25 mm (1")' : '20 mm (3/4")';
    const branchLine = peakFlowLpm > 35 ? '25 mm (1")' : '20 mm (3/4")';
    const fixtureDrop = '20 mm (1/2" reducer at outlet)';
    const pipeRating = hotWater ? 'PPR PN20 (Hot & Cold) / CPVC' : 'uPVC SLS 147 Type 1000 (PN10+)';

    return {
      dailyDemandL,
      recommendedTankL,
      peakFlowLpm,
      staticHeadM,
      totalHeadM,
      recommendedHp,
      exceedsDomesticPump,
      mainRiser,
      branchLine,
      fixtureDrop,
      pipeRating,
    };
  }, [occupants, floors, bathrooms, pipeRunM, reserveDays, targetBar, hotWater]);

  const specText = [
    `BLU Sri Lanka Plumbing, Tank & Pump Spec`,
    tx('Building: {0} Floors | {1} Bathrooms | {2} Occupants', [floors, bathrooms, occupants]),
    tx('Recommended Overhead Tank: {0} Litres ({1} days reserve)', [calc.recommendedTankL.toLocaleString(), reserveDays]),
    tx('Recommended Booster Pump: {0} HP ({1} L/min @ {2}m TDH)', [calc.recommendedHp, calc.peakFlowLpm, calc.totalHeadM.toFixed(1)]),
    tx('Main Riser / Header: {0} | Branches: {1}', [calc.mainRiser, calc.branchLine]),
    tx('Pipe Standard: {0}', [calc.pipeRating]),
    'Generated via BLU Trade Toolkit (blu.lk/tools/plumbing)',
  ].join('\n');

  function copySpec() {
    navigator.clipboard?.writeText(specText).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <ToolShell
      title={tx('Plumbing Pipe, Tank & Booster Pump Sizer')}
      subtitle={tx('Size Sri Lankan overhead PE water tanks, pressure booster pump HP, Total Dynamic Head, and PPR/uPVC pipe diameters.')}
      actions={
        <>
          <Button variant="outline" size="sm" onClick={copySpec}>
            <Copy className="h-4 w-4" />
            {copied ? tx('Copied Spec') : tx('Copy Spec')}
          </Button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(specText)}`}
            target="_blank"
            rel="noreferrer"
            className="blu-btn-outline !py-1.5 !px-3 !text-xs"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            {tx('Send on WhatsApp')}
          </a>
          <Button variant="charcoal" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            {tx('Print / PDF')}
          </Button>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Inputs */}
        <div className="space-y-5 rounded-panel border border-blu-border bg-blu-surface p-6 lg:col-span-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="plumb-floors" className="text-xs font-semibold text-blu-ink">
                {tx('Building Storeys')}
              </label>
              <input
                id="plumb-floors"
                type="number"
                min={1}
                max={8}
                value={floors}
                onChange={(e) => setFloors(Math.max(1, Math.min(8, Number(e.target.value) || 1)))}
                className="blu-input mt-1 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="plumb-baths" className="text-xs font-semibold text-blu-ink">
                {tx('Bathrooms / Wet Zones')}
              </label>
              <input
                id="plumb-baths"
                type="number"
                min={1}
                max={20}
                value={bathrooms}
                onChange={(e) => setBathrooms(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                className="blu-input mt-1 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="plumb-occ" className="text-xs font-semibold text-blu-ink">
                {tx('Occupants')}
              </label>
              <input
                id="plumb-occ"
                type="number"
                min={1}
                max={80}
                value={occupants}
                onChange={(e) => setOccupants(Math.max(1, Number(e.target.value) || 1))}
                className="blu-input mt-1 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="plumb-run" className="text-xs font-semibold text-blu-ink">
                {tx('Total Pipe Run (m)')}
              </label>
              <input
                id="plumb-run"
                type="number"
                min={5}
                max={200}
                value={pipeRunM}
                onChange={(e) => setPipeRunM(Math.max(5, Number(e.target.value) || 5))}
                className="blu-input mt-1 tabular-nums"
              />
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-blu-ink">{tx('Water Reserve Capacity')}</p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  [1, '1 Day'],
                  [1.5, '1.5 Days (Rec.)'],
                  [2, '2 Days Backup'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setReserveDays(val)}
                  className={`min-h-[40px] rounded-control border px-2 py-2 text-xs font-semibold transition-colors ${
                    reserveDays === val
                      ? 'border-blu-charcoal bg-blu-charcoal text-white'
                      : 'border-blu-border bg-blu-warm text-blu-inkSecondary hover:text-blu-ink'
                  }`}
                >
                  {tx(label)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="plumb-bar" className="text-xs font-semibold text-blu-ink">
                {tx('Target Shower Pressure (Bar)')}
              </label>
              <span className="font-mono text-xs font-bold text-blu-electric tabular-nums">
                {targetBar.toFixed(1)} Bar
              </span>
            </div>
            <input
              id="plumb-bar"
              type="range"
              min={1.2}
              max={3.5}
              step={0.1}
              value={targetBar}
              onChange={(e) => setTargetBar(Number(e.target.value))}
              className="mt-1.5 w-full accent-blu-electric"
            />
            <div className="mt-1 flex justify-between text-[11px] text-blu-inkMuted">
              <span>{tx('1.2 Bar (Gentle)')}</span>
              <span>{tx('2.2 Bar (Standard)')}</span>
              <span>{tx('3.5 Bar (Rain Shower)')}</span>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-blu-border bg-blu-warm/60 p-3.5 text-xs font-semibold text-blu-ink">
            <input
              type="checkbox"
              checked={hotWater}
              onChange={(e) => setHotWater(e.target.checked)}
              className="h-4 w-4 rounded accent-blu-electric"
            />
            {tx('Includes Hot Water / Solar Geyser Lines (specifies PPR PN20 / CPVC)')}
          </label>
        </div>

        {/* Right Spec Panel */}
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-panel border border-white/10 bg-blu-charcoal p-6 text-white sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-blu-sky">
                <Droplets className="h-4 w-4 text-blu-electric" aria-hidden="true" />
                {tx('Recommended Plumbing & Pump Specification')}
              </span>
              <Badge variant="identity">
                {tx('Daily Use ~{0} L', [calc.dailyDemandL.toLocaleString()])}
              </Badge>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-card border border-white/12 bg-blu-charcoal2 p-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-blu-darkMuted">
                  {tx('Overhead PE Tank')}
                </p>
                <p className="mt-2 font-display text-4xl font-extrabold text-white tabular-nums">
                  {calc.recommendedTankL.toLocaleString()}
                  <span className="ml-1 text-lg text-blu-sky">L</span>
                </p>
                <p className="mt-1 text-xs text-blu-darkSecondary">
                  {tx('Standard SL Tank Size')}
                </p>
              </div>

              <div className="rounded-card border border-white/12 bg-blu-charcoal2 p-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-blu-darkMuted">
                  {tx('Booster Pump')}
                </p>
                <p className="mt-2 font-display text-4xl font-extrabold text-emerald-400 tabular-nums">
                  {calc.recommendedHp}
                  <span className="ml-1 text-lg text-blu-sky">HP</span>
                </p>
                <p className="mt-1 text-xs text-blu-darkSecondary tabular-nums">
                  {calc.exceedsDomesticPump
                    ? tx('Commercial / twin booster required · {0} L/min @ {1}m TDH', [
                        calc.peakFlowLpm,
                        calc.totalHeadM.toFixed(1),
                      ])
                    : tx('{0} L/min · {1}m TDH', [calc.peakFlowLpm, calc.totalHeadM.toFixed(1)])}
                </p>
              </div>

              <div className="rounded-card border border-white/12 bg-blu-charcoal2 p-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-blu-darkMuted">
                  {tx('Main Riser Pipe')}
                </p>
                <p className="mt-2 font-display text-2xl font-extrabold text-white tabular-nums">
                  {calc.mainRiser}
                </p>
                <p className="mt-1 text-xs text-blu-darkSecondary">
                  {tx('Branch: {0}', [calc.branchLine])}
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 rounded-card border border-white/10 bg-white/[0.04] p-4 text-sm sm:grid-cols-3">
              <div>
                <span className="inline-flex items-center gap-1 text-xs text-blu-darkMuted">
                  <Gauge className="h-3.5 w-3.5 text-blu-sky" aria-hidden="true" />
                  {tx('Static Lift')}
                </span>
                <p className="mt-0.5 font-mono font-bold text-white tabular-nums">
                  {calc.staticHeadM.toFixed(1)} m ({floors}F)
                </p>
              </div>
              <div>
                <span className="text-xs text-blu-darkMuted">{tx('Fixture Outlets')}</span>
                <p className="mt-0.5 font-mono font-bold text-white">{calc.fixtureDrop}</p>
              </div>
              <div>
                <span className="text-xs text-blu-darkMuted">{tx('Pipe Grade')}</span>
                <p className="mt-0.5 font-semibold text-white text-xs">{calc.pipeRating}</p>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-panel border border-blu-border bg-blu-surface p-5 text-xs leading-relaxed text-blu-inkSecondary">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-blu-electric" aria-hidden="true" />
            <p>
              {tx('Always pair booster pumps with a dry-run protection float switch, non-return check valve, and pressure vessel / controller (cut-in 1.5–1.8 Bar, cut-out 3.0 Bar). Verify actual pump Q-H curves from the manufacturer before final purchase.')}
            </p>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
