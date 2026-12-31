'use client';

import { useMemo, useState } from 'react';
import { useT } from '@/lib/i18n';
import { BatteryCharging, Copy, Info, MessageCircle, Printer, Sun } from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

const IRRADIANCE_ZONES = [
  { id: 'western', label: 'Colombo / Western & Southern (4.3 PSH)', psh: 4.3 },
  { id: 'dry', label: 'Dry Zone / North & East (4.7 PSH)', psh: 4.7 },
  { id: 'hill', label: 'Central / Hill Country (3.9 PSH)', psh: 3.9 },
];

export default function SolarSizerToolPage() {
  const tx = useT();
  const [monthlyUnits, setMonthlyUnits] = useState(350);
  const [zoneId, setZoneId] = useState('western');
  const [panelWatts, setPanelWatts] = useState(585);
  const [systemType, setSystemType] = useState<'grid' | 'hybrid'>('grid');
  const [batteryKwh, setBatteryKwh] = useState(10);
  const [performanceRatio, setPerformanceRatio] = useState(0.82);
  const [copied, setCopied] = useState(false);

  const calc = useMemo(() => {
    const zone = IRRADIANCE_ZONES.find((z) => z.id === zoneId) || IRRADIANCE_ZONES[0];
    const kwhPerKwpPerMonth = zone.psh * 30 * performanceRatio;
    const rawKwp = Math.max(1, (monthlyUnits || 0) / kwhPerKwpPerMonth);
    const panelCount = Math.max(2, Math.ceil((rawKwp * 1000) / panelWatts));
    const actualKwp = (panelCount * panelWatts) / 1000;
    const estMonthlyKwh = Math.round(actualKwp * kwhPerKwpPerMonth);
    const areaPerPanel = panelWatts >= 640 ? 3.1 : panelWatts >= 580 ? 2.65 : 2.35;
    const roofSqm = Math.ceil(panelCount * areaPerPanel);
    const roofSqft = Math.ceil(roofSqm * 10.764);

    // Standard inverter step sizing
    const inverterSteps = [3, 5, 6, 8, 10, 12, 15, 20, 25, 30, 50];
    const inverterKw = inverterSteps.find((s) => s >= actualKwp * 0.92) ?? Math.ceil(actualKwp);
    const needsThreePhase = inverterKw > 5;

    // Indicative Sri Lankan market band (LKR/kWp reference only)
    const basePerKwpLow = systemType === 'hybrid' ? 235000 : 175000;
    const basePerKwpHigh = systemType === 'hybrid' ? 295000 : 225000;
    const batteryAddon = systemType === 'hybrid' ? batteryKwh * 95000 : 0;
    const capexLow = Math.round((actualKwp * basePerKwpLow + batteryAddon) / 10000) * 10000;
    const capexHigh = Math.round((actualKwp * basePerKwpHigh + batteryAddon * 1.15) / 10000) * 10000;

    return {
      zone,
      panelCount,
      actualKwp,
      estMonthlyKwh,
      roofSqm,
      roofSqft,
      inverterKw,
      needsThreePhase,
      capexLow,
      capexHigh,
    };
  }, [monthlyUnits, zoneId, panelWatts, systemType, batteryKwh, performanceRatio]);

  const proposalText = [
    `BLU Sri Lanka Solar PV Preliminary Sizing`,
    tx('Target Usage: {0} kWh/month | Zone: {1}', [monthlyUnits, calc.zone.label]),
    tx('Recommended Array: {0} kWp ({1} × {2}W panels)', [calc.actualKwp.toFixed(2), calc.panelCount, panelWatts]),
    tx('Inverter: {0} kW {1} ({2})', [calc.inverterKw, systemType === 'hybrid' ? tx('Hybrid') : tx('Grid-Tied'), calc.needsThreePhase ? tx('3-Phase CEB/LECO') : tx('1-Phase CEB/LECO')]),
    ...(systemType === 'hybrid' ? [tx('Battery Storage: {0} kWh LiFePO4', [batteryKwh])] : []),
    tx('Estimated Generation: ~{0} kWh / month', [calc.estMonthlyKwh]),
    tx('Minimum Roof Area: ~{0} sq ft ({1} m²)', [calc.roofSqft, calc.roofSqm]),
    tx('Indicative Market Capex Band: LKR {0} - {1}', [calc.capexLow.toLocaleString(), calc.capexHigh.toLocaleString()]),
    `Prepared via BLU Trade Toolkit (blu.lk/tools/solar)`,
  ].join('\n');

  function copyProposal() {
    navigator.clipboard?.writeText(proposalText).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <ToolShell
      title={tx('Solar PV & CEB Net-Metering Sizer')}
      subtitle={tx('Size rooftop solar arrays, panel count, inverter phase requirements, roof area, and indicative LKR budgets for Sri Lanka.')}
      actions={
        <>
          <Button variant="outline" size="sm" onClick={copyProposal}>
            <Copy className="h-4 w-4" />
            {copied ? tx('Copied Summary') : tx('Copy Client Summary')}
          </Button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(proposalText)}`}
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
        {/* Left Inputs */}
        <div className="space-y-5 rounded-panel border border-blu-border bg-blu-surface p-6 lg:col-span-5">
          <div>
            <label htmlFor="solar-monthly-units" className="mb-1.5 block text-sm font-semibold text-blu-ink">
              {tx('Average Monthly CEB / LECO Usage (kWh Units)')}
            </label>
            <input
              id="solar-monthly-units"
              type="number"
              min={30}
              max={15000}
              step={10}
              value={monthlyUnits}
              onChange={(e) => setMonthlyUnits(Math.max(0, Number(e.target.value) || 0))}
              onBlur={() => setMonthlyUnits((v) => Math.max(30, v || 30))}
              className="blu-input tabular-nums"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[180, 350, 600, 1200, 2500].map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setMonthlyUnits(u)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    monthlyUnits === u
                      ? 'bg-blu-charcoal text-white'
                      : 'bg-blu-warm text-blu-inkSecondary hover:text-blu-ink'
                  }`}
                >
                  {tx('{0} units', [u])}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-blu-ink">{tx('Sri Lanka Climate / Sun Zone')}</p>
            <div className="space-y-2">
              {IRRADIANCE_ZONES.map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setZoneId(z.id)}
                  className={`flex min-h-[44px] w-full items-center justify-between rounded-control border px-4 py-2.5 text-left text-xs font-semibold transition ${
                    zoneId === z.id
                      ? 'border-blu-electric bg-blu-electricTint text-blu-electric'
                      : 'border-blu-border bg-blu-warm text-blu-inkSecondary hover:text-blu-ink'
                  }`}
                >
                  <span>{tx(z.label)}</span>
                  <span className="font-mono">{tx('{0} h/day', [z.psh])}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="mb-2 text-sm font-semibold text-blu-ink">{tx('System Architecture')}</p>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ['grid', 'Grid-Tied'],
                    ['hybrid', 'Hybrid'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSystemType(id)}
                    className={`min-h-[44px] rounded-control border text-xs font-semibold transition ${
                      systemType === id
                        ? 'border-blu-charcoal bg-blu-charcoal text-white'
                        : 'border-blu-border bg-blu-warm text-blu-inkSecondary'
                    }`}
                  >
                    {tx(label)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-blu-ink">{tx('Panel Wattage')}</p>
              <div className="grid grid-cols-2 gap-1.5">
                {[550, 585, 610, 660].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setPanelWatts(w)}
                    className={`min-h-[38px] rounded-control border text-xs font-semibold tabular-nums transition ${
                      panelWatts === w
                        ? 'border-blu-electric bg-blu-electric text-white'
                        : 'border-blu-border bg-blu-warm text-blu-inkSecondary'
                    }`}
                  >
                    {w}W
                  </button>
                ))}
              </div>
            </div>
          </div>

          {systemType === 'hybrid' && (
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-blu-ink">
                {tx('LiFePO4 Battery Capacity (kWh)')}
              </label>
              <div className="flex flex-wrap gap-2">
                {[5, 10, 15, 20].map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setBatteryKwh(k)}
                    className={`min-h-[40px] rounded-full px-4 text-xs font-semibold tabular-nums ${
                      batteryKwh === k
                        ? 'bg-blu-electric text-white'
                        : 'border border-blu-border bg-blu-warm text-blu-inkSecondary'
                    }`}
                  >
                    {tx('{0} kWh', [k])}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="solar-pr-range" className="mb-1.5 flex items-center justify-between text-sm font-semibold text-blu-ink">
              <span>{tx('System Efficiency / Shade Factor')}</span>
              <span className="font-mono text-xs text-blu-electric">
                {Math.round(performanceRatio * 100)}%
              </span>
            </label>
            <input
              id="solar-pr-range"
              type="range"
              aria-label={tx('System Efficiency / Shade Factor')}
              min={0.7}
              max={0.88}
              step={0.02}
              value={performanceRatio}
              onChange={(e) => setPerformanceRatio(Number(e.target.value))}
              className="w-full accent-blu-electric"
            />
          </div>
        </div>

        {/* Right Output Panel */}
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-panel border border-white/10 bg-blu-charcoal p-6 text-white sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-blu-sky">
                <Sun className="h-4 w-4 text-blu-electric" />
                {tx('Recommended Rooftop Solar Configuration')}
              </span>
              <Badge variant={calc.needsThreePhase ? 'identity' : 'qualification'}>
                {calc.needsThreePhase ? tx('3-Phase CEB / LECO Required (>5 kW)') : tx('1-Phase Eligible (≤5 kW)')}
              </Badge>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-card border border-white/12 bg-blu-charcoal2 p-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-blu-darkMuted">
                  {tx('Array Capacity')}
                </p>
                <p className="mt-2 font-display text-4xl font-extrabold text-white tabular-nums">
                  {calc.actualKwp.toFixed(2)} <span className="text-lg text-blu-sky">{tx('kWp')}</span>
                </p>
                <p className="mt-1 text-xs text-blu-darkSecondary tabular-nums">
                  {tx('{0} × {1}W panels', [calc.panelCount, panelWatts])}
                </p>
              </div>

              <div className="rounded-card border border-white/12 bg-blu-charcoal2 p-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-blu-darkMuted">
                  {tx('Est. Monthly Yield')}
                </p>
                <p className="mt-2 font-display text-4xl font-extrabold text-emerald-400 tabular-nums">
                  {calc.estMonthlyKwh}
                </p>
                <p className="mt-1 text-xs text-blu-darkSecondary">{tx('kWh units / month')}</p>
              </div>

              <div className="rounded-card border border-white/12 bg-blu-charcoal2 p-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-blu-darkMuted">
                  {tx('Inverter & Roof')}
                </p>
                <p className="mt-2 font-display text-4xl font-extrabold text-white tabular-nums">
                  {calc.inverterKw} <span className="text-lg text-blu-sky">{tx('kW')}</span>
                </p>
                <p className="mt-1 text-xs text-blu-darkSecondary tabular-nums">
                  {tx('~{0} sq ft ({1} m²)', [calc.roofSqft, calc.roofSqm])}
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-card border border-white/10 bg-white/[0.04] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blu-darkMuted">
                  <BatteryCharging className="h-4 w-4 text-blu-electric" />
                  {tx('Indicative Sri Lanka Installed Budget Band')}
                </span>
                <span className="font-mono text-xs text-blu-darkMuted">{tx('Non-binding estimate')}</span>
              </div>
              <p className="mt-2 font-display text-2xl font-extrabold text-white tabular-nums sm:text-3xl">
                {tx('LKR {0} - {1}', [calc.capexLow.toLocaleString(), calc.capexHigh.toLocaleString()])}
              </p>
              <p className="mt-1.5 text-xs text-blu-darkSecondary">
                {systemType === 'hybrid' ? tx('Includes solar panels, a {0} kW hybrid inverter, a {1} kWh LiFePO4 battery, mounting rail, DC/AC SPD protection, and standard earthing.', [calc.inverterKw, batteryKwh]) : tx('Includes solar panels, a {0} kW string inverter, mounting rail, DC/AC SPD protection, and standard earthing.', [calc.inverterKw])}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-panel border border-blu-border bg-blu-surface p-5 text-xs leading-relaxed text-blu-inkSecondary">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-blu-electric" />
            <p>
              {tx('Actual CEB / LECO net-metering or net-accounting approvals depend on local transformer capacity, roof orientation, shading analysis, and current PUCSL tariff schedules.')}
            </p>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
