'use client';

import { useState } from 'react';
import { useT } from '@/lib/i18n';
import { ToolShell } from '@/components/tools/ToolShell';

type CalcId =
  | 'paint'
  | 'tile'
  | 'concrete'
  | 'flooring'
  | 'electricity'
  | 'solar'
  | 'tank'
  | 'room'
  | 'bricks'
  | 'wallpaper'
  | 'cleaning'
  | 'moving'
  | 'renovation'
  | 'furniture'
  | 'labour'
  | 'garden';

/** English template and its values, translated when shown. */
type Phrase = [template: string, values: (string | number)[]];

const CALCS: {
  id: CalcId;
  name: string;
  desc: string;
  fields: { key: string; label: string; def: number }[];
  compute: (v: Record<string, number>) => { primary: Phrase; detail: Phrase };
}[] = [
  {
    id: 'paint',
    name: 'Paint Calculator',
    desc: 'Litres of paint from wall area, coats, coverage (m²/L) & waste %.',
    fields: [
      { key: 'area', label: 'Wall Area (m²)', def: 60 },
      { key: 'coats', label: 'Number of Coats', def: 2 },
      { key: 'coverage', label: 'Coverage (m² / Litre)', def: 10 },
      { key: 'waste', label: 'Waste Allowance (%)', def: 10 },
    ],
    compute: (v) => {
      const litres = ((v.area * v.coats) / Math.max(1, v.coverage)) * (1 + v.waste / 100);
      return { primary: ['{0} Litres', [litres.toFixed(1)]], detail: ['Recommended: {0} × 4L cans', [Math.ceil(litres / 4)]] };
    },
  },
  {
    id: 'tile',
    name: 'Tile Calculator',
    desc: 'Tile count from floor area, tile size (cm) and cutting waste %.',
    fields: [
      { key: 'area', label: 'Floor Area (m²)', def: 25 },
      { key: 'tw', label: 'Tile Width (cm)', def: 60 },
      { key: 'th', label: 'Tile Length (cm)', def: 60 },
      { key: 'waste', label: 'Cutting Waste (%)', def: 10 },
    ],
    compute: (v) => {
      const tileArea = Math.max(0.001, (v.tw / 100) * (v.th / 100));
      const qty = Math.ceil((v.area / tileArea) * (1 + v.waste / 100));
      return { primary: ['{0} Tiles', [qty]], detail: ['Includes {0}% cutting allowance', [v.waste]] };
    },
  },
  {
    id: 'concrete',
    name: 'Concrete Volume',
    desc: 'Cubic metres of concrete from area (m²), depth (cm) and waste %.',
    fields: [
      { key: 'area', label: 'Slab Area (m²)', def: 20 },
      { key: 'depth', label: 'Depth (cm)', def: 10 },
      { key: 'waste', label: 'Waste (%)', def: 8 },
    ],
    compute: (v) => {
      const m3 = v.area * (v.depth / 100) * (1 + v.waste / 100);
      return { primary: ['{0} m³', [m3.toFixed(2)]], detail: ['Approx. {0} cement bags (1:2:4 mix)', [Math.ceil(m3 * 7)]] };
    },
  },
  {
    id: 'flooring',
    name: 'Flooring Estimator',
    desc: 'Total flooring area including wastage and LKR material cost.',
    fields: [
      { key: 'length', label: 'Room Length (m)', def: 6 },
      { key: 'width', label: 'Room Width (m)', def: 4.5 },
      { key: 'waste', label: 'Waste (%)', def: 10 },
      { key: 'rate', label: 'Rate per m² (LKR)', def: 4500 },
    ],
    compute: (v) => {
      const totalArea = v.length * v.width * (1 + v.waste / 100);
      return { primary: ['{0} m²', [totalArea.toFixed(1)]], detail: ['Estimated Material: LKR {0}', [Math.round(totalArea * v.rate).toLocaleString()]] };
    },
  },
  {
    id: 'electricity',
    name: 'Electricity Cost',
    desc: 'Monthly kWh consumption and cost in LKR from wattage, hours & tariff.',
    fields: [
      { key: 'watts', label: 'Appliance Power (Watts)', def: 1200 },
      { key: 'hours', label: 'Hours per Day', def: 6 },
      { key: 'days', label: 'Days per Month', def: 30 },
      { key: 'tariff', label: 'Tariff (LKR / kWh)', def: 45 },
    ],
    compute: (v) => {
      const kwh = (v.watts * v.hours * v.days) / 1000;
      return { primary: ['LKR {0} / mo', [Math.round(kwh * v.tariff).toLocaleString()]], detail: ['{0} kWh monthly usage', [kwh.toFixed(1)]] };
    },
  },
  {
    id: 'solar',
    name: 'Solar Generation',
    desc: 'Monthly & annual solar kWh output from kW capacity and peak sun hours.',
    fields: [
      { key: 'kw', label: 'System Size (kW)', def: 5 },
      { key: 'sun', label: 'Peak Sun Hours / Day', def: 4.5 },
      { key: 'eff', label: 'System Efficiency (%)', def: 80 },
    ],
    compute: (v) => {
      const monthly = v.kw * v.sun * (v.eff / 100) * 30;
      return { primary: ['{0} kWh / mo', [Math.round(monthly)]], detail: ['Approx. {0} kWh / year', [Math.round(monthly * 12).toLocaleString()]] };
    },
  },
  {
    id: 'tank',
    name: 'Water Tank Volume',
    desc: 'Capacity in litres for a rectangular water tank or sump.',
    fields: [
      { key: 'l', label: 'Length (m)', def: 2 },
      { key: 'w', label: 'Width (m)', def: 1.5 },
      { key: 'h', label: 'Water Depth (m)', def: 1.2 },
    ],
    compute: (v) => {
      const litres = v.l * v.w * v.h * 1000;
      return { primary: ['{0} Litres', [Math.round(litres).toLocaleString()]], detail: ['{0} cubic metres', [(litres / 1000).toFixed(2)]] };
    },
  },
  {
    id: 'room',
    name: 'Room Area & Perimeter',
    desc: 'Floor area in m² & sq.ft plus wall perimeter.',
    fields: [
      { key: 'l', label: 'Length (m)', def: 5 },
      { key: 'w', label: 'Width (m)', def: 4 },
    ],
    compute: (v) => {
      const m2 = v.l * v.w;
      return { primary: ['{0} m² ({1} sq.ft)', [m2.toFixed(2), Math.round(m2 * 10.764)]], detail: ['Perimeter: {0} m', [(2 * (v.l + v.w)).toFixed(1)]] };
    },
  },
  {
    id: 'bricks',
    name: 'Brick Quantity',
    desc: 'Estimate masonry bricks or blocks for a net wall area.',
    fields: [
      { key: 'area', label: 'Net Wall Area (m²)', def: 30 },
      { key: 'perM2', label: 'Bricks per m² (std ~55)', def: 55 },
      { key: 'waste', label: 'Breakage Waste (%)', def: 7 },
    ],
    compute: (v) => {
      const qty = Math.ceil(v.area * v.perM2 * (1 + v.waste / 100));
      return { primary: ['{0} Bricks', [qty.toLocaleString()]], detail: ['Includes {0}% breakage buffer', [v.waste]] };
    },
  },
  {
    id: 'wallpaper',
    name: 'Wallpaper Rolls',
    desc: 'Number of wallpaper rolls required for room walls.',
    fields: [
      { key: 'area', label: 'Wall Area (m²)', def: 28 },
      { key: 'roll', label: 'Usable Roll Coverage (m²)', def: 4.8 },
      { key: 'waste', label: 'Pattern Match Waste (%)', def: 12 },
    ],
    compute: (v) => {
      const rolls = Math.ceil((v.area / Math.max(0.5, v.roll)) * (1 + v.waste / 100));
      return { primary: ['{0} Rolls', [rolls]], detail: ['Total coverage needed: {0} m²', [(v.area * (1 + v.waste / 100)).toFixed(1)]] };
    },
  },
  {
    id: 'cleaning',
    name: 'Cleaning Cost Estimator',
    desc: 'Deep cleaning budget from sq.ft area, rate and add-ons.',
    fields: [
      { key: 'sqft', label: 'Floor Area (sq.ft)', def: 1400 },
      { key: 'rate', label: 'Rate per sq.ft (LKR)', def: 12 },
      { key: 'extras', label: 'Add-on Charges (LKR)', def: 3000 },
    ],
    compute: (v) => {
      const total = v.sqft * v.rate + v.extras;
      return { primary: ['LKR {0}', [Math.round(total).toLocaleString()]], detail: ['Base LKR {0} + Add-ons', [Math.round(v.sqft * v.rate).toLocaleString()]] };
    },
  },
  {
    id: 'moving',
    name: 'Moving Cost Estimator',
    desc: 'Estimate house relocation cost from hours, crew rate & truck fee.',
    fields: [
      { key: 'hours', label: 'Estimated Hours', def: 5 },
      { key: 'hourly', label: 'Crew Rate / hr (LKR)', def: 3500 },
      { key: 'truck', label: 'Lorry & Fuel Fee (LKR)', def: 12000 },
    ],
    compute: (v) => {
      const total = v.hours * v.hourly + v.truck;
      return { primary: ['LKR {0}', [Math.round(total).toLocaleString()]], detail: ['Labour + Transport estimate', []] };
    },
  },
  {
    id: 'renovation',
    name: 'Renovation Budget',
    desc: 'Total renovation estimate with materials, labour and contingency.',
    fields: [
      { key: 'labour', label: 'Labour Budget (LKR)', def: 250000 },
      { key: 'materials', label: 'Materials (LKR)', def: 400000 },
      { key: 'cont', label: 'Contingency Buffer (%)', def: 15 },
    ],
    compute: (v) => {
      const sub = v.labour + v.materials;
      const total = sub * (1 + v.cont / 100);
      return { primary: ['LKR {0}', [Math.round(total).toLocaleString()]], detail: ['Includes LKR {0} contingency', [Math.round(total - sub).toLocaleString()]] };
    },
  },
  {
    id: 'furniture',
    name: 'Furniture Sheet Material',
    desc: 'Plywood / MDF 8×4 ft (2.97 m²) sheet count for cabinetry.',
    fields: [
      { key: 'area', label: 'Net Panel Area (m²)', def: 14 },
      { key: 'waste', label: 'Cutting Kerf & Waste (%)', def: 15 },
    ],
    compute: (v) => {
      const sheets = Math.ceil((v.area * (1 + v.waste / 100)) / 2.97);
      return { primary: ['{0} Sheets (8×4 ft)', [sheets]], detail: ['Gross area: {0} m²', [(v.area * (1 + v.waste / 100)).toFixed(1)]] };
    },
  },
  {
    id: 'labour',
    name: 'Labour Cost Estimator',
    desc: 'Total crew wage cost from technicians, days/hours & rate.',
    fields: [
      { key: 'crew', label: 'Number of Workers', def: 3 },
      { key: 'days', label: 'Days Worked', def: 4 },
      { key: 'rate', label: 'Daily Rate (LKR)', def: 5500 },
    ],
    compute: (v) => {
      const total = v.crew * v.days * v.rate;
      return { primary: ['LKR {0}', [Math.round(total).toLocaleString()]], detail: ['{0} worker-days total', [v.crew * v.days]] };
    },
  },
  {
    id: 'garden',
    name: 'Garden Soil & Gravel',
    desc: 'Soil, compost or gravel volume in m³ from bed area & depth.',
    fields: [
      { key: 'area', label: 'Garden Area (m²)', def: 35 },
      { key: 'depth', label: 'Layer Depth (cm)', def: 8 },
    ],
    compute: (v) => {
      const m3 = v.area * (v.depth / 100);
      return { primary: ['{0} m³', [m3.toFixed(2)]], detail: ['Approx. {0} × 40L bags', [Math.ceil(m3 * 25)]] };
    },
  },
];

export default function EstimateCalculatorsPage() {
  const tx = useT();
  const [selectedId, setSelectedId] = useState<CalcId>('paint');
  const active = CALCS.find((c) => c.id === selectedId) || CALCS[0];

  const [values, setValues] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    CALCS.forEach((c) => c.fields.forEach((f) => (init[`${c.id}_${f.key}`] = f.def)));
    return init;
  });

  const currentMap: Record<string, number> = {};
  active.fields.forEach((f) => {
    currentMap[f.key] = values[`${active.id}_${f.key}`] ?? f.def;
  });
  const output = active.compute(currentMap);

  return (
    <ToolShell
      title={tx('Blu 16 Home & Trade Estimators')}
      subtitle={tx('Instant Sri Lankan LKR and metric estimators for paint, tile, solar, electricity, renovation, concrete, and more.')}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* 16 Calculator Selector */}
        <aside className="blu-card p-3 lg:col-span-4">
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-2">
            {CALCS.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedId(c.id)}
                className={`rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                  c.id === selectedId
                    ? 'bg-blu-electric text-white'
                    : 'bg-blu-iceSubtle text-[#1F242D] hover:bg-[#EFF1F5]'
                }`}
              >
                {tx(c.name)}
              </button>
            ))}
          </div>
        </aside>

        {/* Active Calculator */}
        <div className="blu-card p-7 lg:col-span-8 flex flex-col justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-blu-charcoal">{tx(active.name)}</h2>
            <p className="mt-1 text-sm text-blu-inkSecondary">{tx(active.desc)}</p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {active.fields.map((f) => {
                const inputId = `est-${active.id}-${f.key}`;
                const maxCap =
                  f.key === 'eff' ? 100 : f.key === 'hrs' || f.key === 'sun' ? 24 : undefined;
                return (
                  <div key={f.key}>
                    <label htmlFor={inputId} className="text-xs font-bold text-blu-charcoal">
                      {tx(f.label)}
                    </label>
                    <input
                      id={inputId}
                      type="number"
                      min={0}
                      max={maxCap}
                      step="any"
                      value={currentMap[f.key]}
                      onChange={(e) => {
                        const raw = Number(e.target.value);
                        const clamped = Number.isFinite(raw)
                          ? Math.max(0, maxCap !== undefined ? Math.min(maxCap, raw) : raw)
                          : 0;
                        setValues((p) => ({
                          ...p,
                          [`${active.id}_${f.key}`]: clamped,
                        }));
                      }}
                      className="blu-input mt-1.5 tabular-nums"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 rounded-2xl bg-blu-charcoal p-6 text-white">
            <div className="text-xs font-semibold uppercase tracking-wider text-blu-sky">
              {tx('Estimated Requirement')}
            </div>
            <div className="mt-2 text-3xl font-extrabold tabular-nums sm:text-4xl">
              {tx(...output.primary)}
            </div>
            <div className="mt-1 text-sm text-blu-darkSecondary">{tx(...output.detail)}</div>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
