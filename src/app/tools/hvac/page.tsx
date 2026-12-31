'use client';

import { useMemo, useState } from 'react';
import { useT } from '@/lib/i18n';
import { Copy, Info, MessageCircle, Printer, Snowflake, Zap } from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface AcSpec {
  btu: number;
  tons: string;
  liquidPipe: string;
  gasPipe: string;
  cableMm2: string;
  mcb: string;
  avgInverterWatts: number;
  maxRunAmps: string;
}

const AC_UNITS: AcSpec[] = [
  { btu: 9000, tons: '0.75 Ton', liquidPipe: '1/4"', gasPipe: '3/8"', cableMm2: '2.5 mm²', mcb: '16A SP/DP', avgInverterWatts: 580, maxRunAmps: '4.2 A' },
  { btu: 12000, tons: '1.0 Ton', liquidPipe: '1/4"', gasPipe: '3/8"', cableMm2: '2.5 mm²', mcb: '20A SP/DP', avgInverterWatts: 760, maxRunAmps: '5.5 A' },
  { btu: 18000, tons: '1.5 Ton', liquidPipe: '1/4"', gasPipe: '1/2"', cableMm2: '2.5 mm²', mcb: '20A SP/DP', avgInverterWatts: 1120, maxRunAmps: '8.2 A' },
  { btu: 24000, tons: '2.0 Ton', liquidPipe: '3/8"', gasPipe: '5/8"', cableMm2: '4.0 mm²', mcb: '25A / 32A DP', avgInverterWatts: 1480, maxRunAmps: '10.8 A' },
  { btu: 30000, tons: '2.5 Ton', liquidPipe: '3/8"', gasPipe: '5/8"', cableMm2: '4.0 mm²', mcb: '32A DP', avgInverterWatts: 1900, maxRunAmps: '13.6 A' },
  { btu: 36000, tons: '3.0 Ton', liquidPipe: '3/8"', gasPipe: '5/8"', cableMm2: '6.0 mm²', mcb: '32A / 40A DP', avgInverterWatts: 2350, maxRunAmps: '16.5 A' },
];

export default function HvacSizerToolPage() {
  const tx = useT();
  const [unit, setUnit] = useState<'ft' | 'm'>('ft');
  const [length, setLength] = useState(14);
  const [width, setWidth] = useState(12);
  const [ceiling, setCeiling] = useState(10);
  const [exposure, setExposure] = useState<'shaded' | 'standard' | 'hot_roof'>('standard');
  const [roomUse, setRoomUse] = useState<'bedroom' | 'living' | 'office' | 'shop'>('bedroom');
  const [occupants, setOccupants] = useState(2);
  const [hoursPerDay, setHoursPerDay] = useState(8);
  const [tariffLkr, setTariffLkr] = useState(42);
  const [copied, setCopied] = useState(false);

  const calc = useMemo(() => {
    const lenFt = unit === 'ft' ? Math.max(4, length || 4) : Math.max(1.2, length || 1.2) * 3.28084;
    const widFt = unit === 'ft' ? Math.max(4, width || 4) : Math.max(1.2, width || 1.2) * 3.28084;
    const ceilFt = unit === 'ft' ? Math.max(7, ceiling || 9) : Math.max(2.1, ceiling || 2.8) * 3.28084;

    const areaSqft = lenFt * widFt;
    const areaSqm = areaSqft / 10.7639;
    const heightFactor = Math.max(0.95, ceilFt / 9.5);

    // Sri Lanka tropical base rule (~58 BTU/sq.ft at 32-34°C humid coastal ambient)
    let btu = areaSqft * 58 * heightFactor;

    if (exposure === 'shaded') btu *= 0.92;
    if (exposure === 'hot_roof') btu *= 1.18;

    if (roomUse === 'living') btu *= 1.08;
    if (roomUse === 'office') btu *= 1.12;
    if (roomUse === 'shop') btu *= 1.22;

    // Extra occupants beyond 2 add ~600 BTU/hr each
    btu += Math.max(0, (occupants || 1) - 2) * 600;

    const singleUnit = AC_UNITS.find((u) => u.btu >= btu) || null;
    const multiCount = singleUnit ? 1 : Math.ceil(btu / 24000);
    const chosen = singleUnit || AC_UNITS.find((u) => u.btu >= Math.ceil(btu / multiCount)) || AC_UNITS[3];

    const monthlyKwh = ((chosen.avgInverterWatts * multiCount) * Math.max(1, hoursPerDay) * 30) / 1000;
    const monthlyLkr = Math.round(monthlyKwh * Math.max(1, tariffLkr));
    const kwCooling = btu / 3412.14;

    return {
      areaSqft,
      areaSqm,
      btu: Math.round(btu),
      kwCooling,
      multiCount,
      chosen,
      monthlyKwh,
      monthlyLkr,
    };
  }, [unit, length, width, ceiling, exposure, roomUse, occupants, hoursPerDay, tariffLkr]);

  const specText = [
    `BLU Sri Lanka AC & HVAC Sizing Spec`,
    tx('Room Size: {0} sq.ft ({1} m²) | Exposure: {2}', [Math.round(calc.areaSqft), calc.areaSqm.toFixed(1), exposure.replace('_', ' ')]),
    tx('Estimated Heat Load: {0} BTU/hr ({1} kW)', [calc.btu.toLocaleString(), calc.kwCooling.toFixed(2)]),
    calc.multiCount > 1
      ? tx('Recommended Setup: {0} × {1} BTU Inverter Units', [calc.multiCount, calc.chosen.btu.toLocaleString()])
      : tx('Recommended AC: {0} BTU ({1}) Inverter Split', [calc.chosen.btu.toLocaleString(), calc.chosen.tons]),
    tx('Copper Lines (per unit): Liquid {0} / Suction {1} | Drain: 20mm PVC', [calc.chosen.liquidPipe, calc.chosen.gasPipe]),
    tx('Electrical Feed (per unit): {0} Copper + {1} Isolator', [calc.chosen.cableMm2, calc.chosen.mcb]),
    tx('Est. Running Cost ({0} hrs/day @ LKR {1}/kWh): ~LKR {2}/month ({3} kWh)', [
      hoursPerDay,
      tariffLkr,
      calc.monthlyLkr.toLocaleString(),
      calc.monthlyKwh.toFixed(0),
    ]),
    'Generated via BLU Trade Toolkit (blu.lk/tools/hvac)',
  ].join('\n');

  function copySpec() {
    navigator.clipboard?.writeText(specText).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <ToolShell
      title={tx('AC BTU, Copper Pipe & Breaker Sizer')}
      subtitle={tx('Size Inverter split air conditioners for Sri Lanka’s tropical climate with copper line specs, MCB/cable sizing, and CEB running cost.')}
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
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-blu-ink">{tx('Room Dimensions')}</span>
            <div className="inline-flex rounded-full border border-blu-border bg-blu-warm p-0.5 text-xs">
              {(
                [
                  ['ft', 'Feet (ft)'],
                  ['m', 'Metres (m)'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    if (unit === id) return;
                    const factor = id === 'm' ? 0.3048 : 3.28084;
                    setLength(Number((length * factor).toFixed(1)));
                    setWidth(Number((width * factor).toFixed(1)));
                    setCeiling(Number((ceiling * factor).toFixed(1)));
                    setUnit(id);
                  }}
                  className={`rounded-full px-3 py-1 font-semibold transition-colors ${
                    unit === id ? 'bg-blu-charcoal text-white' : 'text-blu-inkSecondary'
                  }`}
                >
                  {tx(label)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="hvac-len" className="text-xs font-semibold text-blu-ink">
                {tx('Length ({0})', [unit])}
              </label>
              <input
                id="hvac-len"
                type="number"
                min={1}
                step="any"
                value={length}
                onChange={(e) => setLength(Math.max(0, Number(e.target.value) || 0))}
                className="blu-input mt-1 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="hvac-wid" className="text-xs font-semibold text-blu-ink">
                {tx('Width ({0})', [unit])}
              </label>
              <input
                id="hvac-wid"
                type="number"
                min={1}
                step="any"
                value={width}
                onChange={(e) => setWidth(Math.max(0, Number(e.target.value) || 0))}
                className="blu-input mt-1 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="hvac-ceil" className="text-xs font-semibold text-blu-ink">
                {tx('Ceiling ({0})', [unit])}
              </label>
              <input
                id="hvac-ceil"
                type="number"
                min={1}
                step="any"
                value={ceiling}
                onChange={(e) => setCeiling(Math.max(0, Number(e.target.value) || 0))}
                className="blu-input mt-1 tabular-nums"
              />
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-blu-ink">{tx('Sun & Roof Heat Exposure')}</p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['shaded', 'Shaded / Ground'],
                  ['standard', 'Standard Room'],
                  ['hot_roof', 'Top Floor / West Sun'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setExposure(id)}
                  className={`min-h-[44px] rounded-control border px-2 py-2 text-xs font-semibold transition-colors ${
                    exposure === id
                      ? 'border-blu-electric bg-blu-electric text-white'
                      : 'border-blu-border bg-blu-warm text-blu-inkSecondary hover:text-blu-ink'
                  }`}
                >
                  {tx(label)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-blu-ink">{tx('Space Usage')}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(
                [
                  ['bedroom', 'Bedroom'],
                  ['living', 'Living / Hall'],
                  ['office', 'Office'],
                  ['shop', 'Shop / Salon'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setRoomUse(id)}
                  className={`min-h-[40px] rounded-control border px-2.5 py-2 text-xs font-semibold transition-colors ${
                    roomUse === id
                      ? 'border-blu-charcoal bg-blu-charcoal text-white'
                      : 'border-blu-border bg-blu-warm text-blu-inkSecondary hover:text-blu-ink'
                  }`}
                >
                  {tx(label)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="hvac-occ" className="text-xs font-semibold text-blu-ink">
                {tx('People')}
              </label>
              <input
                id="hvac-occ"
                type="number"
                min={1}
                max={60}
                value={occupants}
                onChange={(e) => setOccupants(Math.max(1, Number(e.target.value) || 1))}
                className="blu-input mt-1 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="hvac-hrs" className="text-xs font-semibold text-blu-ink">
                {tx('Hours / Day')}
              </label>
              <input
                id="hvac-hrs"
                type="number"
                min={1}
                max={24}
                value={hoursPerDay}
                onChange={(e) => setHoursPerDay(Math.max(1, Math.min(24, Number(e.target.value) || 1)))}
                className="blu-input mt-1 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="hvac-tariff" className="text-xs font-semibold text-blu-ink">
                {tx('LKR / kWh')}
              </label>
              <input
                id="hvac-tariff"
                type="number"
                min={1}
                value={tariffLkr}
                onChange={(e) => setTariffLkr(Math.max(1, Number(e.target.value) || 1))}
                className="blu-input mt-1 tabular-nums"
              />
            </div>
          </div>
        </div>

        {/* Right Live Engineering Output */}
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-panel border border-white/10 bg-blu-charcoal p-6 text-white sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-blu-sky">
                <Snowflake className="h-4 w-4 text-blu-electric" aria-hidden="true" />
                {tx('Recommended Inverter AC Specification')}
              </span>
              <Badge variant="qualification">
                {tx('{0} sq.ft ({1} m²)', [Math.round(calc.areaSqft), calc.areaSqm.toFixed(1)])}
              </Badge>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-card border border-white/12 bg-blu-charcoal2 p-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-blu-darkMuted">
                  {tx('AC Capacity')}
                </p>
                <p className="mt-2 font-display text-3xl font-extrabold text-white tabular-nums sm:text-4xl">
                  {calc.multiCount > 1 ? `${calc.multiCount}× ` : ''}
                  {(calc.chosen.btu / 1000).toFixed(0)}k
                  <span className="ml-1 text-base text-blu-sky">BTU</span>
                </p>
                <p className="mt-1 text-xs text-blu-darkSecondary tabular-nums">
                  {calc.chosen.tons} · {tx('Load {0} BTU/hr', [calc.btu.toLocaleString()])}
                </p>
              </div>

              <div className="rounded-card border border-white/12 bg-blu-charcoal2 p-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-blu-darkMuted">
                  {tx('Copper Piping')}
                </p>
                <p className="mt-2 font-display text-3xl font-extrabold text-white tabular-nums">
                  {calc.chosen.liquidPipe} <span className="text-lg text-blu-sky">+</span> {calc.chosen.gasPipe}
                </p>
                <p className="mt-1 text-xs text-blu-darkSecondary">
                  {tx('Liquid / Suction · 20mm PVC Drain')}
                </p>
              </div>

              <div className="rounded-card border border-white/12 bg-blu-charcoal2 p-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-blu-darkMuted">
                  {tx('Isolator & Wire')}
                </p>
                <p className="mt-2 font-display text-3xl font-extrabold text-emerald-400 tabular-nums">
                  {calc.chosen.cableMm2}
                </p>
                <p className="mt-1 text-xs text-blu-darkSecondary">
                  {calc.chosen.mcb} · ~{calc.chosen.maxRunAmps}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-card border border-white/10 bg-white/[0.04] p-5">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blu-darkMuted">
                  <Zap className="h-3.5 w-3.5 text-blu-sky" aria-hidden="true" />
                  {tx('Estimated Monthly Electricity ({0} hrs/day Inverter)', [hoursPerDay])}
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-white tabular-nums">
                  {tx('LKR {0} / month', [calc.monthlyLkr.toLocaleString()])}
                </p>
              </div>
              <div className="text-right text-xs text-blu-darkSecondary tabular-nums">
                <p className="font-semibold text-white">{tx('~{0} kWh / month', [calc.monthlyKwh.toFixed(0)])}</p>
                <p>{tx('Avg inverter duty ~{0}W', [calc.chosen.avgInverterWatts * calc.multiCount])}</p>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-panel border border-blu-border bg-blu-surface p-5 text-xs leading-relaxed text-blu-inkSecondary">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-blu-electric" aria-hidden="true" />
            <p>
              {tx('Field sizing reference calibrated for Sri Lankan tropical conditions (32–35°C ambient, 75%+ RH). Always confirm outdoor condenser airflow clearance, exact manufacturer pipe specs for R32/R410A units, and dedicated 30mA RCCB circuit protection before commissioning.')}
            </p>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
