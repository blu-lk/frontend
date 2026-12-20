import type { MetadataRoute } from 'next';
import { apiFetch } from '@/lib/api';
import { SRI_LANKA_DISTRICTS_GEO } from '@/lib/hardware-data';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

const PRIORITY_TRADES = [
  'electrical-industrial-wiring',
  'hvac-refrigeration',
  'solar-renewable-energy',
  'plumbing-mep',
  'automotive-heavy-machinery',
];

const PRIORITY_DISTRICTS = [
  'colombo',
  'gampaha',
  'kalutara',
  'kandy',
  'galle',
  'kurunegala',
  'matara',
  'jaffna',
  'puttalam',
  'ratnapura',
  'anuradhapura',
  'batticaloa',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static public routes — strictly excludes dormant marketplace & private dashboard URLs.
  const staticPaths = [
    '',
    '/professionals',
    '/jobs',
    '/companies',
    '/hardware',
    '/categories',
    '/employers',
    '/blog',
    '/about',
    '/contact',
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

  const entries: MetadataRoute.Sitemap = staticPaths.map((p) => ({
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
          ? 0.9
          : p.startsWith('/tools/')
            ? 0.78
            : 0.75,
  }));

  // Programmatic local SEO landing pages (Priority Trades × Top Sri Lankan Districts + Careers)
  for (const trade of PRIORITY_TRADES) {
    entries.push({
      url: `${SITE_URL}/jobs/category/${trade}`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.85,
    });
    for (const district of PRIORITY_DISTRICTS) {
      entries.push({
        url: `${SITE_URL}/professionals/${trade}/${district}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }
  }

  for (const district of PRIORITY_DISTRICTS) {
    entries.push({
      url: `${SITE_URL}/jobs/location/${district}`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.85,
    });
  }

  // All 25 Sri Lankan District Hardware Near Me local SEO pages
  for (const district of SRI_LANKA_DISTRICTS_GEO) {
    entries.push({
      url: `${SITE_URL}/hardware/${district.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.82,
    });
  }

  for (const slug of ['privacy-policy', 'terms']) {
    const page = await apiFetch<{ content?: string }>(`/api/web/pages/${slug}`, { cache: 'no-store' }).catch(() => null);
    if (page?.content?.trim()) entries.push({ url: `${SITE_URL}/legal/${slug}` });
  }

  try {
    const [sitemapRes, blogRes] = await Promise.allSettled([
      apiFetch<{
        profiles?: { slug: string; updated_at?: string }[];
        projects?: { slug: string; updated_at?: string }[];
        trades?: { slug: string; updated_at?: string }[];
        companies?: { slug: string; updated_at?: string }[];
        opportunities?: { slug: string; updated_at?: string }[];
      }>('/api/v1/public/sitemap', { token: null, cache: 'no-store' }),
      apiFetch<{ data?: { id: number; created_at?: string }[] }>('/api/web/blogs', {
        token: null,
        cache: 'no-store',
      }),
    ]);

    if (sitemapRes.status === 'fulfilled') {
      for (const t of sitemapRes.value.trades || []) {
        entries.push({
          url: `${SITE_URL}/professionals/${t.slug}`,
          lastModified: t.updated_at ? new Date(t.updated_at) : new Date(),
          changeFrequency: 'weekly',
          priority: 0.85,
        });
      }
      for (const p of sitemapRes.value.profiles || []) {
        entries.push({
          url: `${SITE_URL}/in/${p.slug}`,
          lastModified: p.updated_at ? new Date(p.updated_at) : new Date(),
          changeFrequency: 'weekly',
          priority: 0.85,
        });
        entries.push({
          url: `${SITE_URL}/in/${p.slug}/card`,
          lastModified: p.updated_at ? new Date(p.updated_at) : new Date(),
          changeFrequency: 'monthly',
          priority: 0.72,
        });
      }
      for (const proj of sitemapRes.value.projects || []) {
        entries.push({
          url: `${SITE_URL}/projects/${proj.slug}`,
          lastModified: proj.updated_at ? new Date(proj.updated_at) : new Date(),
          changeFrequency: 'monthly',
          priority: 0.75,
        });
      }
      for (const comp of sitemapRes.value.companies || []) {
        entries.push({
          url: `${SITE_URL}/company/${comp.slug}`,
          lastModified: comp.updated_at ? new Date(comp.updated_at) : new Date(),
          changeFrequency: 'weekly',
          priority: 0.85,
        });
      }
      for (const opp of sitemapRes.value.opportunities || []) {
        entries.push({
          url: `${SITE_URL}/jobs/${opp.slug}`,
          lastModified: opp.updated_at ? new Date(opp.updated_at) : new Date(),
          changeFrequency: 'daily',
          priority: 0.85,
        });
      }
    }

    if (blogRes.status === 'fulfilled') {
      for (const b of blogRes.value.data || []) {
        entries.push({
          url: `${SITE_URL}/blog/${b.id}`,
          lastModified: b.created_at ? new Date(b.created_at) : new Date(),
          changeFrequency: 'monthly',
          priority: 0.75,
        });
      }
    }
  } catch {
    // Keep static sitemap intact if backend is temporarily unreachable
  }

  return entries;
}
