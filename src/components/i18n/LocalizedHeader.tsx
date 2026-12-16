'use client';

import { useLocale } from '@/lib/i18n';

type PageHeaderVariant = 'pros' | 'jobs' | 'companies' | 'hardware' | 'about';

export function LocalizedHeroCopy({
  variant,
  theme = 'dark',
}: {
  variant: PageHeaderVariant;
  theme?: 'dark' | 'light';
}) {
  const { locale, dict } = useLocale();
  const p = dict.pages;

  const content: Record<PageHeaderVariant, { eyebrow: string; title: string; subtitle?: string }> = {
    pros: {
      eyebrow: p?.prosEyebrow || 'Sri Lanka Skilled Workforce Directory',
      title: p?.prosTitle || 'Discover Skilled Professionals',
      subtitle:
        p?.prosSubtitle ||
        "Filter published professionals by trade, skill, Sri Lankan district, NVQ qualification, experience, and availability. Private contact details are protected by each professional's privacy settings.",
    },
    jobs: {
      eyebrow: p?.jobsEyebrow || 'Blu Careers · Domestic Sri Lanka Opportunities',
      title: p?.jobsTitle || 'Career Opportunities for Skilled Professionals',
      subtitle:
        p?.jobsSubtitle ||
        'Full-time employment, fixed-term contracts, technical apprenticeships, and vocational placements from Sri Lankan engineering firms and contractors. Apply in one tap with your Blu Profile.',
    },
    companies: {
      eyebrow: p?.companiesEyebrow || 'Verified & Registered Organizations',
      title: p?.companiesTitle || 'Companies & Employers',
      subtitle:
        p?.companiesSubtitle ||
        'MEP contractors, solar EPCs, automotive workshops, engineering groups, and vocational institutes hiring skilled talent across Sri Lanka.',
    },
    hardware: {
      eyebrow: p?.hardwareEyebrow || 'Blu Hardware & Trade Supply · Sri Lanka',
      title: p?.hardwareTitle || 'Hardware & Trade Suppliers Near You.',
      subtitle:
        p?.hardwareSubtitle ||
        'Locate electrical switchgear shops, plumbing & PPR depots, HVAC parts, solar distributors, and general hardware near your job site across all 25 districts of Sri Lanka.',
    },
    about: {
      eyebrow: p?.aboutEyebrow || 'About Blu Sri Lanka',
      title: p?.aboutTitle || "Giving Sri Lanka's skilled workforce a dignified professional identity.",
    },
  };

  const c = content[variant];

  if (theme === 'light') {
    return (
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0055FF]">
          {c.eyebrow}
        </p>
        <h1 className="mt-4 font-display text-4xl font-bold leading-[1.04] tracking-[-0.04em] text-[#111318] sm:text-6xl">
          {c.title}
        </h1>
        {locale !== 'en' && p?.languageNote && (
          <p className="mt-4 text-xs leading-relaxed text-[#525866]">{p.languageNote}</p>
        )}
      </div>
    );
  }

  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#60A5FA]">{c.eyebrow}</p>
      <h1 className="mt-3 font-display text-3xl font-bold tracking-[-0.035em] text-white sm:text-5xl lg:text-[54px]">
        {c.title}
      </h1>
      {c.subtitle && (
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#CBD5E1] sm:text-lg">
          {c.subtitle}
        </p>
      )}
      {locale !== 'en' && p?.languageNote && (
        <p className="mt-3 max-w-3xl text-xs leading-relaxed text-[#94A3B8]">{p.languageNote}</p>
      )}
    </div>
  );
}
