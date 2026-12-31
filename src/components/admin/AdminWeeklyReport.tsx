'use client';

import { useEffect, useState } from 'react';
import { ApiError, apiFetch } from '@/lib/api';

interface ReportWeek {
  starts_on: string;
  workers_contacted: number;
  contact_details_opened: number;
  employer_messages: number;
  new_workers: number;
  new_employers: number;
  profiles_published: number;
  job_applications: number;
}

interface WeeklyReport {
  weeks: ReportWeek[];
  signup: {
    joined: number;
    email_confirmed: number;
    profile_saved: number;
    profile_published: number;
    profile_finished: number;
  };
}

const COLUMNS: [keyof ReportWeek, string][] = [
  ['workers_contacted', 'Workers contacted'],
  ['contact_details_opened', 'Contact details opened'],
  ['employer_messages', 'Employer messages'],
  ['new_workers', 'New workers'],
  ['new_employers', 'New employers'],
  ['profiles_published', 'Profiles published'],
  ['job_applications', 'Job applications'],
];

function weekLabel(startsOn: string): string {
  const day = (offset: number) => {
    const date = new Date(`${startsOn}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + offset);
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  };
  return `${day(0)} – ${day(6)}`;
}

export function AdminWeeklyReport() {
  const [report, setReport] = useState<WeeklyReport | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiFetch<WeeklyReport>('/api/v1/admin/weekly-report').then(
      (res) => active && setReport(res),
      (e) =>
        active &&
        setError(
          e instanceof ApiError && e.status === 404
            ? 'The weekly report appears here after the backend is updated.'
            : 'The weekly report could not be loaded.'
        )
    );
    return () => {
      active = false;
    };
  }, []);

  if (!report) {
    return (
      <section className="rounded-2xl border border-blu-border bg-white p-6 text-sm text-blu-inkMuted">
        {error || 'Loading the weekly report...'}
      </section>
    );
  }

  const [now, last] = report.weeks;
  const { signup } = report;
  const steps: [string, number][] = [
    ['Signed up', signup.joined],
    ['Saved their profile', signup.profile_saved],
    ['Published it', signup.profile_published],
    ['Finished it (80% or more)', signup.profile_finished],
  ];
  // The step that loses the most people is where help is needed first.
  const losses = steps.slice(1).map(([, count], i) => steps[i][1] - count);
  const worst = Math.max(0, ...losses);
  const worstStep = worst > 0 ? losses.indexOf(worst) + 1 : -1;

  return (
    <section className="rounded-2xl border border-blu-border bg-white p-6">
      <h2 className="font-display text-lg font-bold text-blu-ink">Weekly report</h2>
      <p className="mt-3 text-sm text-blu-inkSecondary">
        <span className="font-display text-4xl font-extrabold tabular-nums tracking-[-0.03em] text-blu-ink">
          {now.workers_contacted}
        </span>{' '}
        {now.workers_contacted === 1 ? 'worker' : 'workers'} contacted so far this week. Last week: {last.workers_contacted}.
      </p>

      <div className="mt-5 grid gap-8 2xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Weekly numbers">
            <table className="w-full min-w-[640px] text-right text-xs tabular-nums">
              <thead>
                <tr className="border-b border-blu-border align-bottom text-blu-inkSecondary">
                  <th scope="col" className="py-2 pr-3 text-left font-semibold">
                    Week
                  </th>
                  {COLUMNS.map(([key, label]) => (
                    <th key={key} scope="col" className="px-2 py-2 font-semibold">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {report.weeks.map((week, i) => (
                  <tr key={week.starts_on} className="border-b border-blu-iceSubtle">
                    <th scope="row" className="whitespace-nowrap py-2.5 pr-3 text-left font-semibold text-blu-ink">
                      {i === 0 ? 'This week' : weekLabel(week.starts_on)}
                    </th>
                    {COLUMNS.map(([key], column) => (
                      <td key={key} className={`px-2 py-2.5 ${column === 0 ? 'font-bold text-blu-ink' : 'text-blu-inkSecondary'}`}>
                        {week[key]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-blu-inkMuted">
            A worker counts as contacted when an employer messages them, or someone opens the contact details on their
            profile. Opened details are counted from the day this report was added. Calls from a shared Blu Card are not
            counted.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold text-blu-ink">Where new workers stop</h3>
          <p className="mt-0.5 text-xs text-blu-inkMuted">Workers who joined in these 8 weeks.</p>
          <ol className="mt-4 space-y-3.5">
            {steps.map(([label, count], i) => (
              <li key={label}>
                <p className="flex justify-between gap-3 text-xs text-blu-inkSecondary">
                  <span className="font-semibold">{label}</span>
                  <span className="tabular-nums">
                    {count}
                    {i > 0 && signup.joined > 0 && ` (${Math.round((count / signup.joined) * 100)}%)`}
                  </span>
                </p>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-blu-iceSubtle" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-blu-electric"
                    style={{ width: `${signup.joined ? (count / signup.joined) * 100 : 0}%` }}
                  />
                </div>
                {i === worstStep && (
                  <p className="mt-1 text-xs font-semibold text-amber-800">Most people are lost here: {worst}</p>
                )}
              </li>
            ))}
          </ol>
          <p className="mt-4 text-xs text-blu-inkSecondary">
            Confirmed their email: {signup.email_confirmed} of {signup.joined}.
            {signup.joined >= 5 && signup.email_confirmed === 0 && ' Nobody has, so check that emails are arriving.'}
          </p>
        </div>
      </div>
    </section>
  );
}
