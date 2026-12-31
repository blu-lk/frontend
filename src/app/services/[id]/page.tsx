import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  Clock,
  CreditCard,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { apiFetch, orMissing, formatLkr, resolveMediaUrl } from '@/lib/api';
import { getServicePhoto, isPlaceholderAsset } from '@/lib/media';
import type { BluServiceDetailResponse } from '@/types/blu';
import { ServiceCard } from '@/components/marketplace/ServiceCard';
import { ServiceSaveButton } from '@/components/marketplace/ServiceSaveButton';
import { JsonLd } from '@/components/seo/JsonLd';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Legacy Service Listing',
  robots: { index: false, follow: false },
};

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const data = await orMissing(
    apiFetch<BluServiceDetailResponse>(`/api/web/services/${Number(id)}`, { token: null, revalidate: 60 })
  );

  if (!data?.service_detail) notFound();

  const service = data.service_detail;
  const reviews = data.rating_data || [];
  const faqs = data.service_faq || [];
  const related = (data.related_service || []).filter((s) => s.id !== service.id).slice(0, 4);

  const realAttachments = (service.attchments || [])
    .filter((u) => !isPlaceholderAsset(u))
    .map((u) => resolveMediaUrl(u))
    .filter(Boolean) as string[];
  const heroPhoto =
    realAttachments[0] || getServicePhoto(service.name, service.category_name, service.attchments);
  const extraPhotos = realAttachments.slice(1, 5);
  const workerAvatar = resolveMediaUrl(service.worker_image);
  const cleanCategory = service.category_name?.replace(/^Blu\s+/i, '') || 'Home Service';

  const serviceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description: service.description || `${service.name} in Sri Lanka via Blu.`,
    areaServed: { '@type': 'Country', name: 'Sri Lanka' },
    provider: {
      '@type': 'Organization',
      name: service.worker_name || 'Blu',
    },
    offers: {
      '@type': 'Offer',
      price: String(service.price || 0),
      priceCurrency: 'LKR',
      availability: 'https://schema.org/InStock',
    },
    ...(Number(service.total_review ?? 0) > 0 && Number(service.total_rating ?? 0) > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: Number(service.total_rating),
            reviewCount: Number(service.total_review),
          },
        }
      : {}),
  };

  return (
    <div className="bg-white text-blu-ink">
      <JsonLd data={serviceJsonLd} />

      {/* 01. Architectural Masthead on Warm White */}
      <section className="border-b border-blu-border bg-blu-warm py-10 lg:py-14">
        <div className="blu-container">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-blu-inkMuted">
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 text-blu-ink transition hover:text-blu-electric"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Catalogue
              </Link>
              <span>/</span>
              <Link
                href={`/services?category_id=${service.category_id}`}
                className="text-blu-electric hover:underline"
              >
                {cleanCategory}
              </Link>
            </div>

            <ServiceSaveButton serviceId={service.id} serviceName={service.name} />
          </div>

          <div className="mt-6 grid items-end gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <h1 className="font-display text-3xl font-semibold leading-[1.06] tracking-[-0.035em] text-blu-ink sm:text-5xl">
                {service.name}
              </h1>
              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-blu-inkSecondary tabular-nums">
                <span className="inline-flex items-center gap-1.5 font-semibold text-blu-ink">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {Number(service.total_rating ?? 0) > 0
                    ? Number(service.total_rating).toFixed(1)
                    : 'New listing'}
                  {Number(service.total_review ?? 0) > 0 && (
                    <span className="font-normal text-blu-inkMuted">
                      ({service.total_review} reviews)
                    </span>
                  )}
                </span>
                {service.duration && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-blu-electric" /> Est. {service.duration}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 font-medium text-blu-ink">
                  <ShieldCheck className="h-4 w-4 text-blu-electric" /> Verified Blu Professional
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-blu-inkMuted" /> Sri Lanka
                </span>
              </div>
            </div>

            <div className="lg:col-span-4 lg:text-right tabular-nums">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blu-inkMuted">
                Standard Rate
              </span>
              <div className="mt-1 font-display text-3xl font-bold text-blu-ink">
                {service.price_format || formatLkr(service.price)}
                <span className="ml-1.5 text-sm font-medium text-blu-inkMuted">
                  {service.type === 'hourly' ? '/ hour' : '/ visit'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02. Full-Bleed Architectural Gallery Stage */}
      <section className="blu-container pt-10">
        <div className={`grid gap-4 ${extraPhotos.length > 0 ? 'lg:grid-cols-12' : ''}`}>
          <div
            className={`relative overflow-hidden rounded-2xl bg-blu-charcoal aspect-[16/9] ${
              extraPhotos.length > 0 ? 'lg:col-span-8 lg:aspect-[16/10]' : 'max-h-[520px]'
            }`}
          >
            <img src={heroPhoto} alt={service.name} className="h-full w-full object-cover" />
          </div>
          {extraPhotos.length > 0 && (
            <div className="grid grid-cols-2 gap-4 lg:col-span-4 lg:grid-cols-1">
              {extraPhotos.slice(0, 2).map((img, i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-2xl bg-blu-warm aspect-[16/10]"
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Hairline Service Standards Strip */}
        <div className="mt-8 grid divide-y divide-blu-border border-y border-blu-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
          {[
            { icon: CreditCard, title: 'Upfront LKR Rate', sub: 'Zero hidden booking fees' },
            { icon: ShieldCheck, title: 'Verified Pro', sub: 'NIC & identity reviewed' },
            { icon: Calendar, title: 'Live Time Slots', sub: 'Choose exact arrival date' },
            { icon: Check, title: 'Pay After Work', sub: 'PayHere card or cash' },
          ].map((h) => (
            <div key={h.title} className="flex items-center gap-3.5 py-5 sm:px-4 first:sm:pl-0">
              <h.icon className="h-5 w-5 shrink-0 text-blu-electric" />
              <div>
                <div className="font-display text-sm font-semibold text-blu-ink">{h.title}</div>
                <div className="text-xs text-blu-inkMuted">{h.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 03. 12-Column Editorial Detail + Sticky Booking Console */}
      <section className="blu-container py-14 lg:py-18">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="space-y-12 lg:col-span-8">
            {/* Assigned Professional Dossier */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blu-border bg-blu-warm p-6">
              <div className="flex items-center gap-4">
                {workerAvatar && !isPlaceholderAsset(workerAvatar) ? (
                  <img
                    src={workerAvatar}
                    alt={service.worker_name || 'Technician'}
                    className="h-14 w-14 rounded-xl object-cover ring-1 ring-blu-border"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blu-charcoal font-display text-lg font-bold text-white">
                    {(service.worker_name || 'B').slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blu-electric">
                    Assigned Specialist
                  </div>
                  <div className="mt-0.5 font-display text-lg font-semibold text-blu-ink">
                    {service.worker_name || 'Verified Blu Professional'}
                  </div>
                  <div className="text-xs text-blu-inkMuted">Colombo &amp; Sri Lanka Coverage</div>
                </div>
              </div>
              <Link
                href={`/workers/${service.worker_id}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4D7DD] bg-white px-4 py-2.5 text-xs font-semibold text-blu-ink transition hover:border-blu-ink"
              >
                View Profile <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Scope & Description */}
            <div>
              <p className="blu-eyebrow">Service Scope</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-blu-ink">
                What&apos;s included in this visit
              </h2>
              <div className="mt-4 max-w-[66ch] whitespace-pre-line text-[16px] leading-[1.8] text-blu-inkSecondary">
                {service.description ||
                  'Standardized residential visit delivered by a verified Blu technician with transparent Sri Lankan Rupee pricing, clear communication, and documented completion in your Blu Dashboard.'}
              </div>
            </div>

            {/* FAQs */}
            {faqs.length > 0 && (
              <div className="border-t border-blu-border pt-10">
                <p className="blu-eyebrow">Questions</p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-blu-ink">
                  Frequently asked about this service
                </h2>
                <div className="mt-5 divide-y divide-blu-border border-y border-blu-border">
                  {faqs.map((faq) => (
                    <details key={faq.id} className="group py-5">
                      <summary className="flex cursor-pointer list-none items-center justify-between font-display text-base font-semibold text-blu-ink">
                        {faq.title}
                        <span className="text-xl font-light text-blu-inkMuted transition group-open:rotate-45">
                          +
                        </span>
                      </summary>
                      <p className="mt-3 text-sm leading-relaxed text-blu-inkSecondary">
                        {faq.description}
                      </p>
                    </details>
                  ))}
                </div>
              </div>
            )}

            {/* Verified Customer Reviews */}
            <div className="border-t border-blu-border pt-10">
              <p className="blu-eyebrow">Feedback</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-blu-ink">
                Verified Customer Reviews {reviews.length > 0 ? `(${reviews.length})` : ''}
              </h2>
              {reviews.length === 0 ? (
                <div className="mt-5 rounded-2xl border border-blu-border bg-blu-warm p-7 text-sm text-blu-inkSecondary">
                  No completed reviews recorded for this listing yet. Book this service to leave the
                  first verified homeowner rating.
                </div>
              ) : (
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-2xl border border-blu-border bg-white p-6"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display text-sm font-semibold text-blu-ink">
                          {rev.customer_name || 'Verified Customer'}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-blu-warm px-2 py-0.5 text-xs font-semibold text-blu-ink tabular-nums">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {rev.rating}
                        </span>
                      </div>
                      {rev.review && (
                        <p className="mt-3 text-sm leading-relaxed text-blu-inkSecondary">{rev.review}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sticky Architectural Booking Console */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-blu-ink/15 bg-white p-7 shadow-blu-elevated">
              <div className="flex items-start justify-between gap-3 border-b border-blu-border pb-5">
                <div className="tabular-nums">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blu-inkMuted">
                    Transparent Rate
                  </span>
                  <div className="mt-1 font-display text-3xl font-bold text-blu-ink">
                    {service.price_format || formatLkr(service.price)}
                  </div>
                  <div className="text-xs text-blu-inkMuted">
                    {service.type === 'hourly' ? 'Per hour · LKR' : 'Per standard visit · LKR'}
                  </div>
                </div>
                {Number(service.discount ?? 0) > 0 && (
                  <span className="rounded-md bg-blu-electric px-2.5 py-1 text-[11px] font-bold text-white">
                    {service.discount}% off
                  </span>
                )}
              </div>

              <Link
                href={`/book/${service.id}`}
                className="blu-btn-primary mt-6 w-full !py-4"
              >
                Choose Date &amp; Book <ArrowRight className="h-4 w-4" />
              </Link>

              <p className="mt-3 text-center text-xs text-blu-inkMuted">
                No upfront card charge. Settle via PayHere or cash after work.
              </p>

              <ul className="mt-6 space-y-3 border-y border-blu-border py-5 text-sm text-blu-inkSecondary">
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-blu-electric" /> Zero platform booking fees
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-blu-electric" /> PayHere cards, LankaQR, or
                  cash
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-blu-electric" /> Digital receipt stored in
                  your Dashboard
                </li>
              </ul>

              <a
                href={`https://wa.me/94777934540?text=${encodeURIComponent(
                  `Hi Blu, I have a question about ${service.name}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-blu-border bg-blu-warm py-3 text-xs font-semibold text-blu-ink transition hover:border-blu-ink"
              >
                <MessageCircle className="h-4 w-4 text-emerald-600" /> Ask Blu Concierge on WhatsApp
              </a>
            </div>
          </aside>
        </div>

        {/* Related Services */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-blu-border pt-14">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="blu-eyebrow">Continue Exploring</p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-blu-ink">
                  More in {cleanCategory}
                </h2>
              </div>
              <Link
                href={`/services?category_id=${service.category_id}`}
                className="text-xs font-semibold text-blu-electric hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item, idx) => (
                <ServiceCard key={item.id} service={item} index={idx} />
              ))}
            </div>
          </section>
        )}
      </section>
    </div>
  );
}
