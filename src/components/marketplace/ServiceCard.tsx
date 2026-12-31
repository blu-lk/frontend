import Link from 'next/link';
import { ArrowUpRight, Clock, ShieldCheck, Star } from 'lucide-react';
import { formatLkr, resolveMediaUrl } from '@/lib/api';
import { getServicePhoto, isPlaceholderAsset } from '@/lib/media';
import type { BluService } from '@/types/blu';

export function ServiceCard({ service, index = 0 }: { service: BluService; index?: number }) {
  const image = getServicePhoto(service.name, service.category_name, service.attchments, index);
  const workerAvatar = resolveMediaUrl(service.worker_image);
  const rating = Number(service.total_rating ?? 0);
  const reviews = Number(service.total_review ?? 0);
  const hasDiscount = Number(service.discount ?? 0) > 0;
  const cleanCategory = service.category_name?.replace(/^Blu\s+/i, '') || 'Home Care';

  return (
    <Link
      href={`/services/${service.id}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-blu-border bg-white transition-[transform,border-color,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:border-blu-ink hover:shadow-blu-elevated"
    >
      {/* Full-Bleed Architectural Photograph with Graphite Price & Category Overlay */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-blu-charcoal">
        <img
          src={image}
          alt={service.name}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-blu-charcoal/85 via-blu-charcoal/10 to-transparent" />

        {/* Top Left Index / Category Tag & Top Right Discount */}
        <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
          <span className="rounded-md bg-blu-charcoal/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white backdrop-blur-md">
            {cleanCategory}
          </span>
          {hasDiscount && (
            <span className="rounded-md bg-blu-electric px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              {service.discount}% off
            </span>
          )}
        </div>

        {/* Bottom Architectural Price & Rating Strip on Photo */}
        <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-3 text-white">
          <div className="tabular-nums">
            <span className="font-display text-xl font-bold tracking-[-0.02em] text-white">
              {service.price_format || formatLkr(service.price)}
            </span>
            <span className="ml-1 text-[11px] font-medium text-white/75">
              {service.type === 'hourly' ? '/ hr' : '/ visit'}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 rounded-md border border-white/20 bg-blu-charcoal/75 px-2 py-1 text-[11px] font-semibold text-white backdrop-blur-md tabular-nums">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {rating > 0 ? rating.toFixed(1) : 'New'}
            {reviews > 0 && <span className="text-white/65">({reviews})</span>}
          </span>
        </div>
      </div>

      {/* Precision Typographic Body */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 font-display text-[17px] font-semibold leading-snug tracking-[-0.02em] text-blu-ink transition-colors group-hover:text-blu-electric">
          {service.name}
        </h3>

        {service.description && (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-blu-inkMuted">
            {service.description.replace(/<[^>]+>/g, ' ')}
          </p>
        )}

        {/* Technician & Duration Metadata */}
        <div className="mt-4 flex items-center justify-between gap-2 text-xs text-blu-inkMuted">
          <div className="flex items-center gap-2 min-w-0">
            {workerAvatar && !isPlaceholderAsset(workerAvatar) ? (
              <img
                src={workerAvatar}
                alt={service.worker_name || 'Blu Pro'}
                className="h-6 w-6 rounded-full object-cover ring-1 ring-blu-border"
              />
            ) : (
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blu-charcoal text-[10px] font-bold text-white">
                {(service.worker_name || 'B').slice(0, 1).toUpperCase()}
              </span>
            )}
            <span className="truncate font-medium text-blu-charcoal3">
              {service.worker_name || 'Blu Verified Pro'}
            </span>
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-blu-electric" />
          </div>

          {service.duration && (
            <span className="inline-flex shrink-0 items-center gap-1 font-medium text-blu-inkMuted">
              <Clock className="h-3.5 w-3.5" /> {service.duration}
            </span>
          )}
        </div>

        {/* Hairline Architectural Action Footer */}
        <div className="mt-5 flex items-center justify-between border-t border-blu-border pt-3.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blu-inkMuted transition-colors group-hover:text-blu-ink">
            Upfront LKR Rate
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-blu-ink transition-colors group-hover:text-blu-electric">
            View &amp; Book
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
