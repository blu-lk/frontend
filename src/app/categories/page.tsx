import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { getCategoryPhoto } from '@/lib/media';
import type { BluCategory } from '@/types/blu';

export const metadata: Metadata = {
  title: 'Service Categories',
  description:
    'Browse verified home care, electrical, AC servicing, plumbing, cleaning, moving, and maintenance categories on Blu Sri Lanka.',
};

export const dynamic = 'force-dynamic';

export default async function CategoriesPage() {
  let categories: BluCategory[] = [];
  try {
    const res = await apiFetch<{ data: BluCategory[] }>('/api/web/categories', {
      token: null,
      revalidate: 60,
    });
    categories = res.data || [];
  } catch {
    categories = [];
  }

  return (
    <div className="bg-white">
      <section className="border-b border-[#E5E7EB] bg-[#F7F6F2] py-14 lg:py-20">
        <div className="blu-container flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0055FF]">
              Blu Directory
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.035em] text-[#111318] sm:text-5xl">
              Every trade for modern Sri Lankan homes.
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#525866]">
              Choose a category to inspect live services, standardized LKR pricing, and verified
              professionals across your area.
            </p>
          </div>
          <Link href="/services" className="blu-btn-dark shrink-0">
            Browse all services <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="blu-container py-14 lg:py-20">
        {categories.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2] p-14 text-center text-sm text-[#6B7280]">
            No categories available right now.
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat, idx) => (
              <Link
                key={cat.id}
                href={`/services?category_id=${cat.id}`}
                className="group overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white transition-all duration-500 hover:-translate-y-1 hover:border-[#111318] hover:shadow-blu-elevated"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#111318]">
                  <img
                    src={getCategoryPhoto(cat.name, cat.category_image, idx)}
                    alt={cat.name}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111318]/75 via-transparent to-transparent" />
                  <div className="absolute inset-x-4 bottom-3.5 flex items-center justify-between text-white">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-white/80">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    {typeof cat.services === 'number' && (
                      <span className="rounded-md bg-[#111318]/80 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md tabular-nums">
                        {cat.services} services
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-start justify-between gap-4 p-6">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#111318] transition group-hover:text-[#0055FF]">
                      {cat.name.replace(/^Blu\s+/i, '')}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#525866]">
                      {cat.description || 'Verified professionals ready across Sri Lanka.'}
                    </p>
                  </div>
                  <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-[#9CA3AF] transition group-hover:text-[#0055FF]" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
