import type { MetadataRoute } from 'next';
import { apiFetch } from '@/lib/api';
import { filledProfessionalPages, openJobCount } from '@/lib/directory';
import { SRI_LANKA_DISTRICTS_GEO } from '@/lib/hardware-data';
import { ALL_TRADE_SEO_PROFILES } from '@/lib/seo-trades';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static public routes — strictly excludes dormant marketplace & private dashboard URLs.
  const staticPaths = [
    '',
    '/professionals',
    '/match',
    '/jobs',
    '/companies',
    '/updates',
    '/hardware',
    '/categories',
    '/employers',
    '/blog',
    '/about',
    '/contact',
    '/legal/disclaimer',
    '/tools',
    '/tools/studio',
    '/tools/business',
    '/tools/pricing',
    '/tools/warranty',
    '/tools/crew',
    '/tools/field-math',
    '/tools/hvac',
    '/tools/plumbing',
    '/tools/wire-sizing',
    '/tools/solar',
    '/tools/handover',
    '/tools/electricity',
    '/tools/estimate',
    '/tools/sign',
    '/tools/qr',
    '/tools/card',
    '/tools/portfolio',
    '/tools/pdf',
    '/tools/sheets',
    '/tools/docs',
    '/tools/image',
  ];

  const seen = new Set<string>();
  const entries: MetadataRoute.Sitemap = [];

  const pushUnique = (entry: MetadataRoute.Sitemap[number]) => {
    if (seen.has(entry.url)) return;
    seen.add(entry.url);
    entries.push(entry);
  };

  for (const p of staticPaths) {
    pushUnique({
      url: `${SITE_URL}${p}`,
      changeFrequency:
        p === '' ||
        p === '/professionals' ||
        p === '/jobs' ||
        p === '/companies' ||
        p === '/hardware' ||
        p === '/blog'
          ? 'daily'
          : 'weekly',
      priority:
        p === ''
          ? 1.0
          : p === '/professionals' ||
              p === '/jobs' ||
              p === '/companies' ||
              p === '/hardware' ||
              p === '/categories'
            ? 0.92
            : p.startsWith('/tools/')
              ? 0.78
              : 0.75,
    });
  }

  // Trade and district pages, only while they have something to show.
  const [filled, tradeJobs, districtJobs] = await Promise.all([
    filledProfessionalPages(),
    openJobCount('trade', '').then((open) =>
      open ? Promise.all(ALL_TRADE_SEO_PROFILES.map((trade) => openJobCount('trade', trade.slug))) : []
    ),
    openJobCount('district', '').then((open) =>
      open ? Promise.all(SRI_LANKA_DISTRICTS_GEO.map((district) => openJobCount('district', district.name))) : []
    ),
  ]);
  for (const path of filled || []) {
    pushUnique({
      url: `${SITE_URL}/professionals/${path}`,
      changeFrequency: 'daily',
      priority: path.includes('/') ? 0.82 : 0.88,
    });
  }
  ALL_TRADE_SEO_PROFILES.forEach((trade, index) => {
    if (tradeJobs[index]) pushUnique({ url: `${SITE_URL}/jobs/category/${trade.slug}`, changeFrequency: 'daily', priority: 0.85 });
  });
  SRI_LANKA_DISTRICTS_GEO.forEach((district, index) => {
    if (districtJobs[index]) pushUnique({ url: `${SITE_URL}/jobs/location/${district.slug}`, changeFrequency: 'daily', priority: 0.85 });
    pushUnique({ url: `${SITE_URL}/hardware/${district.slug}`, changeFrequency: 'weekly', priority: 0.82 });
  });

  for (const slug of ['privacy-policy', 'terms']) {
    const page = await apiFetch<{ content?: string }>(`/api/web/pages/${slug}`, { cache: 'no-store' }).catch(() => null);
    if (page?.content?.trim()) pushUnique({ url: `${SITE_URL}/legal/${slug}` });
  }

  try {
    const [sitemapRes, blogRes] = await Promise.allSettled([
      apiFetch<{
        profiles?: { slug: string; updated_at?: string }[];
        projects?: { slug: string; updated_at?: string }[];
        companies?: { slug: string; updated_at?: string }[];
        opportunities?: { slug: string; updated_at?: string }[];
        blogs?: { id: number; updated_at?: string }[];
      }>('/api/v1/public/sitemap', { token: null, cache: 'no-store' }),
      apiFetch<{ data?: { id: number; created_at?: string }[] }>('/api/web/blogs', {
        token: null,
        cache: 'no-store',
      }),
    ]);

    if (sitemapRes.status === 'fulfilled') {
      for (const p of sitemapRes.value.profiles || []) {
        pushUnique({
          url: `${SITE_URL}/in/${p.slug}`,
          lastModified: p.updated_at ? new Date(p.updated_at) : new Date(),
          changeFrequency: 'weekly',
          priority: 0.88,
        });
      }
      for (const proj of sitemapRes.value.projects || []) {
        pushUnique({
          url: `${SITE_URL}/projects/${proj.slug}`,
          lastModified: proj.updated_at ? new Date(proj.updated_at) : new Date(),
          changeFrequency: 'monthly',
          priority: 0.75,
        });
      }
      for (const c of sitemapRes.value.companies || []) {
        pushUnique({
          url: `${SITE_URL}/company/${c.slug}`,
          lastModified: c.updated_at ? new Date(c.updated_at) : new Date(),
          changeFrequency: 'weekly',
          priority: 0.84,
        });
      }
      for (const job of sitemapRes.value.opportunities || []) {
        pushUnique({
          url: `${SITE_URL}/jobs/${job.slug}`,
          lastModified: job.updated_at ? new Date(job.updated_at) : new Date(),
          changeFrequency: 'daily',
          priority: 0.86,
        });
      }
      // Blogs by members, once an administrator has approved them.
      for (const blog of sitemapRes.value.blogs || []) {
        pushUnique({
          url: `${SITE_URL}/updates/${blog.id}`,
          lastModified: blog.updated_at ? new Date(blog.updated_at) : new Date(),
          changeFrequency: 'monthly',
          priority: 0.72,
        });
      }
    }

    if (blogRes.status === 'fulfilled') {
      for (const b of blogRes.value.data || []) {
        pushUnique({
          url: `${SITE_URL}/blog/${b.id}`,
          lastModified: b.created_at ? new Date(b.created_at) : new Date(),
          changeFrequency: 'monthly',
          priority: 0.72,
        });
      }
    }
  } catch {
    // static + programmatic URLs still returned cleanly
  }

  return entries;
}
