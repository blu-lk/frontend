'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Briefcase,
  Calculator,
  CalendarClock,
  Code2,
  FileSignature,
  FileSpreadsheet,
  FileText,
  GitBranch,
  Home,
  IdCard,
  ImageIcon,
  Layers,
  LayoutGrid,
  PenTool,
  QrCode,
  Receipt,
  ShieldCheck,
  Zap,
} from 'lucide-react';

export const TOOL_SUITES = [
  // Pro & Growth Suite
  { id: 'card', group: 'growth', href: '/tools/card', name: 'Blu Business Card', short: 'Card', icon: IdCard, desc: 'Digital business card with QR code, WhatsApp link & .vcf contact download.' },
  { id: 'portfolio', group: 'growth', href: '/tools/portfolio', name: 'Pro Portfolio', short: 'Portfolio', icon: Briefcase, desc: 'Showcase your trade bio, service rates & completed project photos.' },
  { id: 'warranty', group: 'growth', href: '/tools/warranty', name: 'Job Completion & Warranty', short: 'Warranty', icon: ShieldCheck, desc: 'Signed job completion & warranty certificate PDF with dual touch signatures.' },
  { id: 'electricity', group: 'growth', href: '/tools/electricity', name: 'Electricity & AC Calculator', short: 'Power', icon: Zap, desc: 'Sri Lanka CEB domestic tariff & appliance LKR cost calculator with AC savings.' },
  { id: 'bookings', group: 'growth', href: '/tools/bookings', name: 'Blu Bookings', short: 'Bookings', icon: CalendarClock, desc: 'Publish appointment slots and manage direct customer requests.' },
  { id: 'home', group: 'growth', href: '/tools/home', name: 'Blu Home Tracker', short: 'Home', icon: Home, desc: 'Track home appliances, warranties, AC servicing & inspection checklists.' },
  { id: 'estimate', group: 'growth', href: '/tools/estimate', name: '16 Home Estimators', short: 'Estimate', icon: Calculator, desc: 'Paint, tile, concrete, solar, electricity, tank, renovation & trade math.' },
  { id: 'studio', group: 'growth', href: '/tools/studio', name: 'Before & After Studio', short: 'Studio', icon: Layers, desc: 'Before/after job photo slider, service promo posters & job cards.' },
  // Core Productivity & Utility Suite
  { id: 'sign', group: 'core', href: '/tools/sign', name: 'Visual PDF Signer', short: 'Sign PDF', icon: FileSignature, desc: 'Draw or type your signature, place it visually on any PDF & download locally.' },
  { id: 'business', group: 'core', href: '/tools/business', name: 'Invoices & Quotes', short: 'Invoices', icon: Receipt, desc: 'Print-ready LKR invoices, quotations, margin, break-even & job quotes.' },
  { id: 'pdf', group: 'core', href: '/tools/pdf', name: 'PDF Studio', short: 'PDF', icon: FileText, desc: 'Merge, split, rotate, watermark, page numbers & images to PDF.' },
  { id: 'sheets', group: 'core', href: '/tools/sheets', name: 'Formula Sheets', short: 'Sheets', icon: FileSpreadsheet, desc: 'Spreadsheet grid with SUM/AVG/MIN/MAX formulas & CSV import/export.' },
  { id: 'docs', group: 'core', href: '/tools/docs', name: 'Docs & Notes', short: 'Docs', icon: PenTool, desc: 'Distraction-free Markdown editor with local auto-save & cloud sync.' },
  { id: 'image', group: 'core', href: '/tools/image', name: 'Image Optimizer', short: 'Image', icon: ImageIcon, desc: 'Compress WebP/JPEG/PNG, resize, rotate, watermark & pixel color picker.' },
  { id: 'qr', group: 'core', href: '/tools/qr', name: 'QR Studio', short: 'QR', icon: QrCode, desc: 'Live URL, Wi-Fi, WhatsApp, vCard, phone & text QR generator (PNG/SVG/PDF).' },
  { id: 'diagrams', group: 'core', href: '/tools/diagrams', name: 'Diagram Canvas', short: 'Diagrams', icon: GitBranch, desc: 'Drag-and-drop flowchart nodes & arrows with SVG export.' },
  { id: 'developer', group: 'core', href: '/tools/developer', name: 'Developer Utilities', short: 'Dev', icon: Code2, desc: 'JSON/YAML/CSV, JWT decoder, Regex tester, SHA-256, Base64 & UUID.' },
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
  const pathname = usePathname();

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-[#F5F5F7] pb-16">
      {/* Compact Desktop App Switcher Strip aligned cleanly to 68px frosted navbar */}
      <div className="sticky top-[68px] z-30 border-b border-black/[0.06] bg-white/80 backdrop-blur-2xl backdrop-saturate-[180%] print:hidden">
        <div className="blu-container flex h-12 items-center justify-between gap-4">
          <div className="blu-no-scrollbar flex items-center gap-1 overflow-x-auto">
            <Link
              href="/tools"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[#6E6E73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F]"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              All ({TOOL_SUITES.length})
            </Link>
            <span className="mx-1 h-4 w-px shrink-0 bg-[#E5E5EA]" />
            {TOOL_SUITES.map((s) => {
              const active = pathname === s.href;
              return (
                <Link
                  key={s.id}
                  href={s.href}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#0055FF] text-white'
                      : 'text-[#6E6E73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F]'
                  }`}
                >
                  <s.icon className="h-3.5 w-3.5" />
                  {s.short}
                </Link>
              );
            })}
          </div>

          <span className="hidden shrink-0 items-center gap-1.5 text-[11px] font-medium text-[#6E6E73] xl:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Private · runs in browser
          </span>
        </div>
      </div>

      {/* Single-Row Workspace Header */}
      <div className="blu-container pt-6">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center print:hidden">
          <div>
            <h1 className="font-display text-xl font-bold tracking-[-0.025em] text-[#1D1D1F] sm:text-2xl">
              {title}
            </h1>
            <p className="mt-0.5 text-xs text-[#6E6E73]">{subtitle}</p>
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>

        {children}
      </div>
    </div>
  );
}
