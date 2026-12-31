'use client';

import { useMemo, useState } from 'react';
import { useT } from '@/lib/i18n';
import Link from 'next/link';
import {
  AirVent,
  ArrowRight,
  Check,
  Download,
  Flame,
  Lightbulb,
  MessageCircle,
  Plus,
  RotateCcw,
  Sliders,
  Trash2,
  Wind,
  Zap,
} from 'lucide-react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { ToolShell } from '@/components/tools/ToolShell';

type ApplianceCategory = 'cooling' | 'heating' | 'kitchen' | 'lighting' | 'utility';

interface ApplianceItem {
  id: string;
  name: string;
  watts: number;
  qty: number;
  hoursPerDay: number;
  enabled: boolean;
  category: ApplianceCategory;
}

interface TariffRates {
  // <= 60 kWh low-consumption path
  lowBlock1: number; // 0-30
  lowBlock2: number; // 31-60
  lowFixed1: number; // <=30
  lowFixed2: number; // 31-60
  // > 60 kWh standard domestic path
  stdBlock1: number; // 0-60
  stdBlock2: number; // 61-90
  stdBlock3: number; // 91-120
  stdBlock4: number; // 121-180
  stdBlock5: number; // 181+
  stdFixed2: number; // 61-90
  stdFixed3: number; // 91-120
  stdFixed4: number; // 121-180
  stdFixed5: number; // 181+
  ssclPercent: number;
}

const DEFAULT_RATES: TariffRates = {
  lowBlock1: 6,
  lowBlock2: 9,
  lowFixed1: 100,
  lowFixed2: 250,
  stdBlock1: 15,
  stdBlock2: 18,
  stdBlock3: 30,
  stdBlock4: 42,
  stdBlock5: 65,
  stdFixed2: 400,
  stdFixed3: 1000,
  stdFixed4: 1500,
  stdFixed5: 2000,
  ssclPercent: 2.5,
};

const DEFAULT_APPLIANCES: ApplianceItem[] = [
  {
    id: 'ac-bed',
    name: '12,000 BTU Inverter AC (Bedroom)',
    watts: 750,
    qty: 1,
    hoursPerDay: 7,
    enabled: true,
    category: 'cooling',
  },
  {
    id: 'ac-living',
    name: '18,000 BTU Inverter AC (Living)',
    watts: 1150,
    qty: 1,
    hoursPerDay: 2,
    enabled: false,
    category: 'cooling',
  },
  {
    id: 'fridge',
    name: 'Inverter Refrigerator (Avg Duty)',
    watts: 65,
    qty: 1,
    hoursPerDay: 24,
    enabled: true,
    category: 'kitchen',
  },
  {
    id: 'fans',
    name: 'Ceiling Fans',
    watts: 65,
    qty: 3,
    hoursPerDay: 8,
    enabled: true,
    category: 'cooling',
  },
  {
    id: 'lights',
    name: 'LED Home Lighting',
    watts: 12,
    qty: 10,
    hoursPerDay: 5,
    enabled: true,
    category: 'lighting',
  },
  {
    id: 'geyser',
    name: 'Hot Water Shower / Geyser',
    watts: 2000,
    qty: 1,
    hoursPerDay: 0.5,
    enabled: true,
    category: 'heating',
  },
  {
    id: 'pump',
    name: 'Water Pressure Pump',
    watts: 750,
    qty: 1,
    hoursPerDay: 0.5,
    enabled: true,
    category: 'utility',
  },
  {
    id: 'laundry',
    name: 'Washing Machine & Iron',
    watts: 1200,
    qty: 1,
    hoursPerDay: 0.6,
    enabled: true,
    category: 'utility',
  },
];

const HOUSEHOLD_PRESETS = [
  { label: 'Studio', kwh: 55, sub: '55 kWh' },
  { label: '2-Bed Home', kwh: 135, sub: '135 kWh' },
  { label: 'Family + 1 AC', kwh: 240, sub: '240 kWh' },
  { label: 'Large Home + ACs', kwh: 420, sub: '420 kWh' },
];

interface SlabRow {
  label: string;
  units: number;
  rate: number;
  amount: number;
}

interface BillBreakdown {
  units: number;
  slabs: SlabRow[];
  energyCharge: number;
  fixedCharge: number;
  sscl: number;
  total: number;
  avgPerKwh: number;
  dailyCost: number;
  highestBlock: string;
}

function calculateSriLankaBill(
  rawUnits: number,
  rates: TariffRates,
  includeSscl: boolean,
  billingDays = 30,
): BillBreakdown {
  const units = Math.max(0, Math.round(rawUnits * 10) / 10);
  const slabs: SlabRow[] = [];
  let fixedCharge = 0;
  let highestBlock = '0 - 30 kWh';

  if (units <= 60) {
    const b1 = Math.min(units, 30);
    const b2 = Math.max(0, units - 30);
    if (b1 > 0 || units === 0) {
      slabs.push({
        label: 'Block 1 (0 - 30 kWh)',
        units: b1,
        rate: rates.lowBlock1,
        amount: b1 * rates.lowBlock1,
      });
    }
    if (b2 > 0) {
      slabs.push({
        label: 'Block 2 (31 - 60 kWh)',
        units: b2,
        rate: rates.lowBlock2,
        amount: b2 * rates.lowBlock2,
      });
    }
    fixedCharge = units <= 30 ? rates.lowFixed1 : rates.lowFixed2;
    highestBlock = units <= 30 ? '0 - 30 kWh' : '31 - 60 kWh';
  } else {
    const b1 = Math.min(units, 60);
    const b2 = Math.min(Math.max(0, units - 60), 30);
    const b3 = Math.min(Math.max(0, units - 90), 30);
    const b4 = Math.min(Math.max(0, units - 120), 60);
    const b5 = Math.max(0, units - 180);

    slabs.push({ label: 'Block 1 (0 - 60 kWh)', units: b1, rate: rates.stdBlock1, amount: b1 * rates.stdBlock1 });
    if (b2 > 0) {
      slabs.push({ label: 'Block 2 (61 - 90 kWh)', units: b2, rate: rates.stdBlock2, amount: b2 * rates.stdBlock2 });
    }
    if (b3 > 0) {
      slabs.push({ label: 'Block 3 (91 - 120 kWh)', units: b3, rate: rates.stdBlock3, amount: b3 * rates.stdBlock3 });
    }
    if (b4 > 0) {
      slabs.push({ label: 'Block 4 (121 - 180 kWh)', units: b4, rate: rates.stdBlock4, amount: b4 * rates.stdBlock4 });
    }
    if (b5 > 0) {
      slabs.push({ label: 'Block 5 (181+ kWh)', units: b5, rate: rates.stdBlock5, amount: b5 * rates.stdBlock5 });
    }

    if (units <= 90) {
      fixedCharge = rates.stdFixed2;
      highestBlock = '61 - 90 kWh';
    } else if (units <= 120) {
      fixedCharge = rates.stdFixed3;
      highestBlock = '91 - 120 kWh';
    } else if (units <= 180) {
      fixedCharge = rates.stdFixed4;
      highestBlock = '121 - 180 kWh';
    } else {
      fixedCharge = rates.stdFixed5;
      highestBlock = '181+ kWh';
    }
  }

  const energyCharge = slabs.reduce((acc, s) => acc + s.amount, 0);
  const subTotal = energyCharge + fixedCharge;
  const sscl = includeSscl ? (subTotal * rates.ssclPercent) / 100 : 0;
  const total = subTotal + sscl;

  return {
    units,
    slabs,
    energyCharge,
    fixedCharge,
    sscl,
    total,
    avgPerKwh: units > 0 ? total / units : 0,
    dailyCost: total / Math.max(1, billingDays),
    highestBlock,
  };
}

function formatLkr(value: number): string {
  return `LKR ${Math.round(value).toLocaleString('en-LK')}`;
}

function safePdfText(value: string): string {
  return value.replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ');
}

function categoryColor(cat: ApplianceCategory): string {
  switch (cat) {
    case 'cooling':
      return '#3268C6';
    case 'heating':
      return '#E11D48';
    case 'kitchen':
      return '#059669';
    case 'lighting':
      return '#D97706';
    default:
      return '#525866';
  }
}

export default function SriLankaElectricityCalculatorPage() {
  const tx = useT();
  const [mode, setMode] = useState<'builder' | 'quick'>('builder');
  const [quickUnits, setQuickUnits] = useState<number>(220);
  const [billingDays, setBillingDays] = useState<number>(30);
  const [appliances, setAppliances] = useState<ApplianceItem[]>(DEFAULT_APPLIANCES);
  const [rates, setRates] = useState<TariffRates>(DEFAULT_RATES);
  const [includeSscl, setIncludeSscl] = useState<boolean>(true);
  const [showRateEditor, setShowRateEditor] = useState<boolean>(false);
  const [acEfficiencyGain, setAcEfficiencyGain] = useState<number>(18);

  // Add custom appliance inputs
  const [newName, setNewName] = useState('');
  const [newWatts, setNewWatts] = useState('400');
  const [newQty, setNewQty] = useState('1');
  const [newHours, setNewHours] = useState('2');
  const [newCat, setNewCat] = useState<ApplianceCategory>('utility');
  const [exporting, setExporting] = useState(false);

  const applianceBreakdowns = useMemo(() => {
    return appliances.map((item) => {
      const monthlyKwh = item.enabled
        ? (item.watts * item.qty * item.hoursPerDay * billingDays) / 1000
        : 0;
      return { ...item, monthlyKwh };
    });
  }, [appliances, billingDays]);

  const builderTotalKwh = useMemo(
    () => applianceBreakdowns.reduce((sum, item) => sum + item.monthlyKwh, 0),
    [applianceBreakdowns],
  );

  const activeTotalKwh = mode === 'builder' ? builderTotalKwh : quickUnits;

  const bill = useMemo(
    () => calculateSriLankaBill(activeTotalKwh, rates, includeSscl, billingDays),
    [activeTotalKwh, rates, includeSscl, billingDays],
  );

  // Cooling / AC energy share for efficiency simulator (word-boundary regex avoids matching "Washing Machine" or "Inverter Refrigerator")
  const acMonthlyKwh = useMemo(() => {
    if (mode === 'builder') {
      return applianceBreakdowns
        .filter((a) => a.enabled && /\bac\b|air\s*con/i.test(a.name))
        .reduce((sum, a) => sum + a.monthlyKwh, 0);
    }
    // In quick mode assume ~48% cooling share for homes > 120 kWh, ~25% otherwise
    return quickUnits > 120 ? quickUnits * 0.48 : quickUnits * 0.25;
  }, [mode, applianceBreakdowns, quickUnits]);

  const efficiencySummary = useMemo(() => {
    const savedKwh = (acMonthlyKwh * acEfficiencyGain) / 100;
    const optimizedUnits = Math.max(0, activeTotalKwh - savedKwh);
    const optimizedBill = calculateSriLankaBill(optimizedUnits, rates, includeSscl, billingDays);
    const monthlySavings = Math.max(0, bill.total - optimizedBill.total);
    const annualSavings = monthlySavings * 12;
    const paybackMonths = monthlySavings > 0 ? 6500 / monthlySavings : 0;
    return {
      savedKwh,
      optimizedUnits,
      optimizedBill,
      monthlySavings,
      annualSavings,
      paybackMonths,
    };
  }, [acMonthlyKwh, acEfficiencyGain, activeTotalKwh, rates, includeSscl, billingDays, bill.total]);

  const sortedEnabledAppliances = useMemo(() => {
    return applianceBreakdowns
      .filter((a) => a.enabled && a.monthlyKwh > 0)
      .sort((a, b) => b.monthlyKwh - a.monthlyKwh);
  }, [applianceBreakdowns]);

  const updateAppliance = (id: string, patch: Partial<ApplianceItem>) => {
    setAppliances((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const removeAppliance = (id: string) => {
    setAppliances((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddAppliance = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const watts = Math.max(1, Number(newWatts) || 100);
    const qty = Math.max(1, Number(newQty) || 1);
    const hoursPerDay = Math.max(0.1, Math.min(24, Number(newHours) || 1));

    setAppliances((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        name: trimmed,
        watts,
        qty,
        hoursPerDay,
        enabled: true,
        category: newCat,
      },
    ]);
    setNewName('');
    setNewWatts('400');
    setNewQty('1');
    setNewHours('2');
  };

  const handleReset = () => {
    setAppliances(DEFAULT_APPLIANCES);
    setRates(DEFAULT_RATES);
    setQuickUnits(220);
    setBillingDays(30);
    setIncludeSscl(true);
    setAcEfficiencyGain(18);
  };

  const handleDownloadReportPdf = async () => {
    setExporting(true);
    try {
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([595.28, 841.89]); // A4
      const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const fontReg = await pdfDoc.embedFont(StandardFonts.Helvetica);

      const ink = rgb(25 / 255, 52 / 255, 95 / 255);
      const muted = rgb(74 / 255, 93 / 255, 122 / 255);
      const blue = rgb(50 / 255, 104 / 255, 198 / 255);
      const hairline = rgb(212 / 255, 226 / 255, 247 / 255);
      const lightBg = rgb(237 / 255, 243 / 255, 255 / 255);

      let y = 795;

      // Header bar
      page.drawRectangle({ x: 44, y: y - 14, width: 507, height: 48, color: rgb(25 / 255, 52 / 255, 95 / 255) });
      page.drawText('BLU SRI LANKA', { x: 60, y: y + 14, size: 9, font: fontBold, color: rgb(140 / 255, 183 / 255, 238 / 255) });
      page.drawText('Home Electricity & AC Energy Audit Report', {
        x: 60,
        y: y - 3,
        size: 14,
        font: fontBold,
        color: rgb(1, 1, 1),
      });
      page.drawText(new Date().toLocaleDateString('en-GB'), {
        x: 472,
        y: y + 4,
        size: 9,
        font: fontReg,
        color: rgb(0.75, 0.77, 0.82),
      });

      y -= 42;

      // Hero Summary KPI box
      page.drawRectangle({ x: 44, y: y - 78, width: 507, height: 82, color: lightBg, borderColor: hairline, borderWidth: 1 });
      page.drawText('ESTIMATED MONTHLY BILL (CEB DOMESTIC)', {
        x: 60,
        y: y - 16,
        size: 8.5,
        font: fontBold,
        color: muted,
      });
      page.drawText(safePdfText(formatLkr(bill.total)), {
        x: 60,
        y: y - 48,
        size: 26,
        font: fontBold,
        color: ink,
      });
      page.drawText(
        safePdfText(
          `${bill.units.toFixed(1)} kWh / ${billingDays} days   |   Daily: ${formatLkr(bill.dailyCost)}   |   Avg: LKR ${bill.avgPerKwh.toFixed(2)}/kWh   |   Top Slab: ${bill.highestBlock}`,
        ),
        { x: 60, y: y - 66, size: 9, font: fontReg, color: muted },
      );

      y -= 104;

      // Progressive Tariff Breakdown Table
      page.drawText('Progressive Tariff Slab Breakdown', { x: 44, y, size: 11.5, font: fontBold, color: ink });
      y -= 18;
      page.drawRectangle({ x: 44, y: y - 4, width: 507, height: 20, color: lightBg });
      page.drawText('Tariff Block', { x: 54, y: y + 2, size: 8.5, font: fontBold, color: muted });
      page.drawText('Units (kWh)', { x: 265, y: y + 2, size: 8.5, font: fontBold, color: muted });
      page.drawText('Rate (LKR)', { x: 355, y: y + 2, size: 8.5, font: fontBold, color: muted });
      page.drawText('Amount (LKR)', { x: 458, y: y + 2, size: 8.5, font: fontBold, color: muted });
      y -= 20;

      for (const s of bill.slabs) {
        page.drawText(safePdfText(s.label), { x: 54, y, size: 9, font: fontReg, color: ink });
        page.drawText(s.units.toFixed(1), { x: 265, y, size: 9, font: fontReg, color: ink });
        page.drawText(s.rate.toFixed(2), { x: 355, y, size: 9, font: fontReg, color: ink });
        page.drawText(Math.round(s.amount).toLocaleString('en-LK'), { x: 458, y, size: 9, font: fontBold, color: ink });
        y -= 16;
      }

      page.drawLine({ start: { x: 44, y: y + 6 }, end: { x: 551, y: y + 6 }, thickness: 0.8, color: hairline });
      y -= 8;
      page.drawText('Fixed Monthly Charge', { x: 54, y, size: 9, font: fontReg, color: muted });
      page.drawText(Math.round(bill.fixedCharge).toLocaleString('en-LK'), { x: 458, y, size: 9, font: fontReg, color: ink });
      y -= 15;
      if (includeSscl) {
        page.drawText(`SSCL Levy (${rates.ssclPercent}%)`, { x: 54, y, size: 9, font: fontReg, color: muted });
        page.drawText(Math.round(bill.sscl).toLocaleString('en-LK'), { x: 458, y, size: 9, font: fontReg, color: ink });
        y -= 15;
      }
      page.drawText('Estimated Total Monthly Bill', { x: 54, y, size: 10, font: fontBold, color: ink });
      page.drawText(safePdfText(formatLkr(bill.total)), { x: 442, y, size: 10.5, font: fontBold, color: blue });

      y -= 32;

      // Appliance Audit (if builder mode or enabled appliances exist)
      if (mode === 'builder' && sortedEnabledAppliances.length > 0) {
        page.drawText('Active Home Appliances Breakdown', { x: 44, y, size: 11.5, font: fontBold, color: ink });
        y -= 18;
        page.drawRectangle({ x: 44, y: y - 4, width: 507, height: 20, color: lightBg });
        page.drawText('Appliance', { x: 54, y: y + 2, size: 8.5, font: fontBold, color: muted });
        page.drawText('Load', { x: 268, y: y + 2, size: 8.5, font: fontBold, color: muted });
        page.drawText('Hrs/Day', { x: 345, y: y + 2, size: 8.5, font: fontBold, color: muted });
        page.drawText('kWh/Mo', { x: 412, y: y + 2, size: 8.5, font: fontBold, color: muted });
        page.drawText('Share', { x: 488, y: y + 2, size: 8.5, font: fontBold, color: muted });
        y -= 20;

        for (const item of sortedEnabledAppliances.slice(0, 10)) {
          if (y < 145) break;
          const share = activeTotalKwh > 0 ? (item.monthlyKwh / activeTotalKwh) * 100 : 0;
          page.drawText(safePdfText(item.name.slice(0, 34)), { x: 54, y, size: 8.8, font: fontReg, color: ink });
          page.drawText(`${item.watts}W x ${item.qty}`, { x: 268, y, size: 8.8, font: fontReg, color: muted });
          page.drawText(`${item.hoursPerDay}h`, { x: 345, y, size: 8.8, font: fontReg, color: muted });
          page.drawText(item.monthlyKwh.toFixed(1), { x: 412, y, size: 8.8, font: fontBold, color: ink });
          page.drawText(`${share.toFixed(0)}%`, { x: 488, y, size: 8.8, font: fontReg, color: blue });
          y -= 15;
        }
        y -= 16;
      }

      // AC Servicing Savings Box
      const boxY = Math.max(76, y - 64);
      page.drawRectangle({
        x: 44,
        y: boxY,
        width: 507,
        height: 66,
        color: rgb(0.94, 0.97, 1),
        borderColor: rgb(0.75, 0.85, 1),
        borderWidth: 1,
      });
      page.drawText(`AC EFFICIENCY & SERVICING POTENTIAL (${acEfficiencyGain}% LOWER COOLING DRAW)`, {
        x: 58,
        y: boxY + 46,
        size: 8.5,
        font: fontBold,
        color: blue,
      });
      page.drawText(
        safePdfText(
          `Estimated Monthly Savings: ${formatLkr(efficiencySummary.monthlySavings)}   |   Annual Savings: ${formatLkr(efficiencySummary.annualSavings)}`,
        ),
        { x: 58, y: boxY + 26, size: 11, font: fontBold, color: ink },
      );
      page.drawText(
        safePdfText(
          `Reducing cooling consumption by ${efficiencySummary.savedKwh.toFixed(1)} kWh/mo lowers your bill to ${formatLkr(efficiencySummary.optimizedBill.total)}. Discover verified HVAC technicians on blu.lk.`,
        ),
        { x: 58, y: boxY + 10, size: 8.5, font: fontReg, color: muted },
      );

      // Footer disclaimer
      page.drawText(
        'Generated locally with Blu Digital Tools (blu.lk/tools/electricity). Reference Sri Lanka CEB domestic tariff estimate.',
        { x: 44, y: 34, size: 8, font: fontReg, color: muted },
      );

      const bytes = await pdfDoc.save();
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `blu-electricity-report-${Math.round(bill.units)}kwh.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } finally {
      setExporting(false);
    }
  };

  const whatsappAuditUrl = `https://wa.me/?text=${encodeURIComponent(
    [
      `BLU Sri Lanka CEB Electricity Estimate`,
      `Usage: ${bill.units.toFixed(1)} kWh (${billingDays} days)`,
      `Estimated Monthly Bill: ${formatLkr(bill.total)}`,
      `Daily Avg: ${formatLkr(bill.dailyCost)} | Top Slab: ${bill.highestBlock}`,
      efficiencySummary.monthlySavings > 0
        ? `AC Servicing Savings (${acEfficiencyGain}%): Save ~${formatLkr(efficiencySummary.monthlySavings)}/mo (${formatLkr(efficiencySummary.annualSavings)}/yr)`
        : '',
      'Calculated on blu.lk/tools/electricity',
    ]
      .filter(Boolean)
      .join('\n')
  )}`;

  return (
    <ToolShell
      title={tx('Sri Lanka Electricity & AC Cost Calculator')}
      subtitle={tx('Estimate monthly CEB domestic bills in LKR, audit home appliance usage, and simulate AC servicing savings.')}
      actions={
        <>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-full border border-blu-border bg-white px-3.5 py-2 text-xs font-semibold text-blu-ink transition hover:border-blu-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {tx('Reset')}
          </button>
          <a
            href={whatsappAuditUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-blu-border bg-white px-3.5 py-2 text-xs font-semibold text-blu-ink transition hover:border-blu-ink"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            {tx('WhatsApp Report')}
          </a>
          <button
            type="button"
            onClick={handleDownloadReportPdf}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 rounded-full bg-blu-electric px-4 py-2 text-xs font-semibold text-white transition hover:bg-blu-electricHover disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            {exporting ? tx('Generating PDF…') : tx('Download Energy Report PDF')}
          </button>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Controls & Appliance Builder */}
        <div className="space-y-5 lg:col-span-7">
          {/* Mode Segmented Switcher + Billing Days */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blu-border bg-white p-4">
            <div className="inline-flex rounded-full bg-blu-iceSubtle p-1">
              <button
                type="button"
                onClick={() => setMode('builder')}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  mode === 'builder'
                    ? 'bg-blu-charcoal text-white shadow-sm'
                    : 'text-blu-inkMuted hover:text-blu-ink'
                }`}
              >
                {tx('Home Appliance Builder')}
              </button>
              <button
                type="button"
                onClick={() => setMode('quick')}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  mode === 'quick'
                    ? 'bg-blu-charcoal text-white shadow-sm'
                    : 'text-blu-inkMuted hover:text-blu-ink'
                }`}
              >
                {tx('Quick Units (kWh)')}
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-blu-inkMuted">
              <button
                type="button"
                onClick={() => setShowRateEditor((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-semibold transition ${
                  showRateEditor
                    ? 'border-blu-electric bg-blu-electric/5 text-blu-electric'
                    : 'border-blu-border text-blu-ink hover:border-blu-ink'
                }`}
              >
                <Sliders className="h-3.5 w-3.5" />
                {tx('Edit CEB Rates')}
              </button>
            </div>
          </div>

          {/* Optional Editable CEB Tariff Rates Panel */}
          {showRateEditor && (
            <div className="rounded-2xl border border-blu-electric/20 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blu-border pb-3">
                <div>
                  <h2 className="text-sm font-bold text-blu-ink">
                    {tx('Reference Sri Lanka CEB Domestic Rates (LKR / kWh)')}
                  </h2>
                  <p className="text-xs text-blu-inkMuted">
                    {tx('Pre-filled with reference domestic slabs. Adjust any slab rate if CEB updates tariffs.')}
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-blu-ink">
                  <input
                    type="checkbox"
                    checked={includeSscl}
                    onChange={(e) => setIncludeSscl(e.target.checked)}
                    className="h-4 w-4 rounded accent-blu-electric"
                  />
                  {tx('Include {0}% SSCL', [rates.ssclPercent])}
                </label>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {(
                  [
                    ['lowBlock1', '0-30 kWh (<=60)'],
                    ['lowFixed1', 'Fixed (0-30 kWh)'],
                    ['lowBlock2', '31-60 kWh (<=60)'],
                    ['lowFixed2', 'Fixed (31-60 kWh)'],
                    ['stdBlock1', '0-60 kWh (>60)'],
                    ['stdBlock2', '61-90 kWh'],
                    ['stdFixed2', 'Fixed (61-90 kWh)'],
                    ['stdBlock3', '91-120 kWh'],
                    ['stdFixed3', 'Fixed (91-120 kWh)'],
                    ['stdBlock4', '121-180 kWh'],
                    ['stdFixed4', 'Fixed (121-180 kWh)'],
                    ['stdBlock5', '181+ kWh'],
                    ['stdFixed5', 'Fixed (181+ kWh)'],
                    ['ssclPercent', 'SSCL Tax (%)'],
                  ] as [keyof TariffRates, string][]
                ).map(([key, label]) => (
                  <label key={key} className="block">
                    <span className="text-[11px] font-semibold text-blu-inkMuted">{tx(label)}</span>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={rates[key]}
                      onChange={(e) =>
                        setRates((prev) => ({ ...prev, [key]: Math.max(0, Number(e.target.value) || 0) }))
                      }
                      className="blu-input mt-1 py-1.5 text-xs tabular-nums"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {mode === 'quick' ? (
            /* QUICK UNITS SLIDER PANEL */
            <div className="rounded-2xl border border-blu-border bg-white p-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-blu-inkMuted">
                    {tx('Monthly Electricity Usage')}
                  </span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-display text-4xl font-extrabold tracking-tight text-blu-ink tabular-nums">
                      {quickUnits}
                    </span>
                    <span className="text-sm font-semibold text-blu-inkMuted">{tx('kWh / month')}</span>
                  </div>
                </div>
                <div className="w-32">
                  <label className="text-[11px] font-semibold text-blu-inkMuted">{tx('Exact kWh')}</label>
                  <input
                    type="number"
                    min={0}
                    max={2500}
                    value={quickUnits}
                    onChange={(e) => setQuickUnits(Math.max(0, Math.min(2500, Number(e.target.value) || 0)))}
                    className="blu-input mt-1 py-1.5 text-sm font-bold tabular-nums"
                  />
                </div>
              </div>

              <div className="mt-5">
                <input
                  type="range"
                  min={0}
                  max={600}
                  step={5}
                  value={Math.min(600, quickUnits)}
                  onChange={(e) => setQuickUnits(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-blu-border accent-blu-electric"
                />
                <div className="mt-2 flex justify-between text-[11px] font-medium text-blu-inkMuted tabular-nums">
                  <span>{tx('0 kWh')}</span>
                  <span>{tx('60 kWh')}</span>
                  <span>{tx('120 kWh')}</span>
                  <span>{tx('180 kWh')}</span>
                  <span>{tx('350 kWh')}</span>
                  <span>{tx('600+ kWh')}</span>
                </div>
              </div>

              <div className="mt-6 border-t border-blu-border pt-5">
                <p className="text-xs font-semibold text-blu-inkMuted">{tx('Typical Sri Lankan Households')}</p>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {HOUSEHOLD_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setQuickUnits(preset.kwh)}
                      className={`rounded-xl border p-3 text-left transition ${
                        quickUnits === preset.kwh
                          ? 'border-blu-electric bg-blu-electric/5'
                          : 'border-blu-border bg-blu-iceSubtle/60 hover:border-blu-ink'
                      }`}
                    >
                      <div className="text-xs font-bold text-blu-ink">{tx(preset.label)}</div>
                      <div className="mt-0.5 text-[11px] font-semibold text-blu-inkMuted tabular-nums">
                        {tx(preset.sub)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* HOME APPLIANCE ENERGY BUILDER */
            <div className="rounded-2xl border border-blu-border bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blu-border pb-4">
                <div>
                  <h2 className="text-base font-bold text-blu-ink">{tx('Home Appliances Load Audit')}</h2>
                  <p className="text-xs text-blu-inkMuted">
                    {tx('Toggle appliances, set wattage and daily hours to calculate your exact CEB bill.')}
                  </p>
                </div>
                <div className="flex items-center gap-2 rounded-full bg-blu-iceSubtle px-3 py-1.5 text-xs font-semibold text-blu-ink">
                  <span>{tx('Cycle:')}</span>
                  <input
                    type="number"
                    aria-label={tx('Billing cycle days')}
                    min={1}
                    max={60}
                    value={billingDays}
                    onChange={(e) => setBillingDays(Math.max(1, Math.min(60, Number(e.target.value) || 30)))}
                    className="w-10 bg-transparent text-center font-bold text-blu-electric outline-none tabular-nums"
                  />
                  <span className="text-blu-inkMuted">{tx('days')}</span>
                </div>
              </div>

              <div className="mt-3 divide-y divide-blu-iceSubtle">
                {applianceBreakdowns.map((item) => (
                  <div
                    key={item.id}
                    className={`flex flex-col gap-3 py-3.5 transition sm:flex-row sm:items-center sm:justify-between ${
                      item.enabled ? 'opacity-100' : 'opacity-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => updateAppliance(item.id, { enabled: !item.enabled })}
                        aria-label={tx('Toggle {0}', [tx(item.name)])}
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                          item.enabled
                            ? 'border-blu-electric bg-blu-electric text-white'
                            : 'border-blu-darkSecondary bg-white'
                        }`}
                      >
                        {item.enabled && <Check className="h-3.5 w-3.5" />}
                      </button>
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: categoryColor(item.category) }}
                          />
                          <span className="text-sm font-semibold text-blu-ink">{tx(item.name)}</span>
                        </div>
                        <span className="text-[11px] font-medium text-blu-inkMuted tabular-nums">
                          {item.enabled
                            ? tx('{0} kWh / {1}d', [item.monthlyKwh.toFixed(1), billingDays])
                            : tx('Excluded from estimate')}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pl-8 sm:pl-0">
                      <label className="flex items-center gap-1 rounded-lg bg-blu-iceSubtle px-2 py-1 text-[11px] text-blu-inkMuted">
                        <input
                          type="number"
                          min={1}
                          max={10000}
                          value={item.watts}
                          onChange={(e) =>
                            updateAppliance(item.id, { watts: Math.max(1, Number(e.target.value) || 0) })
                          }
                          className="w-12 bg-transparent text-right font-bold text-blu-ink outline-none tabular-nums"
                        />
                        <span>W</span>
                      </label>
                      <label className="flex items-center gap-1 rounded-lg bg-blu-iceSubtle px-2 py-1 text-[11px] text-blu-inkMuted">
                        <span>x</span>
                        <input
                          type="number"
                          min={1}
                          max={50}
                          value={item.qty}
                          onChange={(e) =>
                            updateAppliance(item.id, { qty: Math.max(1, Number(e.target.value) || 1) })
                          }
                          className="w-8 bg-transparent text-center font-bold text-blu-ink outline-none tabular-nums"
                        />
                      </label>
                      <label className="flex items-center gap-1 rounded-lg bg-blu-iceSubtle px-2 py-1 text-[11px] text-blu-inkMuted">
                        <input
                          type="number"
                          step="0.5"
                          min={0.1}
                          max={24}
                          value={item.hoursPerDay}
                          onChange={(e) =>
                            updateAppliance(item.id, {
                              hoursPerDay: Math.max(0.1, Math.min(24, Number(e.target.value) || 0.5)),
                            })
                          }
                          className="w-10 bg-transparent text-right font-bold text-blu-ink outline-none tabular-nums"
                        />
                        <span>h/d</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => removeAppliance(item.id)}
                        aria-label={tx('Remove {0}', [tx(item.name)])}
                        className="rounded-lg p-1.5 text-blu-darkMuted transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Custom Appliance Row */}
              <form
                onSubmit={handleAddAppliance}
                className="mt-4 grid gap-2 rounded-xl bg-blu-iceSubtle p-3 sm:grid-cols-12"
              >
                <input
                  type="text"
                  aria-label={tx('Custom appliance name')}
                  placeholder={tx('Add appliance (e.g. EV Charger, Rice Cooker)')}
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="rounded-lg border border-blu-border bg-white px-3 py-2 text-xs text-blu-ink outline-none focus:border-blu-electric sm:col-span-5"
                />
                <input
                  type="number"
                  aria-label={tx('Custom appliance wattage')}
                  min={1}
                  placeholder={tx('Watts')}
                  value={newWatts}
                  onChange={(e) => setNewWatts(e.target.value)}
                  className="rounded-lg border border-blu-border bg-white px-2.5 py-2 text-xs text-blu-ink outline-none focus:border-blu-electric tabular-nums sm:col-span-2"
                />
                <input
                  type="number"
                  aria-label={tx('Custom appliance hours per day')}
                  step="0.5"
                  min={0.1}
                  max={24}
                  placeholder={tx('Hrs/day')}
                  value={newHours}
                  onChange={(e) => setNewHours(e.target.value)}
                  className="rounded-lg border border-blu-border bg-white px-2.5 py-2 text-xs text-blu-ink outline-none focus:border-blu-electric tabular-nums sm:col-span-2"
                />
                <select
                  aria-label={tx('Custom appliance category')}
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value as ApplianceCategory)}
                  className="rounded-lg border border-blu-border bg-white px-2 py-2 text-xs text-blu-ink outline-none focus:border-blu-electric sm:col-span-2"
                >
                  <option value="cooling">{tx('Cooling')}</option>
                  <option value="heating">{tx('Heating')}</option>
                  <option value="kitchen">{tx('Kitchen')}</option>
                  <option value="lighting">{tx('Lighting')}</option>
                  <option value="utility">{tx('Utility')}</option>
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-lg bg-blu-charcoal px-3 py-2 text-xs font-semibold text-white transition hover:bg-blu-electric sm:col-span-1"
                  title={tx('Add appliance')}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </form>
            </div>
          )}

          {/* Appliance Energy Share Visual Bar Chart */}
          {mode === 'builder' && sortedEnabledAppliances.length > 0 && (
            <div className="rounded-2xl border border-blu-border bg-white p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-blu-ink">{tx('Energy Share by Appliance')}</h3>
                <span className="text-xs font-semibold text-blu-inkMuted tabular-nums">
                  {tx('{0} kWh total', [activeTotalKwh.toFixed(1)])}
                </span>
              </div>
              <div className="mt-4 space-y-3">
                {sortedEnabledAppliances.slice(0, 6).map((item) => {
                  const pct = activeTotalKwh > 0 ? (item.monthlyKwh / activeTotalKwh) * 100 : 0;
                  const approxLkr = activeTotalKwh > 0 ? (item.monthlyKwh / activeTotalKwh) * bill.total : 0;
                  return (
                    <div key={item.id}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-blu-ink">{tx(item.name)}</span>
                        <span className="font-semibold text-blu-inkMuted tabular-nums">
                          {tx('{0} kWh ({1}%) · ~{2}', [item.monthlyKwh.toFixed(1), pct.toFixed(0), tx(formatLkr(approxLkr))])}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-blu-iceSubtle">
                        <div
                          className="h-full rounded-full transition-[width] duration-300"
                          style={{
                            width: `${Math.max(3, pct)}%`,
                            backgroundColor: categoryColor(item.category),
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Live Bill Card + Slabs + AC Efficiency Simulator */}
        <div className="space-y-5 lg:col-span-5">
          {/* Obsidian Hero Bill Summary */}
          <div className="rounded-3xl bg-blu-charcoal p-6 text-white shadow-sm">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/85">
                <Zap className="h-3.5 w-3.5 text-[#3B82F6]" />
                {tx('CEB Domestic Estimate')}
              </span>
              <span className="text-xs font-semibold text-white/60">{tx('Slab: {0}', [bill.highestBlock])}</span>
            </div>

            <div className="mt-5">
              <p className="text-xs font-medium text-white/60">{tx('Estimated Monthly Bill')}</p>
              <p className="mt-1 font-display text-4xl font-extrabold tracking-tight text-white tabular-nums sm:text-[42px]">
                {tx(formatLkr(bill.total))}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-4">
              <div>
                <p className="text-[11px] text-white/55">{tx('Monthly Units')}</p>
                <p className="mt-0.5 text-sm font-bold text-white tabular-nums">
                  {tx('{0} kWh', [bill.units.toFixed(1)])}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-white/55">{tx('Daily Cost')}</p>
                <p className="mt-0.5 text-sm font-bold text-white tabular-nums">
                  {tx(formatLkr(bill.dailyCost))}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-white/55">{tx('Avg / kWh')}</p>
                <p className="mt-0.5 text-sm font-bold text-white tabular-nums">
                  {tx('LKR {0}', [bill.avgPerKwh.toFixed(1)])}
                </p>
              </div>
            </div>
          </div>

          {/* Progressive Slab Breakdown Table */}
          <div className="rounded-2xl border border-blu-border bg-white p-5">
            <h3 className="text-sm font-bold text-blu-ink">{tx('Tariff Slab Breakdown')}</h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-blu-border text-[11px] font-semibold text-blu-inkMuted">
                    <th className="pb-2">{tx('Slab')}</th>
                    <th className="pb-2 text-right">{tx('kWh')}</th>
                    <th className="pb-2 text-right">{tx('Rate')}</th>
                    <th className="pb-2 text-right">{tx('LKR')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blu-iceSubtle tabular-nums">
                  {bill.slabs.map((slab) => (
                    <tr key={slab.label}>
                      <td className="py-2 font-medium text-blu-ink">{tx(slab.label)}</td>
                      <td className="py-2 text-right text-blu-inkMuted">{slab.units.toFixed(1)}</td>
                      <td className="py-2 text-right text-blu-inkMuted">{slab.rate.toFixed(0)}</td>
                      <td className="py-2 text-right font-semibold text-blu-ink">
                        {Math.round(slab.amount).toLocaleString('en-LK')}
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td className="py-2 text-blu-inkMuted" colSpan={3}>
                      {tx('Fixed Monthly Charge')}
                    </td>
                    <td className="py-2 text-right font-semibold text-blu-ink">
                      {Math.round(bill.fixedCharge).toLocaleString('en-LK')}
                    </td>
                  </tr>
                  {includeSscl && (
                    <tr>
                      <td className="py-2 text-blu-inkMuted" colSpan={3}>
                        {tx('SSCL Levy ({0}%)', [rates.ssclPercent])}
                      </td>
                      <td className="py-2 text-right font-semibold text-blu-ink">
                        {Math.round(bill.sscl).toLocaleString('en-LK')}
                      </td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr className="border-t border-blu-ink/15 text-sm font-bold text-blu-ink tabular-nums">
                    <td className="pt-3" colSpan={3}>
                      {tx('Total Estimate')}
                    </td>
                    <td className="pt-3 text-right text-blu-electric">{tx(formatLkr(bill.total))}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-blu-inkMuted">
              {tx('Reference Sri Lanka domestic progressive slab estimate. Actual CEB/LECO billing may vary slightly by exact meter reading days.')}
            </p>
          </div>

          {/* AC Servicing & 25C Efficiency Savings Simulator */}
          <div className="rounded-2xl border border-blu-electric/20 bg-gradient-to-b from-blu-ice to-white p-5">
            <div className="flex items-center gap-2 text-xs font-bold text-blu-electric">
              <AirVent className="h-4 w-4" />
              {tx('AC Servicing & 25°C Efficiency Simulator')}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-blu-inkSecondary">
              {tx('Dust-clogged coils and low refrigerant push AC units into higher CEB tariff blocks (LKR 65/kWh). Estimate savings from regular servicing and setting AC to 25°C.')}
            </p>

            <div className="mt-4">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-blu-ink">{tx('Cooling Efficiency Gain')}</span>
                <span className="text-blu-electric tabular-nums">{tx('{0}% lower AC draw', [acEfficiencyGain])}</span>
              </div>
              <input
                type="range"
                aria-label={tx('Cooling efficiency gain percentage')}
                min={5}
                max={30}
                step={1}
                value={acEfficiencyGain}
                onChange={(e) => setAcEfficiencyGain(Number(e.target.value))}
                className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#D6E4FF] accent-blu-electric"
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-blu-border bg-white p-3">
                <p className="text-[11px] font-medium text-blu-inkMuted">{tx('Monthly Savings')}</p>
                <p className="mt-0.5 text-lg font-extrabold text-emerald-600 tabular-nums">
                  {tx(formatLkr(efficiencySummary.monthlySavings))}
                </p>
                <p className="text-[11px] text-blu-inkMuted tabular-nums">
                  {tx('-{0} kWh / mo', [efficiencySummary.savedKwh.toFixed(1)])}
                </p>
              </div>
              <div className="rounded-xl border border-blu-border bg-white p-3">
                <p className="text-[11px] font-medium text-blu-inkMuted">{tx('Annual Savings')}</p>
                <p className="mt-0.5 text-lg font-extrabold text-blu-ink tabular-nums">
                  {tx(formatLkr(efficiencySummary.annualSavings))}
                </p>
                <p className="text-[11px] text-blu-inkMuted tabular-nums">
                  {efficiencySummary.paybackMonths > 0 && efficiencySummary.paybackMonths < 24
                    ? tx('Tune-up pays back in ~{0} mo', [efficiencySummary.paybackMonths.toFixed(1)])
                    : tx('Lower peak slab exposure')}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/professionals/hvac-refrigeration"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-blu-charcoal px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blu-electric"
              >
                {tx('Find HVAC Technicians')}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/professionals/electrical-industrial-wiring"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-blu-border bg-white px-4 py-2.5 text-xs font-semibold text-blu-ink transition hover:border-blu-ink"
              >
                {tx('Find Electricians')}
              </Link>
            </div>
          </div>

          {/* Quick Energy Tips Strip */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-blu-border bg-white p-3">
              <Wind className="h-4 w-4 text-blu-electric" />
              <p className="mt-2 text-[11px] font-bold text-blu-ink">{tx('Clean Filters')}</p>
              <p className="mt-0.5 text-[10px] leading-snug text-blu-inkMuted">
                {tx('Wash AC mesh every 30 days in Colombo humidity.')}
              </p>
            </div>
            <div className="rounded-xl border border-blu-border bg-white p-3">
              <Flame className="h-4 w-4 text-rose-500" />
              <p className="mt-2 text-[11px] font-bold text-blu-ink">{tx('Geyser Timer')}</p>
              <p className="mt-0.5 text-[10px] leading-snug text-blu-inkMuted">
                {tx('Switch off storage heaters after showers.')}
              </p>
            </div>
            <div className="rounded-xl border border-blu-border bg-white p-3">
              <Lightbulb className="h-4 w-4 text-amber-500" />
              <p className="mt-2 text-[11px] font-bold text-blu-ink">{tx('180+ Cliff')}</p>
              <p className="mt-0.5 text-[10px] leading-snug text-blu-inkMuted">
                {tx('Units above 180 kWh cost over 3x lower slabs.')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
