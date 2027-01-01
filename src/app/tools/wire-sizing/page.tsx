'use client';

import { useMemo, useState } from 'react';
import { useT } from '@/lib/i18n';
import { Cable, CheckCircle2, Copy, Info, MessageCircle, Printer, ShieldAlert, Zap } from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface CableSpec {
  mm2: number;
  // BS 7671 Table 4D1A reference ratings (70°C thermoplastic copper PVC, 30°C ambient)
  // 2 loaded conductors (Single-phase 230V)
  ampConduit1P: number;
  ampTrunking1P: number;
  ampClipped1P: number;
  // 3 loaded conductors (Three-phase 400V)
  ampConduit3P: number;
  ampTrunking3P: number;
  ampClipped3P: number;
  // BS 7671 Table 4D1B voltage drop (mV/A/m)
  mvPerAm1P: number;
  mvPerAm3P: number;
  conduitMm: number;
}

const COPPER_CABLES: CableSpec[] = [
  { mm2: 1.5, ampConduit1P: 17.5, ampTrunking1P: 16.5, ampClipped1P: 20, ampConduit3P: 15.5, ampTrunking3P: 14.5, ampClipped3P: 18, mvPerAm1P: 29, mvPerAm3P: 25, conduitMm: 20 },
  { mm2: 2.5, ampConduit1P: 24, ampTrunking1P: 22.5, ampClipped1P: 27, ampConduit3P: 21, ampTrunking3P: 19.5, ampClipped3P: 25, mvPerAm1P: 18, mvPerAm3P: 15, conduitMm: 20 },
  { mm2: 4, ampConduit1P: 32, ampTrunking1P: 30, ampClipped1P: 37, ampConduit3P: 28, ampTrunking3P: 26, ampClipped3P: 33, mvPerAm1P: 11, mvPerAm3P: 9.5, conduitMm: 20 },
  { mm2: 6, ampConduit1P: 41, ampTrunking1P: 38, ampClipped1P: 47, ampConduit3P: 36, ampTrunking3P: 33, ampClipped3P: 43, mvPerAm1P: 7.3, mvPerAm3P: 6.4, conduitMm: 25 },
  { mm2: 10, ampConduit1P: 57, ampTrunking1P: 53, ampClipped1P: 65, ampConduit3P: 50, ampTrunking3P: 46, ampClipped3P: 59, mvPerAm1P: 4.4, mvPerAm3P: 3.8, conduitMm: 25 },
  { mm2: 16, ampConduit1P: 76, ampTrunking1P: 71, ampClipped1P: 87, ampConduit3P: 68, ampTrunking3P: 62, ampClipped3P: 79, mvPerAm1P: 2.8, mvPerAm3P: 2.4, conduitMm: 32 },
  { mm2: 25, ampConduit1P: 101, ampTrunking1P: 94, ampClipped1P: 114, ampConduit3P: 89, ampTrunking3P: 82, ampClipped3P: 104, mvPerAm1P: 1.75, mvPerAm3P: 1.5, conduitMm: 32 },
  { mm2: 35, ampConduit1P: 125, ampTrunking1P: 116, ampClipped1P: 141, ampConduit3P: 110, ampTrunking3P: 101, ampClipped3P: 129, mvPerAm1P: 1.25, mvPerAm3P: 1.1, conduitMm: 40 },
  { mm2: 50, ampConduit1P: 151, ampTrunking1P: 140, ampClipped1P: 182, ampConduit3P: 134, ampTrunking3P: 122, ampClipped3P: 167, mvPerAm1P: 0.93, mvPerAm3P: 0.81, conduitMm: 50 },
  { mm2: 70, ampConduit1P: 192, ampTrunking1P: 178, ampClipped1P: 234, ampConduit3P: 171, ampTrunking3P: 155, ampClipped3P: 214, mvPerAm1P: 0.63, mvPerAm3P: 0.57, conduitMm: 50 },
  { mm2: 95, ampConduit1P: 232, ampTrunking1P: 215, ampClipped1P: 284, ampConduit3P: 207, ampTrunking3P: 188, ampClipped3P: 261, mvPerAm1P: 0.46, mvPerAm3P: 0.43, conduitMm: 63 },
];

const STANDARD_BREAKERS = [6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250];

function getAmpacity(c: CableSpec, phase: '1p' | '3p', method: 'conduit' | 'clipped' | 'trunking'): number {
  if (phase === '3p') {
    if (method === 'clipped') return c.ampClipped3P;
    if (method === 'trunking') return c.ampTrunking3P;
    return c.ampConduit3P;
  }
  if (method === 'clipped') return c.ampClipped1P;
  if (method === 'trunking') return c.ampTrunking1P;
  return c.ampConduit1P;
}

export default function WireSizingToolPage() {
  const tx = useT();
  const [phase, setPhase] = useState<'1p' | '3p'>('1p');
  const [inputMode, setInputMode] = useState<'watts' | 'amps'>('watts');
  const [loadWatts, setLoadWatts] = useState(3500);
  const [loadAmps, setLoadAmps] = useState(16);
  const [lengthM, setLengthM] = useState(25);
  const [method, setMethod] = useState<'conduit' | 'clipped' | 'trunking'>('conduit');
  const [circuitType, setCircuitType] = useState<'power' | 'lighting'>('power');
  const [powerFactor, setPowerFactor] = useState(0.9);
  const [copied, setCopied] = useState(false);

  const calc = useMemo(() => {
    const voltage = phase === '1p' ? 230 : 400;
    const pf = Math.max(0.5, Math.min(1, Number.isFinite(powerFactor) ? powerFactor : 0.9));
    const safeWatts = Math.max(50, Number.isFinite(loadWatts) ? loadWatts : 50);
    const safeAmps = Math.max(0.5, Number.isFinite(loadAmps) ? loadAmps : 0.5);
    const safeLen = Math.max(1, Math.min(500, Number.isFinite(lengthM) ? lengthM : 1));

    const ib =
      inputMode === 'amps'
        ? safeAmps
        : phase === '1p'
          ? safeWatts / (voltage * pf)
          : safeWatts / (Math.sqrt(3) * voltage * pf);

    const matchedBreaker = STANDARD_BREAKERS.find((r) => r >= ib) ?? null;
    const breakerExceedsRange = matchedBreaker === null;
    const mcb = matchedBreaker ?? STANDARD_BREAKERS[STANDARD_BREAKERS.length - 1];
    const dropLimitPct = circuitType === 'lighting' ? 3 : 5;
    const dropLimitV = (voltage * dropLimitPct) / 100;

    // Pick smallest copper cable satisfying BS 7671 Reg 433.1.1 (Ib <= In <= Iz) AND voltage drop <= limit.
    let chosen = COPPER_CABLES[COPPER_CABLES.length - 1];
    let upsizedForDrop = false;
    let firstAmpCable: CableSpec | null = null;

    for (const c of COPPER_CABLES) {
      const iz = getAmpacity(c, phase, method);
      if (iz < mcb || iz < ib) continue;
      if (!firstAmpCable) firstAmpCable = c;
      const mv = phase === '1p' ? c.mvPerAm1P : c.mvPerAm3P;
      const vDrop = (mv * ib * safeLen) / 1000;
      if (vDrop <= dropLimitV) {
        chosen = c;
        upsizedForDrop = Boolean(firstAmpCable && c.mm2 > firstAmpCable.mm2);
        break;
      }
    }

    const mvChosen = phase === '1p' ? chosen.mvPerAm1P : chosen.mvPerAm3P;
    const actualDropV = (mvChosen * ib * safeLen) / 1000;
    const actualDropPct = (actualDropV / voltage) * 100;
    const izChosen = getAmpacity(chosen, phase, method);

    // BS 7671 safety check: Ib <= In <= Iz AND voltage drop <= limit AND within single-cable range
    const ampacityOk = !breakerExceedsRange && mcb >= ib && izChosen >= mcb && izChosen >= ib;
    const dropOk = actualDropPct <= dropLimitPct;
    const pass = ampacityOk && dropOk;

    const failReason = !ampacityOk
      ? `Load (${ib.toFixed(1)}A) exceeds single-cable / breaker rating: use parallel conductors, armoured XLPE, or 3-phase feed`
      : !dropOk
        ? `Voltage drop (${actualDropPct.toFixed(2)}%) exceeds ${dropLimitPct}% BS 7671 limit`
        : null;

    const apparentPowerVa = phase === '1p' ? ib * voltage : Math.sqrt(3) * ib * voltage;
    const curve =
      circuitType === 'lighting'
        ? 'Type B'
        : apparentPowerVa >= 4000 || phase === '3p'
          ? 'Type C'
          : 'Type B';

    return {
      voltage,
      ib,
      mcb,
      breakerType: mcb > 125 ? 'MCCB' : 'MCB',
      breakerExceedsRange,
      curve,
      chosen,
      izChosen,
      actualDropV,
      actualDropPct,
      dropLimitPct,
      upsizedForDrop: pass && upsizedForDrop,
      ampacityOk,
      dropOk,
      pass,
      failReason,
      // BS 7671 Table 54.7: S <= 16 -> S; 16 < S <= 35 -> 16; S > 35 -> next standard conductor >= S/2
      earthMm2:
        chosen.mm2 <= 16
          ? chosen.mm2
          : chosen.mm2 <= 35
            ? 16
            : (COPPER_CABLES.find((c) => c.mm2 >= chosen.mm2 / 2)?.mm2 ?? Math.ceil(chosen.mm2 / 2)),
    };
  }, [phase, inputMode, loadWatts, loadAmps, lengthM, method, circuitType, powerFactor]);

  const specText = [
    tx('BLU Electrical Cable & Breaker Sizing (Sri Lanka {0}V {1})', [calc.voltage, phase === '1p' ? tx('1-Phase') : tx('3-Phase')]),
    tx('Design Current (Ib): {0} A | Run Length: {1} m | Method: {2}', [calc.ib.toFixed(1), lengthM, method]),
    calc.ampacityOk
      ? `Recommended Breaker (In): ${calc.mcb}A ${calc.curve} ${phase === '1p' ? 'SP/DP' : 'TP/TPN'} ${calc.breakerType}`
      : `WARNING: Load ${calc.ib.toFixed(1)}A exceeds max table rating (parallel feed / busbar required)`,
    tx('Copper PVC Cable: {0} mm² (Iz = {1}A) | Earth CPC: {2} mm²', [calc.chosen.mm2, calc.izChosen, calc.earthMm2]),
    tx('Voltage Drop: {0}V ({1}% vs {2}% limit - {3})', [calc.actualDropV.toFixed(2), calc.actualDropPct.toFixed(2), calc.dropLimitPct, calc.pass ? 'PASS' : 'FAIL']),
    tx('Recommended Conduit: {0} mm PVC', [calc.chosen.conduitMm]),
    `Generated with BLU Trade Toolkit (blu.lk/tools/wire-sizing)`,
  ].join('\n');

  function copySpec() {
    navigator.clipboard?.writeText(specText).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <ToolShell
      title={tx('Wire Gauge, MCB & Voltage Drop Sizer')}
      subtitle={tx('IET BS 7671 copper cable, breaker, conduit, and voltage-drop reference for Sri Lanka 230V 1-Phase & 400V 3-Phase circuits.')}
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
            {tx('WhatsApp')}
          </a>
          <Button variant="charcoal" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            {tx('Print / PDF')}
          </Button>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Controls */}
        <div className="space-y-5 rounded-panel border border-blu-border bg-blu-surface p-6 lg:col-span-5">
          <div>
            <p className="mb-2 text-sm font-semibold text-blu-ink">{tx('Supply System (Sri Lanka CEB / LECO)')}</p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['1p', 'Single-Phase (230V)'],
                  ['3p', 'Three-Phase (400V)'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPhase(id)}
                  className={`min-h-[46px] rounded-control border px-3 py-2 text-sm font-semibold transition ${
                    phase === id
                      ? 'border-blu-electric bg-blu-electric text-white'
                      : 'border-blu-borderStrong bg-blu-warm text-blu-ink hover:border-blu-charcoal'
                  }`}
                >
                  {tx(label)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="wire-load-input" className="text-sm font-semibold text-blu-ink">
                {tx('Circuit Load')}
              </label>
              <div className="inline-flex rounded-full border border-blu-border bg-blu-warm p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setInputMode('watts')}
                  className={`rounded-full px-3 py-1 font-semibold ${
                    inputMode === 'watts' ? 'bg-blu-charcoal text-white' : 'text-blu-inkSecondary'
                  }`}
                >
                  {tx('Watts (W)')}
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode('amps')}
                  className={`rounded-full px-3 py-1 font-semibold ${
                    inputMode === 'amps' ? 'bg-blu-charcoal text-white' : 'text-blu-inkSecondary'
                  }`}
                >
                  {tx('Amps (A)')}
                </button>
              </div>
            </div>
            {inputMode === 'watts' ? (
              <input
                id="wire-load-input"
                type="number"
                min={50}
                max={120000}
                step={50}
                value={loadWatts}
                onChange={(e) => setLoadWatts(Math.max(0, Number(e.target.value) || 0))}
                className="blu-input tabular-nums"
              />
            ) : (
              <input
                id="wire-load-input"
                type="number"
                min={1}
                max={400}
                step={1}
                value={loadAmps}
                onChange={(e) => setLoadAmps(Math.max(0, Number(e.target.value) || 0))}
                className="blu-input tabular-nums"
              />
            )}
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[
                { label: tx('12,000 BTU AC (1.2kW)'), w: 1200, p: '1p' as const },
                { label: tx('Water Heater (3.5kW)'), w: 3500, p: '1p' as const },
                { label: tx('EV Charger (7.4kW)'), w: 7400, p: '1p' as const },
                { label: tx('3-Ph Sub-DB (22kW)'), w: 22000, p: '3p' as const },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setPhase(preset.p);
                    setInputMode('watts');
                    setLoadWatts(preset.w);
                  }}
                  className="rounded-full bg-blu-warm px-3 py-1 text-xs font-medium text-blu-inkSecondary hover:bg-blu-charcoal hover:text-white"
                >
                  {tx(preset.label)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="wire-length-input" className="mb-1.5 block text-sm font-semibold text-blu-ink">
                {tx('Cable Run Length (m)')}
              </label>
              <input
                id="wire-length-input"
                type="number"
                min={1}
                max={500}
                value={lengthM}
                onChange={(e) => setLengthM(Math.max(1, Number(e.target.value) || 1))}
                className="blu-input tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="wire-pf-input" className="mb-1.5 block text-sm font-semibold text-blu-ink">
                {tx('Power Factor')}
              </label>
              <input
                id="wire-pf-input"
                type="number"
                min={0.5}
                max={1}
                step={0.05}
                value={powerFactor}
                onChange={(e) => setPowerFactor(Math.max(0.5, Math.min(1, Number(e.target.value) || 0.9)))}
                className="blu-input tabular-nums"
              />
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-blu-ink">{tx('Installation Method')}</p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['conduit', 'PVC Conduit'],
                  ['clipped', 'Clipped Direct'],
                  ['trunking', 'Trunking'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMethod(id)}
                  className={`min-h-[42px] rounded-control border px-2.5 py-2 text-xs font-semibold transition ${
                    method === id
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
            <p className="mb-2 text-sm font-semibold text-blu-ink">{tx('Circuit Classification')}</p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['power', 'Power / Sockets (5% max drop)'],
                  ['lighting', 'Lighting (3% max drop)'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setCircuitType(id)}
                  className={`min-h-[44px] rounded-control border px-3 py-2 text-xs font-semibold transition ${
                    circuitType === id
                      ? 'border-blu-charcoal bg-blu-charcoal text-white'
                      : 'border-blu-border bg-blu-warm text-blu-inkSecondary hover:text-blu-ink'
                  }`}
                >
                  {tx(label)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Live Output Spec Sheet */}
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-panel border border-white/10 bg-blu-charcoal p-6 text-white sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-blu-sky">
                <Cable className="h-4 w-4 text-blu-electric" />
                {tx('Recommended Copper PVC Sizing ({0})', [phase === '1p' ? tx('2 Loaded Cores') : tx('3 Loaded Cores')])}
              </div>
              {calc.pass ? (
                <Badge variant="qualification">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {tx('BS 7671 PASS (Ib ≤ In ≤ Iz)')}
                </Badge>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/40 bg-rose-500/20 px-3 py-1 text-xs font-bold text-rose-200">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  {tx('BS 7671 FAIL: Redesign Required')}
                </span>
              )}
            </div>

            {calc.failReason && (
              <div className="mt-4 rounded-control border border-rose-400/35 bg-rose-500/15 px-4 py-3 text-xs font-semibold text-rose-200">
                {calc.failReason}
              </div>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-card border border-white/12 bg-blu-charcoal2 p-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-blu-darkMuted">
                  {tx('Copper Cable Size')}
                </p>
                <p
                  className={`mt-2 font-display text-4xl font-extrabold tabular-nums ${
                    calc.ampacityOk ? 'text-white' : 'text-rose-400'
                  }`}
                >
                  {calc.ampacityOk ? calc.chosen.mm2 : `>${calc.chosen.mm2}`}{' '}
                  <span className="text-lg text-blu-sky">{tx('mm²')}</span>
                </p>
                <p className="mt-1 text-xs text-blu-darkSecondary">
                  {tx('Earth CPC: {0} mm² · Iz {1}A', [calc.earthMm2, calc.izChosen])}
                </p>
              </div>

              <div className="rounded-card border border-white/12 bg-blu-charcoal2 p-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-blu-darkMuted">
                  {tx('Breaker ({0})', [calc.breakerType])}
                </p>
                <p
                  className={`mt-2 font-display text-4xl font-extrabold tabular-nums ${
                    calc.ampacityOk ? 'text-white' : 'text-rose-400'
                  }`}
                >
                  {calc.breakerExceedsRange ? `>250` : calc.mcb}{' '}
                  <span className="text-lg text-blu-sky">A</span>
                </p>
                <p className="mt-1 text-xs text-blu-darkSecondary">
                  {calc.curve} · {phase === '1p' ? tx('SP / DP') : tx('TP / TPN')}
                </p>
              </div>

              <div className="rounded-card border border-white/12 bg-blu-charcoal2 p-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-blu-darkMuted">
                  {tx('Voltage Drop')}
                </p>
                <p
                  className={`mt-2 font-display text-4xl font-extrabold tabular-nums ${
                    calc.dropOk ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {calc.actualDropPct.toFixed(2)}
                  <span className="text-lg">%</span>
                </p>
                <p className="mt-1 text-xs text-blu-darkSecondary tabular-nums">
                  {tx('{0}V of {1}V (max {2}%)', [calc.actualDropV.toFixed(2), calc.voltage, calc.dropLimitPct])}
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 rounded-card border border-white/10 bg-white/[0.03] p-4 text-sm sm:grid-cols-3">
              <div>
                <span className="text-xs text-blu-darkMuted">{tx('Design Current (Ib)')}</span>
                <p className="mt-0.5 font-mono font-bold text-white tabular-nums">
                  {calc.ib.toFixed(2)} A
                </p>
              </div>
              <div>
                <span className="text-xs text-blu-darkMuted">{tx('Suggested PVC Conduit')}</span>
                <p className="mt-0.5 font-mono font-bold text-white tabular-nums">
                  {tx('{0} mm Heavy Gauge', [calc.chosen.conduitMm])}
                </p>
              </div>
              <div>
                <span className="text-xs text-blu-darkMuted">{tx('RCD / RCCB Pairing')}</span>
                <p className="mt-0.5 font-mono font-bold text-white">{tx('30mA Type A / AC')}</p>
              </div>
            </div>

            {calc.upsizedForDrop && (
              <p className="mt-4 inline-flex items-center gap-2 rounded-control bg-blu-electric/15 px-3.5 py-2 text-xs font-semibold text-blu-sky">
                <Zap className="h-3.5 w-3.5 shrink-0" />
                {tx('Cable automatically upsized to {0} mm² to keep {1}m voltage drop under {2}%.', [calc.chosen.mm2, lengthM, calc.dropLimitPct])}
              </p>
            )}
          </div>

          <div className="flex items-start gap-3 rounded-panel border border-blu-border bg-blu-surface p-5 text-xs leading-relaxed text-blu-inkSecondary">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-blu-electric" />
            <p>
              {tx('Field reference based on 70°C thermoplastic copper PVC cables (IET BS 7671 Table 4D1A & 4D1B / Sri Lanka SLS guidelines) at 30°C ambient. Always apply grouping (Cg), ambient temperature (Ca, especially for roof spaces above 35°C in Sri Lanka), and thermal insulation derating factors before final commissioning.')}
            </p>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
