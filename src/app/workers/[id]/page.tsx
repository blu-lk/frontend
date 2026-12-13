import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, MapPin, ShieldCheck, Star } from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '@/lib/api';
import { isPlaceholderAsset } from '@/lib/media';
import type { BluService, BluWorker } from '@/types/blu';
import { ServiceCard } from '@/components/marketplace/ServiceCard';

export const dynamic = 'force-dynamic';

export default async function WorkerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let worker: BluWorker | null = null;
  let services: BluService[] = [];

  try {
    const [detailRes, servicesRes] = await Promise.all([
      apiFetch<{ data?: BluWorker }>(`/api/user-detail?id=${id}`, {
        token: null,
        cache: 'no-store',
      }),
      apiFetch<{ data?: BluService[] }>(`/api/service-list?worker_id=${id}&per_page=20`, {
        token: null,
        cache: 'no-store',
      }),
    ]);
    worker = detailRes.data || null;
    services = servicesRes.data || [];
  } catch {
    worker = null;
  }

  if (!worker) notFound();

  const avatar = resolveMediaUrl(worker.profile_image);

  return (
    <div className="blu-container py-10">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#505D6D] hover:text-[#16191E]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to services
      </Link>

      {/* Clean Daylight Profile Header */}
      <div className="mt-6 rounded-2xl border border-[#E5E7EB] bg-white p-7 sm:p-9">
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          {avatar && !isPlaceholderAsset(avatar) ? (
            <img
              src={avatar}
              alt={worker.display_name}
              className="h-20 w-20 rounded-full object-cover ring-1 ring-[#E5E7EB]"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#16191E] text-2xl font-bold text-white">
              {(worker.display_name || 'B').slice(0, 1).toUpperCase()}
            </div>
          )}

          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-[-0.025em] text-[#16191E] sm:text-3xl">
                {worker.display_name}
              </h1>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#3769E8]">
                <ShieldCheck className="h-4 w-4" /> Verified Blu Pro
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#505D6D] tabular-nums">
              {worker.designation && <span>{worker.designation}</span>}
              <span className="inline-flex items-center gap-1 font-semibold text-[#16191E]">
                <Star className="h-4 w-4 fill-[#16191E] text-[#16191E]" />
                {Number(worker.providers_service_rating ?? 0) > 0
                  ? Number(worker.providers_service_rating).toFixed(1)
                  : 'New Pro'}
              </span>
              {worker.address && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {worker.address}
                </span>
              )}
            </div>

            {worker.description && (
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#505D6D]">
                {worker.description}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Services Listed */}
      <section className="mt-12">
        <h2 className="text-xl font-bold text-[#16191E]">
          Services by {worker.display_name} ({services.length})
        </h2>
        {services.length === 0 ? (
          <p className="mt-4 text-sm text-[#667181]">No active services listed at the moment.</p>
        ) : (
          <div className="mt-6 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service, idx) => (
              <ServiceCard key={service.id} service={service} index={idx} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
