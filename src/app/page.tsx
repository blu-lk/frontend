import Link from 'next/link';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { getBlogPhoto } from '@/lib/media';
import type { HomePayload } from '@/types/blu';
import { AppleScrollHero } from '@/components/home/AppleScrollHero';
import { InteractiveSpaceStage } from '@/components/home/InteractiveSpaceStage';
import { AppleServiceReel } from '@/components/home/AppleServiceReel';
import { AppleAppsStage } from '@/components/home/AppleAppsStage';
import { NewsletterSection } from '@/components/home/NewsletterSection';
import { JsonLd } from '@/components/seo/JsonLd';

export const dynamic = 'force-dynamic';

const DEFAULT_APP_LINKS = {
  customer_android: 'https://play.google.com/store/apps/details?id=com.blu.service',
  customer_ios: 'https://apps.apple.com/us/app/blu-app/id6749176134',
  provider_android: 'https://play.google.com/store/apps/details?id=com.blu.agent',
  provider_ios: 'https://apps.apple.com/us/app/blu-provider/id6749176154',
};

const TOOLS_STRIP = [
  { href: '/tools/sign', label: 'Visual PDF Signer' },
  { href: '/tools/warranty', label: 'Job Warranty Certificate' },
  { href: '/tools/electricity', label: 'CEB Electricity & AC Calculator' },
  { href: '/tools/card', label: 'Business Card' },
  { href: '/tools/portfolio', label: 'Pro Portfolio' },
  { href: '/tools/business', label: 'LKR Invoices & Quotes' },
  { href: '/tools/estimate', label: '16 Home Estimators' },
  { href: '/tools/pdf', label: 'PDF Studio' },
  { href: '/tools/sheets', label: 'Formula Sheets' },
  { href: '/tools/qr', label: 'QR Code Studio' },
];

const HOME_FAQS = [
  {
    q: 'Which areas in Sri Lanka does Blu serve?',
    a: 'Blu operates across Colombo 01 to 15, Dehiwala, Mount Lavinia, Nawala, Rajagiriya, Gampaha, Negombo, Kalutara, Kandy, and Galle, with verified professionals onboarding islandwide.',
  },
  {
    q: 'How are Blu professionals verified before attending my home?',
    a: 'Every worker completes tiered identity verification including Sri Lankan NIC review, live selfie verification, and optional trade or NVQ certificate reviews before appearing as a verified professional.',
  },
  {
    q: 'Are there any hidden booking fees or surcharges?',
    a: 'No. Blu displays standardized Sri Lankan Rupee (LKR) rates upfront with zero hidden booking surcharges.',
  },
  {
    q: 'Are Blu Digital Tools free to use without installing software?',
    a: 'Yes. All 17 browser-native tools including Visual PDF Signer, Signed Warranty Certificates, CEB Electricity & AC Calculator, Business Cards, Pro Portfolios, LKR Invoices, 16 Home Estimators, PDF Studio, Formula Sheets, and QR Studio run freely in your browser.',
  },
];

async function loadHome(): Promise<HomePayload | null> {
  try {
    return await apiFetch<HomePayload>('/api/web/home', { token: null, revalidate: 60 });
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const data = await loadHome();
  const categories = data?.categories ?? [];
  const verifiedServices = data?.featured_services ?? [];
  const blogs = data?.blogs ?? [];
  const appLinks = data?.app_links ?? DEFAULT_APP_LINKS;

  const leadBlog = blogs[0] ?? null;
  const sideBlogs = blogs.slice(1, 4);

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: HOME_FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  const appsJsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Blu Customer App',
      operatingSystem: 'iOS, Android',
      applicationCategory: 'LifestyleApplication',
      downloadUrl: appLinks.customer_ios,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'LKR' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Blu Worker App',
      operatingSystem: 'iOS, Android',
      applicationCategory: 'BusinessApplication',
      downloadUrl: appLinks.provider_ios,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'LKR' },
    },
  ];

  return (
    <div className="bg-white text-[#1D1D1F]">
      <JsonLd data={faqJsonLd} />
      <JsonLd data={appsJsonLd} />

      {/* CHAPTER 1: PURE APPLE STUDIO HERO + SCROLL-EXPANDING RESIDENCE */}
      <AppleScrollHero />

      {/* CHAPTER 2: INTERACTIVE SPACE & TRADE STAGE */}
      <InteractiveSpaceStage categories={categories} />

      {/* CHAPTER 3: APPLE HORIZONTAL EDITORIAL CATALOGUE REEL */}
      <AppleServiceReel services={verifiedServices} categories={categories} />

      {/* CHAPTER 4: PURE OBSIDIAN 50/50 HARDWARE APPS STAGE */}
      <AppleAppsStage appLinks={appLinks} />

      {/* CHAPTER 5: CRAFTSMANSHIP MANIFESTO + 17 FREE DIGITAL TOOLS */}
      <section className="bg-[#F5F5F7] py-24 sm:py-32 lg:py-36">
        <div className="blu-container">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="overflow-hidden rounded-[28px] bg-white shadow-[0_24px_70px_-34px_rgba(0,0,0,0.16)] lg:col-span-7">
              <div className="aspect-[16/10] w-full">
                <img
                  src="/images/studio/trade-craft.jpg"
                  alt="Verified Sri Lankan specialist calibrating modern residential fixtures"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-5">
              <h2 className="font-display text-3xl font-semibold leading-[1.06] tracking-[-0.04em] text-[#1D1D1F] sm:text-5xl">
                Quiet standards.
                <br />
                <span className="text-[#6E6E73]">Visible in every visit.</span>
              </h2>
              <p className="mt-6 text-[17px] leading-relaxed text-[#6E6E73]">
                Every technician completes Sri Lankan NIC identity verification, upfront LKR
                scoping, and documented completion before a single visit begins.
              </p>

              <div className="mt-8 space-y-5 border-t border-[#D2D2D7]/80 pt-8 text-sm">
                <div>
                  <div className="font-display text-base font-semibold text-[#1D1D1F]">
                    Verified identity &amp; credentials
                  </div>
                  <p className="mt-1 text-[#6E6E73]">
                    NIC, selfie, and optional NVQ trade certificates audited by our Colombo team.
                  </p>
                </div>
                <div>
                  <div className="font-display text-base font-semibold text-[#1D1D1F]">
                    Transparent Sri Lankan Rupee pricing
                  </div>
                  <p className="mt-1 text-[#6E6E73]">
                    Clear base rates upfront, with digital receipts recorded in your Blu Dashboard.
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-6">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1 text-[15px] font-semibold text-[#0055FF] hover:underline"
                >
                  Learn about Blu standards <ChevronRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/partner"
                  className="inline-flex items-center gap-1 text-[15px] font-semibold text-[#1D1D1F] hover:text-[#0055FF]"
                >
                  Become a Professional <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Clean Borderless Digital Tools Launcher Strip */}
          <div className="mt-24 rounded-[28px] bg-white p-8 sm:p-12">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h3 className="font-display text-2xl font-semibold tracking-[-0.03em] text-[#1D1D1F] sm:text-3xl">
                  17 free Digital Tools. Built into your browser.
                </h3>
                <p className="mt-2 max-w-2xl text-[15px] text-[#6E6E73]">
                  PDF signing, signed warranty certificates, CEB electricity bills, business cards,
                  portfolios, LKR quotations, and 16 home calculators for Sri Lankan homes and pros.
                </p>
              </div>
              <Link
                href="/tools"
                className="inline-flex items-center gap-1 text-[15px] font-semibold text-[#0055FF] hover:underline shrink-0"
              >
                Open all 17 tools <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-2.5">
              {TOOLS_STRIP.map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="group inline-flex items-center gap-2 rounded-full bg-[#F5F5F7] px-5 py-2.5 text-sm font-medium text-[#1D1D1F] transition hover:bg-[#1D1D1F] hover:text-white"
                >
                  <span>{tool.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#6E6E73] transition group-hover:text-white" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 6: BLU JOURNAL + CONCISE QUESTIONS */}
      <section className="bg-white py-24 sm:py-32">
        <div className="blu-container">
          {leadBlog && (
            <div>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h2 className="font-display text-4xl font-semibold tracking-[-0.04em] text-[#1D1D1F] sm:text-5xl">
                    Blu Journal.
                  </h2>
                  <p className="mt-2 font-serif text-xl italic text-[#6E6E73]">
                    Homes, maintenance, and modern Sri Lankan living.
                  </p>
                </div>
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1 text-[15px] font-semibold text-[#0055FF] hover:underline"
                >
                  Read the publication <ChevronRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-12">
                <Link href={`/blog/${leadBlog.id}`} className="group block lg:col-span-7">
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-[24px] bg-[#F5F5F7]">
                    <img
                      src={getBlogPhoto(leadBlog.id, leadBlog.attchments)}
                      alt={leadBlog.title}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-5 text-xs font-medium text-[#6E6E73]">
                    {leadBlog.reading_minutes || 4} min read · {leadBlog.author_name || 'Blu Editorial'}
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-semibold leading-snug tracking-[-0.025em] text-[#1D1D1F] transition group-hover:text-[#0055FF] sm:text-3xl">
                    {leadBlog.title}
                  </h3>
                  {leadBlog.excerpt && (
                    <p className="mt-2.5 line-clamp-3 text-[15px] leading-relaxed text-[#6E6E73]">
                      {leadBlog.excerpt}
                    </p>
                  )}
                </Link>

                <div className="divide-y divide-[#E5E5EA] lg:col-span-5">
                  {sideBlogs.map((blog) => (
                    <Link
                      key={blog.id}
                      href={`/blog/${blog.id}`}
                      className="group flex items-start gap-5 py-6 first:pt-0"
                    >
                      <div className="h-24 w-32 shrink-0 overflow-hidden rounded-2xl bg-[#F5F5F7]">
                        <img
                          src={getBlogPhoto(blog.id, blog.attchments)}
                          alt={blog.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs text-[#6E6E73]">
                          {blog.reading_minutes || 3} min read
                        </div>
                        <h3 className="mt-1 line-clamp-2 font-display text-base font-semibold leading-snug text-[#1D1D1F] transition group-hover:text-[#0055FF]">
                          {blog.title}
                        </h3>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Concise Questions Accordion */}
          <div className="mt-24 grid gap-10 border-t border-[#E5E5EA] pt-20 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="font-display text-3xl font-semibold tracking-[-0.035em] text-[#1D1D1F]">
                Questions, answered.
              </h2>
            </div>
            <div className="divide-y divide-[#E5E5EA] lg:col-span-8">
              {HOME_FAQS.map((item) => (
                <details key={item.q} className="group py-5 first:pt-0">
                  <summary className="flex cursor-pointer list-none items-center justify-between font-display text-[17px] font-semibold text-[#1D1D1F]">
                    {item.q}
                    <span className="ml-4 text-2xl font-light text-[#86868B] transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#6E6E73]">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* MINIMALIST NEWSLETTER BAND */}
      <NewsletterSection />
    </div>
  );
}
