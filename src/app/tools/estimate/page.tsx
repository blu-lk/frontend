'use client';

import { useState } from 'react';
import { useT } from '@/lib/i18n';
import { Check, Copy, MessageCircle } from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';

type CalcId =
  | 'concrete'
  | 'plaster'
  | 'blocks'
  | 'paint'
  | 'tile'
  | 'roofing'
  | 'steel'
  | 'timber'
  | 'rebar'
  | 'tank'
  | 'room'
  | 'ac_quick'
  | 'electricity'
  | 'solar'
  | 'labour'
  | 'renovation';

type Phrase = [template: string, values: (string | number)[]];

interface CalcDef {
  id: CalcId;
  tag: string;
  name: string;
  desc: string;
  fields: { key: string; label: string; def: number; max?: number }[];
  compute: (v: Record<string, number>) => {
    primary: Phrase;
    detail: Phrase;
    breakdown: Phrase[];
  };
}

// 1 Sri Lankan Sand / Metal Cube = 100 cu.ft = 2.8317 m³
const M3_PER_CUBE = 2.8317;

const CALCS: CalcDef[] = [
  {
    id: 'concrete',
    tag: 'Masonry',
    name: 'Concrete BOQ (1:2:4)',
    desc: 'Exact 50kg cement bags, river sand cubes & 3/4" metal cubes (Sri Lankan 100 cu.ft cube standard).',
    fields: [
      { key: 'area', label: 'Slab / Beam Area (m²)', def: 25 },
      { key: 'depth', label: 'Thickness (cm)', def: 12 },
      { key: 'waste', label: 'Dry Bulking & Waste (%)', def: 10 },
    ],
    compute: (v) => {
      const wetM3 = v.area * (v.depth / 100) * (1 + v.waste / 100);
      const dryM3 = wetM3 * 1.54; // standard dry volume factor
      const cementM3 = dryM3 * (1 / 7);
      const sandM3 = dryM3 * (2 / 7);
      const metalM3 = dryM3 * (4 / 7);
      const bags = Math.ceil(cementM3 / 0.0347); // 1 x 50kg bag = 0.0347 m³
      const sandCubes = sandM3 / M3_PER_CUBE;
      const metalCubes = metalM3 / M3_PER_CUBE;
      return {
        primary: ['{0} Bags Cement · {1} m³', [bags, wetM3.toFixed(2)]],
        detail: ['Sand: {0} Cubes · 3/4" Metal: {1} Cubes (Grade 20 / 1:2:4)', [sandCubes.toFixed(2), metalCubes.toFixed(2)]],
        breakdown: [
          ['50kg Cement Bags: {0} bags', [bags]],
          ['River Sand: {0} cubes ({1} m³)', [sandCubes.toFixed(2), sandM3.toFixed(2)]],
          ['3/4" Metal Aggregate: {0} cubes ({1} m³)', [metalCubes.toFixed(2), metalM3.toFixed(2)]],
        ],
      };
    },
  },
  {
    id: 'plaster',
    tag: 'Masonry',
    name: 'Wall Plastering (1:5)',
    desc: '50kg cement bags and plastering sand cubes for interior or exterior wall plastering.',
    fields: [
      { key: 'area', label: 'Net Wall Area (m²)', def: 80 },
      { key: 'thick', label: 'Plaster Thickness (mm)', def: 15 },
      { key: 'waste', label: 'Drop & Uneven Wall (%)', def: 15 },
    ],
    compute: (v) => {
      const wetM3 = v.area * (v.thick / 1000) * (1 + v.waste / 100);
      const dryM3 = wetM3 * 1.33; // mortar dry factor
      const cementM3 = dryM3 * (1 / 6);
      const sandM3 = dryM3 * (5 / 6);
      const bags = Math.ceil(cementM3 / 0.0347);
      const sandCubes = sandM3 / M3_PER_CUBE;
      return {
        primary: ['{0} Cement Bags', [bags]],
        detail: ['Fine Plaster Sand: {0} Cubes ({1} m³) at 1:5 mix', [sandCubes.toFixed(2), sandM3.toFixed(2)]],
        breakdown: [
          ['50kg Cement Bags: {0} bags', [bags]],
          ['Sieved Plaster Sand: {0} cubes ({1} m³)', [sandCubes.toFixed(2), sandM3.toFixed(2)]],
          ['Wall Area Covered: {0} m² at {1} mm', [v.area.toFixed(1), v.thick]],
        ],
      };
    },
  },
  {
    id: 'blocks',
    tag: 'Masonry',
    name: 'Cement Blocks & Mortar',
    desc: 'Standard Sri Lankan 16"×8" (400×200mm) concrete blocks plus 1:6 laying mortar cement & sand.',
    fields: [
      { key: 'area', label: 'Net Wall Area (m²)', def: 40 },
      { key: 'perM2', label: 'Blocks per m² (12.5 std)', def: 12.5 },
      { key: 'waste', label: 'Breakage & Cut Waste (%)', def: 7 },
    ],
    compute: (v) => {
      const blocks = Math.ceil(v.area * v.perM2 * (1 + v.waste / 100));
      // ~0.025 m³ dry mortar per m² of 4" block wall
      const dryMortarM3 = v.area * 0.028;
      const bags = Math.max(1, Math.ceil((dryMortarM3 * (1 / 7)) / 0.0347));
      const sandCubes = (dryMortarM3 * (6 / 7)) / M3_PER_CUBE;
      return {
        primary: ['{0} Blocks', [blocks.toLocaleString()]],
        detail: ['Mortar (1:6): ~{0} Cement Bags & {1} Cubes Sand', [bags, sandCubes.toFixed(2)]],
        breakdown: [
          ['Concrete Blocks (incl. {0}% waste): {1} pcs', [v.waste, blocks.toLocaleString()]],
          ['Laying Cement: ~{0} x 50kg bags', [bags]],
          ['Laying Sand: ~{0} cubes', [sandCubes.toFixed(2)]],
        ],
      };
    },
  },
  {
    id: 'paint',
    tag: 'Painting',
    name: 'Paint & Primer',
    desc: 'Litres of emulsion or weather-shield paint, 4L/10L cans, and estimated LKR material budget.',
    fields: [
      { key: 'area', label: 'Wall Area (m²)', def: 65 },
      { key: 'coats', label: 'Number of Coats', def: 2 },
      { key: 'coverage', label: 'Coverage (m² / Litre)', def: 10 },
      { key: 'rate', label: 'Paint Cost per Litre (LKR)', def: 2400 },
    ],
    compute: (v) => {
      const litres = ((v.area * v.coats) / Math.max(1, v.coverage)) * 1.1;
      const cans4L = Math.ceil(litres / 4);
      const primerL = Math.ceil((v.area / 12) * 1.05);
      const estCost = Math.round(litres * v.rate);
      return {
        primary: ['{0} Litres ({1} × 4L)', [litres.toFixed(1), cans4L]],
        detail: ['Primer / Filler: ~{0} L · Est. Paint Budget: LKR {1}', [primerL, estCost.toLocaleString()]],
        breakdown: [
          ['Topcoat ({0} coats + 10% waste): {1} Litres', [v.coats, litres.toFixed(1)]],
          ['4L Tins Required: {0} cans (or {1} x 10L)', [cans4L, Math.ceil(litres / 10)]],
          ['Estimated Paint Cost: LKR {0}', [estCost.toLocaleString()]],
        ],
      };
    },
  },
  {
    id: 'tile',
    tag: 'Tiling',
    name: 'Floor & Wall Tiles + Adhesive',
    desc: 'Tile count, 25kg tile adhesive bags, and grout estimate for 60×60cm, 30×60cm, or custom tiles.',
    fields: [
      { key: 'area', label: 'Floor / Wall Area (m²)', def: 30 },
      { key: 'tw', label: 'Tile Width (cm)', def: 60 },
      { key: 'th', label: 'Tile Length (cm)', def: 60 },
      { key: 'waste', label: 'Cutting & Skirting Waste (%)', def: 10 },
    ],
    compute: (v) => {
      const tileArea = Math.max(0.001, (v.tw / 100) * (v.th / 100));
      const qty = Math.ceil((v.area / tileArea) * (1 + v.waste / 100));
      const adhesiveBags = Math.ceil(v.area / 4.5); // ~4.5 m² per 25kg tile adhesive bag
      const groutKg = Math.ceil(v.area * 0.35);
      return {
        primary: ['{0} Tiles', [qty.toLocaleString()]],
        detail: ['Tile Adhesive: {0} × 25kg bags · Grout: ~{1} kg', [adhesiveBags, groutKg]],
        breakdown: [
          ['Tiles ({0}×{1} cm + {2}% waste): {3} pcs', [v.tw, v.th, v.waste, qty]],
          ['Tile Adhesive (25kg bags @ 4.5 m²/bag): {0} bags', [adhesiveBags]],
          ['Tile Grout Estimate: ~{0} kg', [groutKg]],
        ],
      };
    },
  },
  {
    id: 'roofing',
    tag: 'Roofing',
    name: 'Roofing Sheets (Amano / Fibre)',
    desc: 'Number of Zn-Al / Amano or corrugated roof sheets from roof length, slope & overlap.',
    fields: [
      { key: 'length', label: 'Roof Ridge Length (ft)', def: 36 },
      { key: 'slope', label: 'Rafter Slope Length (ft)', def: 16 },
      { key: 'effWidth', label: 'Sheet Effective Width (ft, ~2.5)', def: 2.5 },
      { key: 'sheetLen', label: 'Sheet Length (ft, e.g. 10 / 12)', def: 10 },
    ],
    compute: (v) => {
      const cols = Math.ceil(v.length / Math.max(0.5, v.effWidth));
      const sheetLen = Math.max(2, v.sheetLen);
      const rows =
        v.slope <= sheetLen
          ? 1
          : 1 + Math.ceil((v.slope - sheetLen) / Math.max(1, sheetLen - 0.75)); // First course full length, subsequent courses 9-inch end lap
      const totalSheets = cols * rows;
      const screws = totalSheets * 16;
      return {
        primary: ['{0} Roof Sheets', [totalSheets]],
        detail: ['{0} across × {1} down (9" overlap) · ~{2} Roofing Screws', [cols, rows, screws]],
        breakdown: [
          ['Sheets Across Length: {0}', [cols]],
          ['Courses Down Slope: {0}', [rows]],
          ['Self-Drilling Roofing Screws: ~{0} pcs', [screws]],
        ],
      };
    },
  },
  {
    id: 'steel',
    tag: 'Welding',
    name: 'Steel Box-Bar & Welding Weight',
    desc: 'Weight in kg and 20ft (6m) commercial lengths for mild steel SHS / RHS box bars & gates.',
    fields: [
      { key: 'w', label: 'Section Width (mm)', def: 50 },
      { key: 'h', label: 'Section Height (mm)', def: 25 },
      { key: 't', label: 'Wall Thickness (mm)', def: 1.6 },
      { key: 'lenM', label: 'Total Run Needed (m)', def: 42 },
    ],
    compute: (v) => {
      // Cross-section area of hollow rectangular box (mm²) * 7.85 g/cm³ = kg/m
      const outer = v.w * v.h;
      const innerW = Math.max(0, v.w - 2 * v.t);
      const innerH = Math.max(0, v.h - 2 * v.t);
      const areaMm2 = Math.max(0, outer - innerW * innerH);
      const kgPerM = (areaMm2 / 1000) * 7.85;
      const totalKg = kgPerM * v.lenM;
      const bars6m = Math.ceil((v.lenM * 1.08) / 6); // 8% cut waste, 6m (20ft) stock bar
      return {
        primary: ['{0} × 20ft Bars ({1} kg)', [bars6m, totalKg.toFixed(1)]],
        detail: ['Section Weight: {0} kg/m · Includes 8% cutting allowance', [kgPerM.toFixed(2)]],
        breakdown: [
          ['Commercial 20ft (6m) Lengths: {0} bars', [bars6m]],
          ['Total Steel Weight: {0} kg ({1} kg/m)', [totalKg.toFixed(1), kgPerM.toFixed(2)]],
          ['Suggested 2.6mm Welding Rods: ~{0} pcs', [Math.max(10, Math.ceil(bars6m * 6))]],
        ],
      };
    },
  },
  {
    id: 'timber',
    tag: 'Carpentry',
    name: 'Plywood / MDF / Melamine Sheets',
    desc: 'Standard 8×4 ft (2.97 m²) board count for pantry cupboards, wardrobes, and partitions.',
    fields: [
      { key: 'area', label: 'Net Panel Area (m²)', def: 18 },
      { key: 'waste', label: 'Saw Kerf & Offcut Waste (%)', def: 15 },
      { key: 'rate', label: 'Cost per 8×4 Sheet (LKR)', def: 12500 },
    ],
    compute: (v) => {
      const grossArea = v.area * (1 + v.waste / 100);
      const sheets = Math.ceil(grossArea / 2.97);
      const edgeBandM = Math.ceil(v.area * 2.4);
      return {
        primary: ['{0} Sheets (8×4 ft)', [sheets]],
        detail: ['Est. Board Cost: LKR {0} · Edge Banding: ~{1} m', [(sheets * v.rate).toLocaleString(), edgeBandM]],
        breakdown: [
          ['8×4 ft Boards Required: {0} sheets', [sheets]],
          ['Gross Area (incl. waste): {0} m²', [grossArea.toFixed(1)]],
          ['PVC Edge Banding Estimate: ~{0} m', [edgeBandM]],
        ],
      };
    },
  },
  {
    id: 'rebar',
    tag: 'Civil',
    name: 'Slab Steel Rebar (10mm / 12mm)',
    desc: '12m commercial tor-steel rod count & binding wire estimate for a single or double mesh slab.',
    fields: [
      { key: 'area', label: 'Slab Area (m²)', def: 45 },
      { key: 'spacing', label: 'Bar Spacing (mm, e.g. 150)', def: 150 },
      { key: 'dia', label: 'Bar Diameter (mm, 10 or 12)', def: 10 },
      { key: 'layers', label: 'Mesh Layers (1 or 2)', def: 2 },
    ],
    compute: (v) => {
      const spacingM = Math.max(0.05, v.spacing / 1000);
      // Two directions per layer: 2 / spacingM linear meters per m²
      const linearM = v.area * (2 / spacingM) * Math.max(1, v.layers) * 1.1; // 10% lap/hook
      const bars12m = Math.ceil(linearM / 12);
      const kgPerM = (v.dia * v.dia) / 162;
      const totalKg = linearM * kgPerM;
      const bindingWireKg = Math.max(1, Math.ceil(totalKg * 0.012));
      return {
        primary: ['{0} × 12m Rods ({1} kg)', [bars12m, Math.round(totalKg).toLocaleString()]],
        detail: ['{0}mm Tor-Steel · Binding Wire: ~{1} kg (10% lap incl.)', [v.dia, bindingWireKg]],
        breakdown: [
          ['12m Commercial Rods ({0}mm): {1} rods', [v.dia, bars12m]],
          ['Total Steel Weight: ~{0} kg ({1} kg/m)', [Math.round(totalKg), kgPerM.toFixed(2)]],
          ['GI Binding Wire: ~{0} kg', [bindingWireKg]],
        ],
      };
    },
  },
  {
    id: 'tank',
    tag: 'Plumbing',
    name: 'Water Sump / Tank Capacity',
    desc: 'Exact volume in Litres and Imperial Gallons for concrete sumps or overhead tanks.',
    fields: [
      { key: 'l', label: 'Internal Length (m)', def: 2.2 },
      { key: 'w', label: 'Internal Width (m)', def: 1.5 },
      { key: 'h', label: 'Water Depth (m)', def: 1.4 },
    ],
    compute: (v) => {
      const litres = v.l * v.w * v.h * 1000;
      const gallons = litres / 4.546;
      return {
        primary: ['{0} Litres', [Math.round(litres).toLocaleString()]],
        detail: ['{0} m³ · ~{1} Imperial Gallons', [(litres / 1000).toFixed(2), Math.round(gallons).toLocaleString()]],
        breakdown: [
          ['Storage Capacity: {0} Litres', [Math.round(litres).toLocaleString()]],
          ['Imperial Gallons: ~{0} gal', [Math.round(gallons).toLocaleString()]],
          ['Daily Family Supply (~600L/day): ~{0} days', [(litres / 600).toFixed(1)]],
        ],
      };
    },
  },
  {
    id: 'room',
    tag: 'Survey',
    name: 'Area, Sq.Ft & Sri Lanka Perches',
    desc: 'Convert room or land dimensions instantly into m², sq.ft, perches (25.29 m²), and perimeter.',
    fields: [
      { key: 'l', label: 'Length (ft)', def: 40 },
      { key: 'w', label: 'Width (ft)', def: 25 },
    ],
    compute: (v) => {
      const sqft = v.l * v.w;
      const m2 = sqft / 10.7639;
      const perches = sqft / 272.25;
      const perimFt = 2 * (v.l + v.w);
      return {
        primary: ['{0} sq.ft ({1} m²)', [Math.round(sqft).toLocaleString(), m2.toFixed(1)]],
        detail: ['{0} Perches · Perimeter: {1} ft ({2} m)', [perches.toFixed(2), perimFt.toFixed(0), (perimFt * 0.3048).toFixed(1)]],
        breakdown: [
          ['Square Feet: {0} sq.ft', [Math.round(sqft).toLocaleString()]],
          ['Square Metres: {0} m²', [m2.toFixed(2)]],
          ['Sri Lankan Perches (272.25 sq.ft): {0} P', [perches.toFixed(2)]],
        ],
      };
    },
  },
  {
    id: 'ac_quick',
    tag: 'HVAC',
    name: 'Quick AC BTU Sizer',
    desc: 'Fast Sri Lanka tropical cooling load check by floor area (use HVAC Sizer for full pipe/breaker spec).',
    fields: [
      { key: 'sqft', label: 'Room Area (sq.ft)', def: 180 },
      { key: 'people', label: 'Occupants', def: 2 },
      { key: 'hot', label: 'Direct Afternoon Sun? (0=No, 1=Yes)', def: 0, max: 1 },
    ],
    compute: (v) => {
      const base = v.sqft * 60 + Math.max(0, v.people - 2) * 600;
      const btu = base * (v.hot >= 1 ? 1.15 : 1);
      const sizes = [9000, 12000, 18000, 24000, 30000, 36000];
      const rec = sizes.find((s) => s >= btu) ?? Math.ceil(btu / 6000) * 6000;
      return {
        primary: ['{0} BTU Inverter AC', [rec.toLocaleString()]],
        detail: ['Calculated Load: ~{0} BTU/hr ({1} Ton)', [Math.round(btu).toLocaleString(), (rec / 12000).toFixed(1)]],
        breakdown: [
          ['Recommended Unit: {0} BTU', [rec.toLocaleString()]],
          ['Estimated Heat Load: {0} BTU/hr', [Math.round(btu).toLocaleString()]],
          ['Dedicated MCB: {0}', [rec <= 12000 ? '16A-20A / 2.5mm²' : '25A-32A / 4.0mm²']],
        ],
      };
    },
  },
  {
    id: 'electricity',
    tag: 'Electrical',
    name: 'Appliance Running Cost (LKR)',
    desc: 'Monthly kWh and LKR electricity cost for an AC, water pump, welder, or compressor.',
    fields: [
      { key: 'watts', label: 'Appliance Load (Watts)', def: 1200 },
      { key: 'hours', label: 'Hours per Day', def: 6, max: 24 },
      { key: 'days', label: 'Days per Month', def: 30, max: 31 },
      { key: 'tariff', label: 'Marginal Tariff (LKR/kWh)', def: 42 },
    ],
    compute: (v) => {
      const kwh = (v.watts * v.hours * v.days) / 1000;
      const cost = Math.round(kwh * v.tariff);
      return {
        primary: ['LKR {0} / mo', [cost.toLocaleString()]],
        detail: ['{0} kWh/month · LKR {1}/day', [kwh.toFixed(1), Math.round(cost / Math.max(1, v.days)).toLocaleString()]],
        breakdown: [
          ['Monthly Consumption: {0} kWh', [kwh.toFixed(1)]],
          ['Estimated Monthly Cost: LKR {0}', [cost.toLocaleString()]],
          ['Annual Cost: LKR {0}', [(cost * 12).toLocaleString()]],
        ],
      };
    },
  },
  {
    id: 'solar',
    tag: 'Solar',
    name: 'Solar Roof Output',
    desc: 'Monthly and annual Sri Lanka rooftop solar yield from array kWp and peak sun hours.',
    fields: [
      { key: 'kw', label: 'Solar Array Size (kWp)', def: 5 },
      { key: 'sun', label: 'Peak Sun Hours (SL ~4.3)', def: 4.3, max: 12 },
      { key: 'eff', label: 'Performance Ratio (%)', def: 82, max: 100 },
    ],
    compute: (v) => {
      const monthly = v.kw * v.sun * (v.eff / 100) * 30;
      return {
        primary: ['{0} kWh / mo', [Math.round(monthly).toLocaleString()]],
        detail: ['Approx. {0} kWh / year', [Math.round(monthly * 12).toLocaleString()]],
        breakdown: [
          ['Daily Avg Output: {0} kWh/day', [(monthly / 30).toFixed(1)]],
          ['Monthly Output: ~{0} kWh', [Math.round(monthly).toLocaleString()]],
          ['Annual Output: ~{0} kWh', [Math.round(monthly * 12).toLocaleString()]],
        ],
      };
    },
  },
  {
    id: 'labour',
    tag: 'Crew',
    name: 'Baas & Helper Labour Cost',
    desc: 'Estimate daily trade crew payroll for lead technicians (Baas) and helpers (Golaya).',
    fields: [
      { key: 'baas', label: 'Skilled Baas Count', def: 1 },
      { key: 'baasRate', label: 'Baas Daily Rate (LKR)', def: 5500 },
      { key: 'helpers', label: 'Helpers Count', def: 2 },
      { key: 'helperRate', label: 'Helper Daily Rate (LKR)', def: 3200 },
      { key: 'days', label: 'Working Days', def: 5 },
    ],
    compute: (v) => {
      const daily = v.baas * v.baasRate + v.helpers * v.helperRate;
      const total = daily * v.days;
      return {
        primary: ['LKR {0}', [Math.round(total).toLocaleString()]],
        detail: ['Daily Crew Cost: LKR {0} × {1} days', [Math.round(daily).toLocaleString(), v.days]],
        breakdown: [
          ['Skilled Baas Subtotal: LKR {0}', [Math.round(v.baas * v.baasRate * v.days).toLocaleString()]],
          ['Helpers Subtotal: LKR {0}', [Math.round(v.helpers * v.helperRate * v.days).toLocaleString()]],
          ['Total Worker-Days: {0}', [(v.baas + v.helpers) * v.days]],
        ],
      };
    },
  },
  {
    id: 'renovation',
    tag: 'Budget',
    name: 'Renovation & Contingency',
    desc: 'Full site budget combining materials, crew labour, transport, and contingency buffer.',
    fields: [
      { key: 'materials', label: 'Materials Cost (LKR)', def: 350000 },
      { key: 'labour', label: 'Labour Budget (LKR)', def: 220000 },
      { key: 'cont', label: 'Contingency Buffer (%)', def: 12 },
    ],
    compute: (v) => {
      const sub = v.materials + v.labour;
      const total = sub * (1 + v.cont / 100);
      return {
        primary: ['LKR {0}', [Math.round(total).toLocaleString()]],
        detail: ['Base LKR {0} + LKR {1} ({2}% buffer)', [Math.round(sub).toLocaleString(), Math.round(total - sub).toLocaleString(), v.cont]],
        breakdown: [
          ['Materials + Labour: LKR {0}', [Math.round(sub).toLocaleString()]],
          ['Contingency ({0}%): LKR {1}', [v.cont, Math.round(total - sub).toLocaleString()]],
          ['Recommended Total Budget: LKR {0}', [Math.round(total).toLocaleString()]],
        ],
      };
    },
  },
];

export default function EstimateCalculatorsPage() {
  const tx = useT();
  const [selectedId, setSelectedId] = useState<CalcId>('concrete');
  const [copied, setCopied] = useState(false);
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

  const summaryText = [
    `BLU Trade Estimate: ${active.name}`,
    ...active.fields.map((f) => `${f.label}: ${currentMap[f.key]}`),
    '',
    `Result: ${tx(...output.primary)}`,
    tx(...output.detail),
    ...output.breakdown.map((b) => `- ${tx(...b)}`),
    'Calculated on blu.lk/tools/estimate',
  ].join('\n');

  function copyEstimate() {
    navigator.clipboard?.writeText(summaryText).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <ToolShell
      title={tx('BLU 16 Trade & Material Estimators')}
      subtitle={tx('Sri Lankan job-site estimators in 50kg cement bags, 100 cu.ft sand & metal cubes, concrete blocks, roofing sheets, steel bars, and LKR.')}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* 16 Calculator Selector */}
        <aside className="blu-card p-3 lg:col-span-4 h-fit">
          <div className="grid grid-cols-2 gap-1.5">
            {CALCS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedId(c.id)}
                className={`rounded-xl px-3 py-2.5 text-left transition-colors ${
                  c.id === selectedId
                    ? 'bg-blu-electric text-white'
                    : 'bg-blu-iceSubtle text-blu-ink hover:bg-blu-ice'
                }`}
              >
                <div
                  className={`text-[9px] font-bold uppercase tracking-wider ${
                    c.id === selectedId ? 'text-blu-ice' : 'text-blu-electric'
                  }`}
                >
                  {tx(c.tag)}
                </div>
                <div className="mt-0.5 text-xs font-semibold leading-snug">{tx(c.name)}</div>
              </button>
            ))}
          </div>
        </aside>

        {/* Active Calculator */}
        <div className="blu-card p-6 sm:p-7 lg:col-span-8 flex flex-col justify-between">
          <div>
            <span className="inline-block rounded-full bg-blu-ice px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blu-electric">
              {tx(active.tag)}
            </span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-blu-ink">{tx(active.name)}</h2>
            <p className="mt-1 text-sm text-blu-inkSecondary">{tx(active.desc)}</p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {active.fields.map((f) => {
                const inputId = `est-${active.id}-${f.key}`;
                return (
                  <div key={f.key}>
                    <label htmlFor={inputId} className="text-xs font-bold text-blu-ink">
                      {tx(f.label)}
                    </label>
                    <input
                      id={inputId}
                      type="number"
                      min={0}
                      max={f.max}
                      step="any"
                      value={currentMap[f.key]}
                      onChange={(e) => {
                        const raw = e.target.value === '' ? 0 : Number(e.target.value);
                        const clamped = Number.isFinite(raw)
                          ? Math.max(0, f.max !== undefined ? Math.min(f.max, raw) : raw)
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
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-blu-sky">
                  {tx('Estimated Material / Requirement')}
                </div>
                <div className="mt-2 font-display text-3xl font-extrabold tabular-nums sm:text-4xl">
                  {tx(...output.primary)}
                </div>
                <div className="mt-1 text-sm text-blu-darkSecondary">{tx(...output.detail)}</div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={copyEstimate}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? tx('Copied') : tx('Copy')}
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(summaryText)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-blu-electric px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blu-electricHover"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  {tx('WhatsApp List')}
                </a>
              </div>
            </div>

            <div className="mt-5 grid gap-2 border-t border-white/15 pt-4 sm:grid-cols-3">
              {output.breakdown.map((row, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs font-medium text-blu-darkInk tabular-nums"
                >
                  {tx(...row)}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
