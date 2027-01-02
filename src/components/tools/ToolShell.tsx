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
  Compass,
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
  Percent,
  QrCode,
  Receipt,
  ShieldCheck,
  Snowflake,
  Sun,
  Users,
  Zap,
} from 'lucide-react';

export type ToolCategory = 'money' | 'electrical' | 'hvac_plumbing' | 'site_math' | 'docs_media';

export const TOOL_SUITES = [
  // Quotes, Money & Job Management (Reddit #1 most requested category)
  { id: 'business', group: 'trade', category: 'money' as ToolCategory, secondary: false, href: '/tools/business', name: 'LKR Invoices & Quotes', short: 'Invoices', icon: Receipt, desc: 'Generate downloadable A4 LKR quotations & invoices with bank details and 1-tap WhatsApp sharing.' },
  { id: 'pricing', group: 'trade', category: 'money' as ToolCategory, secondary: false, href: '/tools/pricing', name: 'Job Quote & Markup', short: 'Pricing', icon: Percent, desc: 'Calculate true profit margin vs. markup, 10% material waste, crew labour, and deposit split in LKR.' },
  { id: 'crew', group: 'trade', category: 'money' as ToolCategory, secondary: false, href: '/tools/crew', name: 'Crew Wages & Site Profit', short: 'Crew Wages', icon: Users, desc: 'Track Baas & helper daily rates, half-days, mid-week advances, hardware costs, and net job profit.' },
  { id: 'warranty', group: 'trade', category: 'money' as ToolCategory, secondary: false, href: '/tools/warranty', name: 'Job Completion & Warranty', short: 'Warranty', icon: ShieldCheck, desc: 'Issue dual-signed A4 completion & warranty certificate PDFs on site to protect your work.' },

  // Photos, Digital Card & Site Docs
  { id: 'studio', group: 'trade', category: 'docs_media' as ToolCategory, secondary: false, href: '/tools/studio', name: 'Before & After Studio', short: 'Studio', icon: Layers, desc: 'Create side-by-side before/after job proof cards (PNG/JPG/WhatsApp) & clean trade promo posters.' },
  { id: 'card', group: 'docs', category: 'docs_media' as ToolCategory, secondary: false, href: '/tools/card', name: 'Digital Business Card', short: 'Card', icon: IdCard, desc: 'Upload your portrait photo and export a crisp PNG, printable PDF, and scannable vCard QR.' },

  // Electrical & Solar Field Calculators
  { id: 'wire-sizing', group: 'trade', category: 'electrical' as ToolCategory, secondary: false, href: '/tools/wire-sizing', name: 'Wire Gauge & MCB Sizer', short: 'Wire Sizer', icon: Cable, desc: 'BS 7671 230V/400V copper cable size, MCB rating, voltage drop & PVC conduit sizing.' },
  { id: 'solar', group: 'trade', category: 'electrical' as ToolCategory, secondary: false, href: '/tools/solar', name: 'Solar PV & CEB Sizer', short: 'Solar PV', icon: Sun, desc: 'Sri Lanka rooftop solar kWp, panel count, inverter phase & roof area estimator.' },
  { id: 'electricity', group: 'trade', category: 'electrical' as ToolCategory, secondary: false, href: '/tools/electricity', name: 'CEB Power & AC Cost', short: 'Power', icon: Zap, desc: 'Sri Lanka CEB domestic tariff & appliance LKR monthly bill calculator with AC savings.' },

  // HVAC & Plumbing Field Calculators
  { id: 'hvac', group: 'trade', category: 'hvac_plumbing' as ToolCategory, secondary: false, href: '/tools/hvac', name: 'AC BTU & Pipe Sizer', short: 'AC Sizer', icon: Snowflake, desc: 'Tropical BTU cooling load, Inverter AC capacity, copper pipe sizes, MCB & CEB cost.' },
  { id: 'plumbing', group: 'trade', category: 'hvac_plumbing' as ToolCategory, secondary: false, href: '/tools/plumbing', name: 'Plumbing & Pump Sizer', short: 'Plumbing', icon: Droplets, desc: 'Overhead PE tank size, booster pump HP, Total Dynamic Head & PPR/uPVC pipe diameters.' },

  // Masonry, Carpentry & Site Field Math
  { id: 'field-math', group: 'trade', category: 'site_math' as ToolCategory, secondary: false, href: '/tools/field-math', name: 'Field Math, Slope & Conduit', short: 'Field Math', icon: Compass, desc: 'Feet-inches/mm/perches, pipe drainage slope, conduit offset bends & staircase/rafter layout.' },
  { id: 'estimate', group: 'trade', category: 'site_math' as ToolCategory, secondary: false, href: '/tools/estimate', name: '16 Trade Estimators', short: 'Estimate', icon: Calculator, desc: 'Concrete sand/metal cubes, 50kg cement bags, plaster, blocks, tiles, paint, roofing & steel.' },
  { id: 'handover', group: 'trade', category: 'site_math' as ToolCategory, secondary: false, href: '/tools/handover', name: 'Site Handover Checklist', short: 'Handover', icon: ClipboardCheck, desc: 'Commissioning checklists for Electrical, HVAC, Solar, Plumbing, Masonry & Welding.' },

  // Supporting Document, Image & QR Utilities
  { id: 'sign', group: 'trade', category: 'docs_media' as ToolCategory, secondary: false, href: '/tools/sign', name: 'Visual PDF Signer', short: 'Sign PDF', icon: FileSignature, desc: 'Draw or type your signature, place it visually on any PDF & download locally.' },
  { id: 'qr', group: 'trade', category: 'docs_media' as ToolCategory, secondary: false, href: '/tools/qr', name: 'QR Code Studio', short: 'QR', icon: QrCode, desc: 'WhatsApp chat, vCard contact, BLU profile URL, phone & Wi-Fi QR generator (PNG/SVG/PDF).' },
  { id: 'pdf', group: 'docs', category: 'docs_media' as ToolCategory, secondary: false, href: '/tools/pdf', name: 'PDF Studio', short: 'PDF', icon: FileText, desc: 'Merge, split, rotate, watermark, page numbers & images to PDF locally in your browser.' },
  { id: 'image', group: 'docs', category: 'docs_media' as ToolCategory, secondary: false, href: '/tools/image', name: 'Image Optimizer', short: 'Image', icon: ImageIcon, desc: 'Compress WebP/JPEG/PNG, resize for WhatsApp, rotate, watermark & pick pixel colors.' },
  { id: 'sheets', group: 'docs', category: 'docs_media' as ToolCategory, secondary: false, href: '/tools/sheets', name: 'BOQ & Formula Sheets', short: 'Sheets', icon: FileSpreadsheet, desc: 'Multi-sheet BOQ spreadsheet with SUM/AVG/MIN/MAX formulas, WhatsApp summary & CSV export.' },
  { id: 'docs', group: 'docs', category: 'docs_media' as ToolCategory, secondary: false, href: '/tools/docs', name: 'Site Notes & Scope Writer', short: 'Site Notes', icon: PenTool, desc: 'Site inspection notes, scope agreements & hardware lists with trade templates & WhatsApp share.' },
  { id: 'portfolio', group: 'docs', category: 'docs_media' as ToolCategory, secondary: false, href: '/tools/portfolio', name: 'Quick Portfolio PDF', short: 'Portfolio', icon: Briefcase, desc: 'Standalone portfolio PDF builder with project photos (integrated into every BLU Profile).' },

  // Unlisted Secondary Technical Utilities (Preserved on disk, hidden from primary nav)
  { id: 'diagrams', group: 'other', category: 'docs_media' as ToolCategory, secondary: true, href: '/tools/diagrams', name: 'Diagram Canvas', short: 'Diagrams', icon: GitBranch, desc: 'Drag-and-drop flowchart nodes & arrows with SVG export.' },
  { id: 'developer', group: 'other', category: 'docs_media' as ToolCategory, secondary: true, href: '/tools/developer', name: 'Developer Utilities', short: 'Dev', icon: Code2, desc: 'JSON/YAML/CSV, JWT decoder, Regex tester, SHA-256, Base64 & UUID.' },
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
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-blu-inkSecondary transition-colors hover:bg-blu-warm hover:text-blu-ink"
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              {tx('All Tools ({0})', [primarySuites.length])}
            </Link>
            <span className="mx-1 h-4 w-px shrink-0 bg-blu-border" />
            {primarySuites.map((s) => {
              const active = pathname === s.href;
              return (
                <Link
                  key={s.id}
                  href={s.href}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-blu-electric text-white'
                      : 'text-blu-inkSecondary hover:bg-blu-warm hover:text-blu-ink'
                  }`}
                >
                  <s.icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {tx(s.short)}
                </Link>
              );
            })}
          </div>

          <span className="hidden shrink-0 items-center gap-1.5 text-[11px] font-semibold text-blu-inkMuted xl:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            {tx('Free · Instant Download')}
          </span>
        </div>
      </div>

      <div className="blu-container pt-6">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center print:hidden">
          <div className="min-w-0">
            <h1 className="font-display text-xl font-extrabold tracking-[-0.025em] text-blu-ink sm:text-2xl">
              {title}
            </h1>
            <p className="mt-0.5 text-xs text-blu-inkSecondary">{subtitle}</p>
          </div>
          {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
        </div>

        {children}
      </div>
    </div>
  );
}
