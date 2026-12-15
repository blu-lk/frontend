'use client';

import { useMemo, useState } from 'react';
import { Cable, CheckCircle2, Copy, Info, Printer, ShieldAlert, Zap } from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface CableSpec {
  mm2: number;
  ampConduit: number;
  ampClipped: number;
  ampTrunking: number;
  mvPerAm1P: number; // mV/A/m single-phase copper PVC (BS 7671 Table 4D1B reference)
  mvPerAm3P: number; // mV/A/m three-phase copper PVC
  conduitMm: number;
}

const COPPER_CABLES: CableSpec[] = [
  { mm2: 1.5, ampConduit: 17.5, ampClipped: 20, ampTrunking: 17.5, mvPerAm1P: 29, mvPerAm3P: 25, conduitMm: 20 },
  { mm2: 2.5, ampConduit: 24, ampClipped: 27, ampTrunking: 24, mvPerAm1P: 18, mvPerAm3P: 15, conduitMm: 20 },
  { mm2: 4, ampConduit: 32, ampClipped: 37, ampTrunking: 32, mvPerAm1P: 11, mvPerAm3P: 9.5, conduitMm: 20 },
  { mm2: 6, ampConduit: 41, ampClipped: 47, ampTrunking: 41, mvPerAm1P: 7.3, mvPerAm3P: 6.4, conduitMm: 25 },
  { mm2: 10, ampConduit: 57, ampClipped: 65, ampTrunking: 57, mvPerAm1P: 4.4, mvPerAm3P: 3.8, conduitMm: 25 },
  { mm2: 16, ampConduit: 76, ampClipped: 87, ampTrunking: 76, mvPerAm1P: 2.8, mvPerAm3P: 2.4, conduitMm: 32 },
  { mm2: 25, ampConduit: 101, ampClipped: 114, ampTrunking: 101, mvPerAm1P: 1.75, mvPerAm3P: 1.5, conduitMm: 32 },
  { mm2: 35, ampConduit: 125, ampClipped: 141, ampTrunking: 125, mvPerAm1P: 1.25, mvPerAm3P: 1.1, conduitMm: 40 },
  { mm2: 50, ampConduit: 151, ampClipped: 182, ampTrunking: 151, mvPerAm1P: 0.93, mvPerAm3P: 0.81, conduitMm: 50 },
];

const STANDARD_MCBS = [6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125];

export default function WireSizingToolPage() {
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
    const pf = Math.max(0.5, Math.min(1, powerFactor || 0.9));
    const ib =
      inputMode === 'amps'
        ? Math.max(0.5, loadAmps || 0)
        : phase === '1p'
          ? (loadWatts || 0) / (voltage * pf)
          : (loadWatts || 0) / (Math.sqrt(3) * voltage * pf);

    const mcb = STANDARD_MCBS.find((r) => r >= ib) ?? 125;
    const dropLimitPct = circuitType === 'lighting' ? 3 : 5;
    const dropLimitV = (voltage * dropLimitPct) / 100;

    // Pick smallest copper cable that satisfies BOTH Iz >= In (MCB) AND voltage drop <= limit.
    let chosen = COPPER_CABLES[COPPER_CABLES.length - 1];
    let upsizedForDrop = false;
    let firstAmpCable: CableSpec | null = null;

    for (const c of COPPER_CABLES) {
      const iz = method === 'clipped' ? c.ampClipped : method === 'trunking' ? c.ampTrunking : c.ampConduit;
      if (iz < mcb) continue;
      if (!firstAmpCable) firstAmpCable = c;
      const mv = phase === '1p' ? c.mvPerAm1P : c.mvPerAm3P;
      const vDrop = (mv * ib * lengthM) / 1000;
      if (vDrop <= dropLimitV) {
        chosen = c;
        upsizedForDrop = Boolean(firstAmpCable && c.mm2 > firstAmpCable.mm2);
        break;
      }
    }

    const mvChosen = phase === '1p' ? chosen.mvPerAm1P : chosen.mvPerAm3P;
    const actualDropV = (mvChosen * ib * lengthM) / 1000;
    const actualDropPct = (actualDropV / voltage) * 100;
    const izChosen =
      method === 'clipped'
        ? chosen.ampClipped
        : method === 'trunking'
          ? chosen.ampTrunking
          : chosen.ampConduit;
    const pass = actualDropPct <= dropLimitPct && izChosen >= mcb;

    return {
      voltage,
      ib,
      mcb,
      curve: circuitType === 'lighting' ? 'Type B' : loadWatts >= 4000 || phase === '3p' ? 'Type C' : 'Type B',
      chosen,
      izChosen,
      actualDropV,
      actualDropPct,
      dropLimitPct,
      upsizedForDrop,
      pass,
      earthMm2: chosen.mm2 <= 16 ? chosen.mm2 : Math.max(16, Math.ceil(chosen.mm2 / 2)),
    };
  }, [phase, inputMode, loadWatts, loadAmps, lengthM, method, circuitType, powerFactor]);

  function copySpec() {
    const lines = [
      `Blu Electrical Cable & MCB Sizing (Sri Lanka ${calc.voltage}V ${phase === '1p' ? '1-Phase' : '3-Phase'})`,
      `Design Current (Ib): ${calc.ib.toFixed(1)} A | Run Length: ${lengthM} m`,
      `Recommended Breaker: ${calc.mcb}A ${calc.curve} ${phase === '1p' ? 'SP/DP MCB' : 'TP/TPN MCB'}`,
      `Copper PVC Cable: ${calc.chosen.mm2} mm² (Iz = ${calc.izChosen}A) | Earth: ${calc.earthMm2} mm²`,
      `Voltage Drop: ${calc.actualDropV.toFixed(2)}V (${calc.actualDropPct.toFixed(2)}% vs ${calc.dropLimitPct}% limit - ${calc.pass ? 'PASS' : 'CHECK'})`,
      `Recommended Conduit: ${calc.chosen.conduitMm} mm PVC`,
      `Generated with Blu Trade Toolkit (blu.lk/tools/wire-sizing)`,
    ].join('\n');
    navigator.clipboard?.writeText(lines).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <ToolShell
      title="Wire Gauge, MCB & Voltage Drop Sizer"
      subtitle="IET BS 7671 copper cable, breaker, conduit, and voltage-drop reference for Sri Lanka 230V 1-Phase & 400V 3-Phase circuits."
      actions={
        <>
          <Button variant="outline" size="sm" onClick={copySpec}>
            <Copy className="h-4 w-4" />
            {copied ? 'Copied Spec' : 'Copy Spec'}
          </Button>
          <Button variant="charcoal" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print / PDF
          </Button>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Controls */}
        <div className="space-y-5 rounded-panel border border-blu-border bg-blu-surface p-6 lg:col-span-5">
          <div>
            <p className="mb-2 text-sm font-semibold text-blu-ink">Supply System (Sri Lanka CEB / LECO)</p>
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
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-semibold text-blu-ink">Circuit Load</label>
              <div className="inline-flex rounded-full border border-blu-border bg-blu-warm p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setInputMode('watts')}
                  className={`rounded-full px-3 py-1 font-semibold ${
                    inputMode === 'watts' ? 'bg-blu-charcoal text-white' : 'text-blu-inkSecondary'
                  }`}
                >
                  Watts (W)
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode('amps')}
                  className={`rounded-full px-3 py-1 font-semibold ${
                    inputMode === 'amps' ? 'bg-blu-charcoal text-white' : 'text-blu-inkSecondary'
                  }`}
                >
                  Amps (A)
                </button>
              </div>
            </div>
            {inputMode === 'watts' ? (
              <input
                type="number"
                min={50}
                max={80000}
                step={50}
                value={loadWatts}
                onChange={(e) => setLoadWatts(Number(e.target.value) || 0)}
                className="blu-input tabular-nums"
              />
            ) : (
              <input
                type="number"
                min={1}
                max={125}
                step={1}
                value={loadAmps}
                onChange={(e) => setLoadAmps(Number(e.target.value) || 0)}
                className="blu-input tabular-nums"
              />
            )}
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[
                { label: '12,000 BTU AC (1.2kW)', w: 1200, p: '1p' as const },
                { label: 'Water Heater (3.5kW)', w: 3500, p: '1p' as const },
                { label: 'EV Charger (7.4kW)', w: 7400, p: '1p' as const },
                { label: '3-Ph Sub-DB (22kW)', w: 22000, p: '3p' as const },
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
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-blu-ink">
                Cable Run Length (m)
              </label>
              <input
                type="number"
                min={1}
                max={250}
                value={lengthM}
                onChange={(e) => setLengthM(Math.max(1, Number(e.target.value) || 1))}
                className="blu-input tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-blu-ink">
                Power Factor
              </label>
              <input
                type="number"
                min={0.6}
                max={1}
                step={0.05}
                value={powerFactor}
                onChange={(e) => setPowerFactor(Number(e.target.value) || 0.9)}
                className="blu-input tabular-nums"
              />
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-blu-ink">Installation Method</p>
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
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-blu-ink">Circuit Classification</p>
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
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Live Output Spec Sheet */}
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-panel border border-white/10 bg-blu-charcoal p-6 text-white sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#60A5FA]">
                <Cable className="h-4 w-4 text-blu-electric" />
                Recommended Copper PVC Sizing
              </div>
              <Badge variant={calc.pass ? 'qualification' : 'selfDeclared'}>
                {calc.pass ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    BS 7671 Voltage Drop PASS
                  </>
                ) : (
                  <>
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Check Long Run / Parallel Feed
                  </>
                )}
              </Badge>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-card border border-white/12 bg-blu-charcoal2 p-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-blu-darkMuted">
                  Copper Cable Size
                </p>
                <p className="mt-2 font-display text-4xl font-extrabold text-white tabular-nums">
                  {calc.chosen.mm2} <span className="text-lg text-[#60A5FA]">mm²</span>
                </p>
                <p className="mt-1 text-xs text-blu-darkSecondary">
                  Earth CPC: {calc.earthMm2} mm² · Iz {calc.izChosen}A
                </p>
              </div>

              <div className="rounded-card border border-white/12 bg-blu-charcoal2 p-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-blu-darkMuted">
                  Breaker (MCB / MCCB)
                </p>
                <p className="mt-2 font-display text-4xl font-extrabold text-white tabular-nums">
                  {calc.mcb} <span className="text-lg text-[#60A5FA]">A</span>
                </p>
                <p className="mt-1 text-xs text-blu-darkSecondary">
                  {calc.curve} · {phase === '1p' ? 'SP / DP' : 'TP / TPN'}
                </p>
              </div>

              <div className="rounded-card border border-white/12 bg-blu-charcoal2 p-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-blu-darkMuted">
                  Voltage Drop
                </p>
                <p className="mt-2 font-display text-4xl font-extrabold text-emerald-400 tabular-nums">
                  {calc.actualDropPct.toFixed(2)}
                  <span className="text-lg">%</span>
                </p>
                <p className="mt-1 text-xs text-blu-darkSecondary tabular-nums">
                  {calc.actualDropV.toFixed(2)}V of {calc.voltage}V (max {calc.dropLimitPct}%)
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 rounded-card border border-white/10 bg-white/[0.03] p-4 text-sm sm:grid-cols-3">
              <div>
                <span className="text-xs text-blu-darkMuted">Design Current (Ib)</span>
                <p className="mt-0.5 font-mono font-bold text-white tabular-nums">
                  {calc.ib.toFixed(2)} A
                </p>
              </div>
              <div>
                <span className="text-xs text-blu-darkMuted">Suggested PVC Conduit</span>
                <p className="mt-0.5 font-mono font-bold text-white tabular-nums">
                  {calc.chosen.conduitMm} mm Heavy Gauge
                </p>
              </div>
              <div>
                <span className="text-xs text-blu-darkMuted">RCD / RCCB Pairing</span>
                <p className="mt-0.5 font-mono font-bold text-white">30mA Type A / AC</p>
              </div>
            </div>

            {calc.upsizedForDrop && (
              <p className="mt-4 inline-flex items-center gap-2 rounded-control bg-blu-electric/15 px-3.5 py-2 text-xs font-semibold text-[#93B5FF]">
                <Zap className="h-3.5 w-3.5 shrink-0" />
                Cable automatically upsized to {calc.chosen.mm2} mm² to keep {lengthM}m voltage drop
                under {calc.dropLimitPct}%.
              </p>
            )}
          </div>

          <div className="flex items-start gap-3 rounded-panel border border-blu-border bg-blu-surface p-5 text-xs leading-relaxed text-blu-inkSecondary">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-blu-electric" />
            <p>
              Field reference based on 70°C thermoplastic copper PVC cables (IET BS 7671 / Sri Lanka
              SLS guidelines) at 30°C ambient. Always apply grouping (Cg), ambient temperature (Ca,
              especially for roof spaces above 35°C in Sri Lanka), and thermal insulation derating
              factors before final commissioning.
            </p>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
