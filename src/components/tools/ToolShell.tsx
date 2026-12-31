'use client';

import Link from 'next/link';
import { useT } from '@/lib/i18n';
import { usePathname } from 'next/navigation';
import {
  Briefcase,
  Cable,
  Calculator,
  ClipboardCheck,
  Code2,
  Droplets,
  FileSignature,
  FileSpreadsheet,
  FileText,
  GitBranch,
  IdCard,
  ImageIcon,
  Layers,
  LayoutGrid,
  PenTool,
  QrCode,
  Receipt,
  ShieldCheck,
  Snowflake,
  Sun,
  Users,
  Zap,
} from 'lucide-react';

export const TOOL_SUITES = [
  // Priority Trade Toolkit (Shown prominently)
  { id: 'studio', group: 'trade', secondary: false, href: '/tools/studio', name: 'Before & After Studio', short: 'Studio', icon: Layers, desc: 'Drag-and-compare before/after proof cards (PNG/JPG/WhatsApp) & trade promo posters.' },
  { id: 'business', group: 'trade', secondary: false, href: '/tools/business', name: 'Invoices & Quotes', short: 'Invoices', icon: Receipt, desc: 'Downloadable A4 LKR quotations & invoices with bank details, WhatsApp share & margin math.' },
  { id: 'warranty', group: 'trade', secondary: false, href: '/tools/warranty', name: 'Job Completion & Warranty', short: 'Warranty', icon: ShieldCheck, desc: 'Signed job completion & warranty certificate PDF with dual touch signatures.' },
  { id: 'crew', group: 'trade', secondary: false, href: '/tools/crew', name: 'Crew Wages & Job Profit', short: 'Crew Pay', icon: Users, desc: 'Track Baas & helper daily rates, half-days, advances paid, site expenses & net profit.' },
  { id: 'estimate', group: 'trade', secondary: false, href: '/tools/estimate', name: '16 Trade Estimators', short: 'Estimate', icon: Calculator, desc: 'Concrete sand/metal cubes, 50kg cement bags, plaster, blocks, tiles, paint, roofing & steel.' },
  { id: 'hvac', group: 'trade', secondary: false, href: '/tools/hvac', name: 'AC BTU & Pipe Sizer', short: 'AC Sizer', icon: Snowflake, desc: 'Tropical BTU cooling load, Inverter AC capacity, copper pipe sizes, MCB & CEB cost.' },
  { id: 'plumbing', group: 'trade', secondary: false, href: '/tools/plumbing', name: 'Plumbing & Pump Sizer', short: 'Plumbing', icon: Droplets, desc: 'Overhead PE tank size, booster pump HP, Total Dynamic Head & PPR/uPVC pipe diameters.' },
  { id: 'wire-sizing', group: 'trade', secondary: false, href: '/tools/wire-sizing', name: 'Wire Gauge & MCB Sizer', short: 'Wire Sizer', icon: Cable, desc: 'BS 7671 230V/400V copper cable size, MCB rating, voltage drop & conduit calculator.' },
  { id: 'solar', group: 'trade', secondary: false, href: '/tools/solar', name: 'Solar PV & CEB Sizer', short: 'Solar PV', icon: Sun, desc: 'Sri Lanka rooftop solar kWp, panel count, inverter phase & roof area estimator.' },
  { id: 'electricity', group: 'trade', secondary: false, href: '/tools/electricity', name: 'Electricity & AC Calculator', short: 'Power', icon: Zap, desc: 'Sri Lanka CEB domestic tariff & appliance LKR cost calculator with AC savings.' },
  { id: 'handover', group: 'trade', secondary: false, href: '/tools/handover', name: 'Site Handover Checklist', short: 'Handover', icon: ClipboardCheck, desc: 'Commissioning checklists for Electrical, HVAC, Solar, Plumbing, Masonry & Welding.' },
  { id: 'sign', group: 'trade', secondary: false, href: '/tools/sign', name: 'Visual PDF Signer', short: 'Sign PDF', icon: FileSignature, desc: 'Draw or type your signature, place it visually on any PDF & download locally.' },
  { id: 'qr', group: 'trade', secondary: false, href: '/tools/qr', name: 'QR Studio', short: 'QR', icon: QrCode, desc: 'WhatsApp chat, vCard contact, BLU profile URL, phone & Wi-Fi QR generator (PNG/SVG/PDF).' },
  // Supporting Document & Profile Utilities
  { id: 'pdf', group: 'docs', secondary: false, href: '/tools/pdf', name: 'PDF Studio', short: 'PDF', icon: FileText, desc: 'Merge, split, rotate, watermark, page numbers & images to PDF.' },
  { id: 'image', group: 'docs', secondary: false, href: '/tools/image', name: 'Image Optimizer', short: 'Image', icon: ImageIcon, desc: 'Compress WebP/JPEG/PNG, resize, rotate, watermark & pixel color picker.' },
  { id: 'sheets', group: 'docs', secondary: false, href: '/tools/sheets', name: 'Formula Sheets', short: 'Sheets', icon: FileSpreadsheet, desc: 'Spreadsheet grid with SUM/AVG/MIN/MAX formulas & CSV import/export.' },
  { id: 'docs', group: 'docs', secondary: false, href: '/tools/docs', name: 'Docs & Notes', short: 'Docs', icon: PenTool, desc: 'Distraction-free Markdown editor with local auto-save & cloud sync.' },
  { id: 'card', group: 'docs', secondary: false, href: '/tools/card', name: 'Quick Business Card', short: 'Card', icon: IdCard, desc: 'Standalone digital business card builder (integrated into every Blu Profile).' },
  { id: 'portfolio', group: 'docs', secondary: false, href: '/tools/portfolio', name: 'Quick Portfolio PDF', short: 'Portfolio', icon: Briefcase, desc: 'Standalone portfolio PDF builder (integrated into every Blu Profile).' },
  // Unlisted Secondary Technical Utilities (Preserved on disk, hidden from primary nav)
  { id: 'diagrams', group: 'other', secondary: true, href: '/tools/diagrams', name: 'Diagram Canvas', short: 'Diagrams', icon: GitBranch, desc: 'Drag-and-drop flowchart nodes & arrows with SVG export.' },
  { id: 'developer', group: 'other', secondary: true, href: '/tools/developer', name: 'Developer Utilities', short: 'Dev', icon: Code2, desc: 'JSON/YAML/CSV, JWT decoder, Regex tester, SHA-256, Base64 & UUID.' },
] as const;

export function ToolShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle: string;
  badge?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const tx = useT();
  const pathname = usePathname();
  const primarySuites = TOOL_SUITES.filter((s) => !s.secondary);

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-blu-warm pb-16">
      <div className="sticky top-[76px] z-30 border-b border-blu-border bg-white/95 backdrop-blur-2xl backdrop-saturate-[180%] print:hidden">
        <div className="blu-container flex h-12 items-center justify-between gap-4">
          <div className="blu-no-scrollbar flex items-center gap-1 overflow-x-auto">
            <Link
              href="/tools"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-blu-inkSecondary hover:bg-blu-warm hover:text-blu-ink"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              {tx('Toolkit ({0})', [primarySuites.length])}
            </Link>
            <span className="mx-1 h-4 w-px shrink-0 bg-blu-border" />
            {primarySuites.map((s) => {
              const active = pathname === s.href;
              return (
                <Link
                  key={s.id}
                  href={s.href}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-blu-electric text-white'
                      : 'text-blu-inkSecondary hover:bg-blu-warm hover:text-blu-ink'
                  }`}
                >
                  <s.icon className="h-3.5 w-3.5" />
                  {tx(s.short)}
                </Link>
              );
            })}
          </div>

          <span className="hidden shrink-0 items-center gap-1.5 text-[11px] font-medium text-blu-inkMuted xl:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {tx('Private · runs in browser')}
          </span>
        </div>
      </div>

      <div className="blu-container pt-6">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center print:hidden">
          <div>
            <h1 className="font-display text-xl font-bold tracking-[-0.025em] text-blu-ink sm:text-2xl">
              {title}
            </h1>
            <p className="mt-0.5 text-xs text-blu-inkMuted">{subtitle}</p>
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>

        {children}
      </div>
    </div>
  );
}
