'use client';

import Link from 'next/link';
import { useT } from '@/lib/i18n';
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Briefcase,
  Building2,
  Camera,
  CheckCircle2,
  Clock,
  FileText,
  Layers,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';

interface DemoCompany {
  initials: string;
  name: string;
  industry: string;
  district: string;
  staff: string;
  openRoles: number;
  tagline: string;
  trades: string[];
}

interface DemoOpportunity {
  title: string;
  company: string;
  district: string;
  employmentType: string;
  nvq: string;
  salary: string;
  skills: string[];
  summary: string;
}

interface DemoUpdate {
  kind: 'before_after' | 'update' | 'article';
  kindLabel: string;
  authorName: string;
  authorInitials: string;
  authorRole: string;
  district: string;
  nvq?: string;
  trade: string;
  title: string;
  body: string;
  image: string;
  meta: string;
}

interface DemoBlogCard {
  category: string;
  author: string;
  readMinutes: number;
  title: string;
  excerpt: string;
  image: string;
}

const DEMO_COMPANIES: DemoCompany[] = [
  {
    initials: 'LG',
    name: 'LankaGrid MEP Engineering (Pvt) Ltd',
    industry: 'Electrical & Industrial MEP',
    district: 'Colombo',
    staff: '50-100',
    openRoles: 3,
    tagline:
      'Commercial 3-phase switchgear, hospital standby generators, and BS 7671 industrial wiring installations.',
    trades: ['3-Phase Wiring', 'Switchgear', 'NVQ Apprentices'],
  },
  {
    initials: 'CS',
    name: 'CeylonSun Solar & Energy Solutions',
    industry: 'Solar PV & Renewable EPC',
    district: 'Gampaha',
    staff: '20-50',
    openRoles: 2,
    tagline:
      'CEB grid-tied rooftop solar installations, lithium battery backups, and net-metering engineering across Western Province.',
    trades: ['Rooftop Solar PV', 'Hybrid Inverters', 'Net Metering'],
  },
  {
    initials: 'KC',
    name: 'Kandy CoolAir HVAC Services',
    industry: 'HVAC & Commercial Refrigeration',
    district: 'Kandy',
    staff: '10-25',
    openRoles: 2,
    tagline:
      'Inverter VRF/VRV commercial chillers, hotel air-conditioning maintenance, and cold-room plant servicing.',
    trades: ['VRF / VRV', 'Inverter AC', 'Cold Rooms'],
  },
];

const DEMO_OPPORTUNITIES: DemoOpportunity[] = [
  {
    title: 'Senior Industrial Electrician (3-Phase & DB Panels)',
    company: 'LankaGrid MEP Engineering (Pvt) Ltd',
    district: 'Colombo',
    employmentType: 'Full-Time',
    nvq: 'Min NVQ Level 4',
    salary: 'LKR 125,000 - 165,000 / monthly',
    skills: ['3-Phase DB', 'BS 7671', 'Earth Loop Testing'],
    summary:
      'Lead panel dressing, ATS changeover commissioning, and preventive switchgear inspections for commercial buildings in Colombo 02-07.',
  },
  {
    title: 'Solar PV Roof Installer & Commissioning Technician',
    company: 'CeylonSun Solar & Energy Solutions',
    district: 'Gampaha',
    employmentType: 'Full-Time',
    nvq: 'Min NVQ Level 3',
    salary: 'LKR 95,000 - 135,000 / monthly',
    skills: ['Rooftop Solar', 'DC Combiner', 'CEB Net Metering'],
    summary:
      'Mount aluminium rails, string inverters, DC surge arresters, and complete commissioning handover checklists for 5kW to 40kW rooftops.',
  },
  {
    title: 'HVAC & VRF Technical Apprentice',
    company: 'Kandy CoolAir HVAC Services',
    district: 'Kandy',
    employmentType: 'Apprenticeship',
    nvq: 'VTA / NAITA / CGTTI Trainee',
    salary: 'LKR 55,000 - 75,000 / monthly',
    skills: ['Split Inverter AC', 'Copper Brazing', 'Vacuum Testing'],
    summary:
      'Hands-on hospitality HVAC apprenticeship working alongside senior VRF technicians with verified work-history affiliation on BLU.',
  },
];

const DEMO_UPDATES: DemoUpdate[] = [
  {
    kind: 'before_after',
    kindLabel: 'Before & After',
    authorName: 'Ruwan Jayasinghe',
    authorInitials: 'RJ',
    authorRole: 'Licensed Electrician',
    district: 'Colombo',
    nvq: 'NVQ Level 4',
    trade: 'Electrical & Industrial Wiring',
    title: '100A 3-Phase Commercial DB Panel Rewire in Nugegoda',
    body: 'Replaced overloaded unlabelled breakers with a balanced 3-phase Schneider distribution board, 30mA RCCB protection, copper earth bar, and full circuit ferrule tags. Earth fault loop impedance verified at 0.42 ohm before handover.',
    image: '/images/workforce/electrical-craft.jpg',
    meta: 'Documented with Before & After Studio',
  },
  {
    kind: 'update',
    kindLabel: 'Work Update',
    authorName: 'Amila Bandara',
    authorInitials: 'AB',
    authorRole: 'HVAC & Refrigeration Specialist',
    district: 'Kandy',
    nvq: 'NVQ Level 4',
    trade: 'HVAC & Refrigeration',
    title: '4-Unit VRF Outdoor Condenser Commissioning in Peradeniya',
    body: 'Finished copper header brazing under nitrogen purge, pressure-tested at 40 bar for 24 hours, and pulled vacuum down to 420 microns before opening service valves for a 22-room boutique hotel.',
    image: '/images/workforce/hvac-plant.jpg',
    meta: 'Field Commissioning Log',
  },
  {
    kind: 'article',
    kindLabel: 'Worker Blog',
    authorName: 'Nimal Fernando',
    authorInitials: 'NF',
    authorRole: 'Solar PV & MEP Lead',
    district: 'Galle',
    nvq: 'NVQ Level 5',
    trade: 'Solar PV & Renewable Energy',
    title: '5 Technical Checks Before Approving a 5kW Rooftop Solar Quote in Sri Lanka',
    body: 'Before signing any rooftop solar quotation, confirm 4mm2/6mm2 UV-rated DC solar cable, Type-2 DC & AC surge arresters, dedicated copper earth rod resistance, hot-dip galvanized brackets, and CEB net-accounting inspection scope.',
    image: '/images/workforce/solar-colombo.jpg',
    meta: '4 min read',
  },
];

const DEMO_WORKER_BLOGS: DemoBlogCard[] = [
  {
    category: 'Electrical Safety',
    author: 'Ruwan Jayasinghe · Colombo',
    readMinutes: 4,
    title: 'How to Size a 30mA RCCB and Earthing Pit for Sri Lankan Homes',
    excerpt:
      'A practical guide for electricians and homeowners on preventing nuisance tripping, balancing lighting and AC circuits, and verifying earth resistance during rainy months.',
    image: '/images/workforce/electrical-craft.jpg',
  },
  {
    category: 'HVAC Maintenance',
    author: 'Amila Bandara · Kandy',
    readMinutes: 3,
    title: 'Why Inverter AC Units Lose Cooling in Humid Coastal Districts',
    excerpt:
      'Step-by-step coil wash intervals, condensate drain flushing, and flare-nut torque checks that cut CEB monthly AC bills by up to 20 percent.',
    image: '/images/workforce/hvac-plant.jpg',
  },
  {
    category: 'Solar PV & Energy',
    author: 'Nimal Fernando · Galle',
    readMinutes: 5,
    title: 'Monsoon Proofing Rooftop Solar Arrays & DC Isolators',
    excerpt:
      'How to prevent water ingress inside MC4 connectors, mount lightning arresters properly, and prepare clean single-line diagrams for CEB clearance.',
    image: '/images/workforce/solar-colombo.jpg',
  },
];

const COMPANY_BENEFITS = [
  {
    icon: Building2,
    title: 'Branded Company Profile',
    desc: 'Publish your official blu.lk/company page with logo, trades, districts covered, and open vacancies.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Employer Badge',
    desc: 'Submit your Sri Lankan Business Registration for admin review so skilled workers apply with confidence.',
  },
  {
    icon: Briefcase,
    title: 'One-Tap Skilled Hiring',
    desc: 'Post domestic full-time, contract, or apprenticeship roles and receive structured Blu Profile & NVQ snapshots.',
  },
  {
    icon: Users,
    title: 'Team Affiliations & Talent Search',
    desc: 'Verify past and current employees, filter NVQ technicians across 25 districts, and manage shortlists in one dashboard.',
  },
];

export function CompaniesBenefitsAndDemoSection({ hasLiveCompanies }: { hasLiveCompanies: boolean }) {
  const tx = useT();

  return (
    <div className="mt-10 space-y-10">
      {/* Subsection 1: What Companies Get on BLU */}
      <section className="rounded-panel border border-blu-border bg-white p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-blu-border pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="blu-eyebrow blu-peak-rule">{tx('What Companies Get on BLU')}</p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em] text-blu-ink sm:text-3xl">
              {tx('Built for Sri Lankan Contractors, Workshops & Engineering Teams')}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-blu-inkSecondary">
              {tx('Everything your hiring team needs to attract NVQ-qualified electricians, HVAC technicians, solar installers, plumbers, mechanics, and vocational apprentices.')}
            </p>
          </div>
          <Link
            href="/companies/register"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-blu-electric px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blu-electricHover"
          >
            {tx('Create Company Profile Free')}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {COMPANY_BENEFITS.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-blu-border bg-blu-warm/50 p-5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blu-charcoal text-white">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-sm font-bold text-blu-ink">
                {tx(item.title)}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-blu-inkSecondary">
                {tx(item.desc)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Subsection 2: Sample / Demo Company Display Preview */}
      <section className="rounded-panel border border-blu-border bg-white p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-800">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {tx('Demo Preview · Sample Display')}
            </div>
            <h2 className="mt-2.5 font-display text-xl font-extrabold tracking-[-0.025em] text-blu-ink sm:text-2xl">
              {hasLiveCompanies
                ? tx('How Company Pages Display on BLU')
                : tx('Example Preview: How Your Company Will Appear Here')}
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-blu-inkSecondary sm:text-sm">
              {tx('These sample Sri Lankan employer cards illustrate the layout, verification badge, staff range, and open-role count your organization gets once published.')}
            </p>
          </div>
          <Link
            href="/employers"
            className="text-xs font-semibold text-blu-electric hover:underline"
          >
            {tx('Talk to Employer Partnerships →')}
          </Link>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {DEMO_COMPANIES.map((company) => (
            <div
              key={company.name}
              className="flex flex-col justify-between rounded-2xl border border-dashed border-blu-borderStrong bg-blu-warm/40 p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blu-charcoal font-display text-sm font-bold text-white">
                      {company.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="truncate font-display text-base font-bold text-blu-ink">
                          {company.name}
                        </h3>
                        <BadgeCheck
                          className="h-4 w-4 shrink-0 text-blu-electric"
                          aria-label={tx('Verified Employer Preview')}
                        />
                      </div>
                      <p className="truncate text-xs text-blu-inkSecondary">{tx(company.industry)}</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                    {tx('Demo')}
                  </span>
                </div>

                <p className="mt-3.5 text-xs leading-relaxed text-blu-inkSecondary">
                  {tx(company.tagline)}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5 text-[11px] font-medium text-blu-inkSecondary">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 ring-1 ring-blu-border">
                    <MapPin className="h-3 w-3 text-blu-electric" aria-hidden="true" />
                    {tx(company.district)}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 ring-1 ring-blu-border">
                    <Users className="h-3 w-3 text-blu-inkMuted" aria-hidden="true" />
                    {tx('{0} staff', [company.staff])}
                  </span>
                  <span className="rounded-full bg-blu-ice px-2.5 py-1 font-semibold text-blu-electric">
                    {tx('Verified Employer')}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {company.trades.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-white px-2 py-0.5 text-[10px] font-semibold text-blu-inkMuted ring-1 ring-blu-border/70"
                    >
                      {tx(tag)}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-blu-border pt-3.5 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-blu-ink">
                  <Briefcase className="h-3.5 w-3.5 text-blu-electric" aria-hidden="true" />
                  {tx('{0} open roles', [company.openRoles])}
                </span>
                <Link
                  href="/companies/register"
                  className="font-semibold text-blu-electric hover:underline"
                >
                  {tx('List yours free →')}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function OpportunitiesDemoPreviewSection() {
  const tx = useT();

  return (
    <div className="mt-8 space-y-6">
      {/* How BLU Opportunities Work */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            step: '01',
            title: 'Domestic Sri Lankan Roles',
            desc: 'Full-time, fixed-term contract, and NVQ apprenticeship positions published directly by local employers.',
          },
          {
            step: '02',
            title: 'One-Tap Blu Profile Apply',
            desc: 'Apply instantly using your Blu Profile, NVQ badges, and portfolio while private NIC scans stay protected.',
          },
          {
            step: '03',
            title: 'Transparent LKR Bands',
            desc: 'Clear district, required NVQ level, employment type, and monthly salary bands upfront.',
          },
        ].map((item) => (
          <div key={item.step} className="rounded-2xl border border-blu-border bg-white p-5">
            <p className="font-mono text-xs font-bold text-blu-electric">{item.step}</p>
            <h3 className="mt-1.5 font-display text-sm font-bold text-blu-ink">{tx(item.title)}</h3>
            <p className="mt-1 text-xs leading-relaxed text-blu-inkSecondary">{tx(item.desc)}</p>
          </div>
        ))}
      </div>

      {/* Demo Opportunity Cards */}
      <section className="overflow-hidden rounded-panel border border-blu-border bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blu-border bg-blu-warm/60 px-6 py-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {tx('Demo Preview · Example Opportunities')}
            </div>
            <h2 className="mt-1.5 font-display text-lg font-extrabold text-blu-ink">
              {tx('How Skilled Opportunities Are Displayed on BLU')}
            </h2>
          </div>
          <Link
            href="/companies/register"
            className="inline-flex items-center gap-1.5 rounded-full bg-blu-charcoal px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blu-electric"
          >
            {tx('Post a Real Vacancy')}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="divide-y divide-blu-border">
          {DEMO_OPPORTUNITIES.map((job) => (
            <div key={job.title} className="p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                      {tx('Demo')}
                    </span>
                    <span className="rounded-full bg-blu-ice px-2.5 py-0.5 text-[11px] font-semibold text-blu-electric">
                      {tx(job.employmentType)}
                    </span>
                    <span className="rounded-full bg-blu-warm px-2.5 py-0.5 text-[11px] font-semibold text-blu-inkSecondary">
                      {tx(job.nvq)}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-blu-ink">{tx(job.title)}</h3>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-blu-inkSecondary">
                    <span className="inline-flex items-center gap-1 font-semibold text-blu-ink">
                      <Building2 className="h-3.5 w-3.5 text-blu-electric" aria-hidden="true" />
                      {job.company}
                      <BadgeCheck className="h-3.5 w-3.5 text-blu-electric" aria-hidden="true" />
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-blu-inkMuted" aria-hidden="true" />
                      {tx(job.district)}
                    </span>
                    <span className="font-semibold tabular-nums text-emerald-700">{job.salary}</span>
                  </div>

                  <p className="max-w-3xl text-xs leading-relaxed text-blu-inkSecondary">
                    {tx(job.summary)}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {job.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md border border-blu-border bg-blu-warm/60 px-2 py-0.5 text-[11px] font-medium text-blu-inkSecondary"
                      >
                        {tx(skill)}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2 lg:flex-col lg:items-end">
                  <Link
                    href="/sign-up"
                    className="inline-flex items-center gap-1.5 rounded-full bg-blu-electric px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blu-electricHover"
                  >
                    {tx('Build Profile to Apply')}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/companies/register"
                    className="text-xs font-semibold text-blu-inkSecondary hover:text-blu-electric hover:underline"
                  >
                    {tx('Employers: post a role like this')}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function WorkUpdatesDemoPreviewSection() {
  const tx = useT();

  return (
    <section className="space-y-5">
      <div className="rounded-2xl border border-blu-border bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {tx('Demo Preview · Sample Feed')}
            </div>
            <h3 className="mt-2 font-display text-lg font-extrabold text-blu-ink">
              {tx('How Work Updates, Before & Afters & Trade Blogs Look on BLU')}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-blu-inkSecondary">
              {tx('Every update you post from your dashboard builds proof of craftsmanship on your public profile and helps employers and homeowners trust your skill.')}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1 rounded-full bg-blu-ice px-2.5 py-1 text-blu-electric">
              <Camera className="h-3 w-3" aria-hidden="true" />
              {tx('Work Updates')}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-blu-warm px-2.5 py-1 text-blu-ink">
              <Layers className="h-3 w-3 text-blu-electric" aria-hidden="true" />
              {tx('Before & After')}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-blu-warm px-2.5 py-1 text-blu-ink">
              <FileText className="h-3 w-3 text-blu-electric" aria-hidden="true" />
              {tx('Worker Blogs')}
            </span>
          </div>
        </div>
      </div>

      {DEMO_UPDATES.map((post) => (
        <article
          key={post.title}
          className="overflow-hidden rounded-2xl border border-dashed border-blu-borderStrong bg-white"
        >
          <div className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blu-charcoal font-display text-xs font-bold text-white">
                  {post.authorInitials}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-display text-sm font-bold text-blu-ink">
                      {post.authorName}
                    </span>
                    <BadgeCheck className="h-4 w-4 text-blu-electric" aria-hidden="true" />
                    {post.nvq && (
                      <span className="rounded-full bg-blu-ice px-2 py-0.5 text-[10px] font-bold text-blu-electric">
                        {tx(post.nvq)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-blu-inkMuted">
                    {tx(post.authorRole)} · {tx(post.district)} · {tx(post.trade)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="rounded-full bg-blu-ice px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blu-electric">
                  {tx(post.kindLabel)}
                </span>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                  {tx('Demo')}
                </span>
              </div>
            </div>

            <h4 className="mt-4 font-display text-base font-bold text-blu-ink sm:text-lg">
              {tx(post.title)}
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-blu-inkSecondary">
              {tx(post.body)}
            </p>
          </div>

          <div className="aspect-[16/9] w-full overflow-hidden border-y border-blu-border bg-blu-charcoal">
            <img
              src={post.image}
              alt={tx(post.title)}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 bg-blu-warm/40 px-5 py-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-blu-inkMuted">
              <CheckCircle2 className="h-3.5 w-3.5 text-blu-electric" aria-hidden="true" />
              {tx(post.meta)}
            </span>
            <Link
              href="/dashboard?tab=posts"
              className="inline-flex items-center gap-1 font-semibold text-blu-electric hover:underline"
            >
              {tx('Post your own work like this')}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </article>
      ))}
    </section>
  );
}

export function WorkerBlogsDemoPreviewSection({
  isEditorialFallback = false,
}: {
  isEditorialFallback?: boolean;
}) {
  const tx = useT();

  return (
    <section
      id="worker-blogs-preview"
      className={isEditorialFallback ? 'py-6' : 'mt-16 border-t border-blu-border pt-12'}
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-800">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            {tx('Demo Preview · Worker Trade Articles')}
          </div>
          <h2 className="mt-2.5 font-display text-2xl font-bold tracking-[-0.03em] text-blu-ink sm:text-3xl">
            {isEditorialFallback
              ? tx('Example Trade & Home Care Guides on BLU Journal')
              : tx('Blogs by Skilled Workers (How Your Articles Appear)')}
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-blu-inkSecondary">
            {tx('Skilled workers on BLU can publish step-by-step field tips, safety checklists, and material guides directly from their dashboard. Approved articles appear here and on your public profile.')}
          </p>
        </div>

        <Link
          href="/dashboard?tab=posts"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-blu-charcoal px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blu-electric"
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          {tx('Write a Field Blog')}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {DEMO_WORKER_BLOGS.map((article) => (
          <article
            key={article.title}
            className="flex flex-col justify-between overflow-hidden rounded-2xl border border-dashed border-blu-borderStrong bg-white shadow-sm"
          >
            <div>
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-blu-charcoal">
                <img
                  src={article.image}
                  alt={tx(article.title)}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3 rounded-full bg-blu-charcoal/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                  {tx(article.category)}
                </span>
                <span className="absolute right-3 top-3 rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                  {tx('Demo')}
                </span>
              </div>

              <div className="p-5">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-blu-inkMuted">
                  <span>{article.author}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {tx('{0} min read', [article.readMinutes])}
                  </span>
                </p>
                <h3 className="mt-2 font-display text-lg font-bold leading-snug text-blu-ink">
                  {tx(article.title)}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-blu-inkSecondary">
                  {tx(article.excerpt)}
                </p>
              </div>
            </div>

            <div className="border-t border-blu-border/80 bg-white px-5 py-3 text-xs">
              <Link
                href="/dashboard?tab=posts"
                className="inline-flex items-center gap-1 font-semibold text-blu-electric hover:underline"
              >
                {tx('Publish your own guide from Dashboard')}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
