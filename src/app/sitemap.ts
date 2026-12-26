import type { MetadataRoute } from 'next';
import { apiFetch } from '@/lib/api';
import { SRI_LANKA_DISTRICTS_GEO } from '@/lib/hardware-data';
import { ALL_TRADE_SEO_PROFILES } from '@/lib/seo-trades';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

const TOP_DISTRICTS = SRI_LANKA_DISTRICTS_GEO.slice(0, 12);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static public routes — strictly excludes dormant marketplace & private dashboard URLs.
  const staticPaths = [
    '',
    '/professionals',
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
    '/tools/wire-sizing',
    '/tools/solar',
    '/tools/handover',
    '/tools/card',
    '/tools/portfolio',
    '/tools/warranty',
    '/tools/electricity',
    '/tools/estimate',
    '/tools/studio',
    '/tools/sign',
    '/tools/business',
    '/tools/pdf',
    '/tools/sheets',
    '/tools/docs',
    '/tools/image',
    '/tools/qr',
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
      lastModified: new Date(),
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

  // Programmatic SEO matrix: ALL 15 Sri Lankan Skilled Trades × Top 12 Districts + Trade Careers
  for (const trade of ALL_TRADE_SEO_PROFILES) {
    pushUnique({
      url: `${SITE_URL}/professionals/${trade.slug}`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.88,
    });
    pushUnique({
      url: `${SITE_URL}/jobs/category/${trade.slug}`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.85,
    });
    for (const district of TOP_DISTRICTS) {
      pushUnique({
        url: `${SITE_URL}/professionals/${trade.slug}/${district.slug}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.82,
      });
    }
  }

  // All 25 Sri Lankan Districts: Local Trade Careers + Local Hardware Store Directories
  for (const district of SRI_LANKA_DISTRICTS_GEO) {
    pushUnique({
      url: `${SITE_URL}/jobs/location/${district.slug}`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.85,
    });
    pushUnique({
      url: `${SITE_URL}/hardware/${district.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.82,
    });
  }

  for (const slug of ['privacy-policy', 'terms']) {
    const page = await apiFetch<{ content?: string }>(`/api/web/pages/${slug}`, { cache: 'no-store' }).catch(() => null);
    if (page?.content?.trim()) pushUnique({ url: `${SITE_URL}/legal/${slug}` });
  }

  try {
    const [sitemapRes, blogRes] = await Promise.allSettled([
      apiFetch<{
        profiles?: { slug: string; updated_at?: string }[];
        projects?: { slug: string; updated_at?: string }[];
        trades?: { slug: string; updated_at?: string }[];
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
      for (const t of sitemapRes.value.trades || []) {
        pushUnique({
          url: `${SITE_URL}/professionals/${t.slug}`,
          lastModified: t.updated_at ? new Date(t.updated_at) : new Date(),
          changeFrequency: 'weekly',
          priority: 0.88,
        });
      }
      for (const p of sitemapRes.value.profiles || []) {
        pushUnique({
          url: `${SITE_URL}/in/${p.slug}`,
          lastModified: p.updated_at ? new Date(p.updated_at) : new Date(),
          changeFrequency: 'weekly',
          priority: 0.88,
        });
        pushUnique({
          url: `${SITE_URL}/in/${p.slug}/card`,
          lastModified: p.updated_at ? new Date(p.updated_at) : new Date(),
          changeFrequency: 'monthly',
          priority: 0.72,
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
