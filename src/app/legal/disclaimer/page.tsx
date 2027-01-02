import type { Metadata } from 'next';
import Link from 'next/link';
import { getT } from '@/lib/i18n-server';

export const metadata: Metadata = {
  title: 'Disclaimer',
  description:
    'Blu is a platform where workers present themselves. Blu does not recommend, endorse, employ, or take responsibility for any worker.',
  alternates: { canonical: '/legal/disclaimer' },
};

const SECTIONS = [
  {
    title: 'We do not recommend or endorse workers',
    text: 'Blu does not recommend, endorse or guarantee any worker or organisation shown on this site. Appearing on Blu, or appearing higher in a list or search result, is not a recommendation.',
  },
  {
    title: 'Workers are not connected to Blu',
    text: 'Workers on Blu are independent. They are not employees, agents, contractors, partners or representatives of Blu, and they have no tie or affiliation with the company.',
  },
  {
    title: 'Blu is only a platform',
    text: 'Blu gives workers a place to present themselves and their work. Any agreement, payment or work arranged between you and a worker is strictly between the two of you. Blu is not a party to it.',
  },
  {
    title: 'We are not responsible for skills, work or claims',
    text: 'Profiles, posts, photos, experience, qualifications and recommendations are provided by the people who post them. Blu takes no responsibility for a worker’s skills, the quality of their work, or anything they claim.',
  },
  {
    title: 'What a verified badge means',
    text: 'A verified badge means only that Blu’s administrators checked the documents a person submitted. It does not confirm their skills, character or quality of work, and it is not a promise about future conduct.',
  },
  {
    title: 'Before you hire someone',
    text: 'Check identity, qualifications, references and insurance yourself, and agree the price and the work in writing before it starts.',
  },
];

export default async function DisclaimerPage() {
  const tx = await getT();
  return (
    <div className="blu-container max-w-4xl py-12">
      <span className="text-xs font-bold uppercase tracking-widest text-blu-action">
        {tx('Legal & Policies')}
      </span>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-blu-ink sm:text-4xl">
        {tx('Disclaimer')}
      </h1>
      <div className="blu-card mt-8 space-y-7 p-8 text-base leading-7 text-blu-inkSecondary">
        {SECTIONS.map((section) => (
          <section key={section.title}>
            <h2 className="font-display text-lg font-bold text-blu-ink">{tx(section.title)}</h2>
            <p className="mt-1.5">{tx(section.text)}</p>
          </section>
        ))}
        <p className="border-t border-blu-border pt-6 text-sm">
          {tx('If you see a profile or post that looks false or harmful, please report it or contact us.')}{' '}
          <Link href="/contact" className="font-semibold text-blu-electric hover:underline">
            {tx('Contact Us')}
          </Link>
        </p>
      </div>
    </div>
  );
}
