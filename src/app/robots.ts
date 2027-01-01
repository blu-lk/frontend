import type { MetadataRoute } from 'next';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blu.lk').replace(/\/$/, '');

const PRIVATE_DISALLOW = [
  '/dashboard',
  '/dashboard/',
  '/companies/register',
  '/employer/',
  '/onboarding',
  '/onboarding/',
  '/account',
  '/account/',
  '/admin',
  '/admin/',
  '/match/request/',
  '/sign-in',
  '/sign-up',
  '/verify-email',
  '/api/bff/',
  '/api/media',
  '/book/',
  '/payment/',
  '/services',
  '/services/',
  '/workers/',
  '/retired',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/llms.txt', '/llms-full.txt'],
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: [
          'Googlebot',
          'Google-Extended',
          'Bingbot',
          'OAI-SearchBot',
          'ChatGPT-User',
          'GPTBot',
          'PerplexityBot',
          'ClaudeBot',
          'Claude-SearchBot',
          'Applebot-Extended',
          'DuckAssistBot',
          'Meta-ExternalAgent',
          'Amazonbot',
          'YouBot',
          'MistralAI-User',
          'Cohere-ai',
        ],
        allow: ['/', '/llms.txt', '/llms-full.txt'],
        disallow: PRIVATE_DISALLOW,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
