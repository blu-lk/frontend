'use client';

import { useRef, useState } from 'react';
import { useT } from '@/lib/i18n';
import Link from 'next/link';
import { Archive, Briefcase, CheckCircle2, ExternalLink, Lock, Pencil, Plus, XCircle } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import type { JobApplicationItem, JobOpportunityItem, TaxonomiesBootstrap } from '@/types/pro';

const EMP_TYPES = [
  ['full_time', 'Full-Time Employment'],
  ['part_time', 'Part-Time Employment'],
  ['fixed_term', 'Fixed-Term Employment'],
  ['contract', 'Contract Engagement'],
  ['apprenticeship', 'Apprenticeship'],
  ['internship', 'Vocational Internship'],
];

const STATUS_BADGES: Record<string, string> = {
  submitted: 'bg-blue-50 text-blue-700',
  under_review: 'bg-amber-50 text-amber-700',
  shortlisted: 'bg-blu-electric/10 text-blu-electric',
  interview_requested: 'bg-indigo-50 text-indigo-700',
  offered: 'bg-emerald-50 text-emerald-700',
  hired: 'bg-emerald-600 text-white',
  rejected: 'bg-rose-50 text-rose-700',
  withdrawn: 'bg-blu-iceSubtle text-blu-inkMuted',
};

export function EmployerJobsAndApplicantsTab({
  mode,
  companyId,
  canRecruit,
  opportunities,
  applications,
  taxonomies,
  onReload,
}: {
  mode: 'opportunities' | 'applicants';
  companyId: number;
  canRecruit: boolean;
  opportunities: JobOpportunityItem[];
  applications: JobApplicationItem[];
  taxonomies: TaxonomiesBootstrap;
  onReload: () => Promise<void>;
}) {
  const tx = useT();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tradeCategoryId, setTradeCategoryId] = useState<number | ''>('');
  const [empType, setEmpType] = useState('full_time');
  const [district, setDistrict] = useState('Colombo');
  const [locationDetail, setLocationDetail] = useState('');
  const [minNvq, setMinNvq] = useState('');
  const [minExp, setMinExp] = useState(1);
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [salaryVis, setSalaryVis] = useState('public');
  const [vacancies, setVacancies] = useState(1);
  const [skillsInput, setSkillsInput] = useState('');
  const [publishNow, setPublishNow] = useState(true);
  const [editing, setEditing] = useState<JobOpportunityItem | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const [filterStatus, setFilterStatus] = useState('');
  const [filterJobId, setFilterJobId] = useState('');
  const [noteDrafts, setNoteDrafts] = useState<Record<number, string>>({});
  const [candMsgDrafts, setCandMsgDrafts] = useState<Record<number, string>>({});

  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  function resetForm() {
    setEditing(null);
    setTitle('');
    setDescription('');
    setTradeCategoryId('');
    setEmpType('full_time');
    setDistrict('Colombo');
    setLocationDetail('');
    setMinNvq('');
    setMinExp(1);
    setSkillsInput('');
    setSalaryMin('');
    setSalaryMax('');
    setSalaryVis('public');
    setVacancies(1);
  }

  function startEdit(job: JobOpportunityItem) {
    setMsg('');
    setErr('');
    setEditing(job);
    setTitle(job.title);
    setDescription(job.description || '');
    setTradeCategoryId(job.trade_category_id ?? '');
    setEmpType(job.employment_type);
    setDistrict(job.district);
    setLocationDetail(job.location_detail || '');
    setMinNvq(job.min_nvq_level || '');
    setMinExp(job.min_years_experience || 0);
    setSkillsInput((job.required_skills || []).join(', '));
    setSalaryMin(job.salary_min != null ? String(job.salary_min) : '');
    setSalaryMax(job.salary_max != null ? String(job.salary_max) : '');
    setSalaryVis(job.salary_visibility || 'public');
    setVacancies(job.vacancies_count || 1);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function saveJob(e: React.FormEvent) {
    e.preventDefault();
    if (salaryMin && salaryMax && Number(salaryMax) < Number(salaryMin)) {
      setErr(tx('Maximum remuneration must be greater than or equal to minimum remuneration.'));
      return;
    }
    setBusy(true);
    setMsg('');
    setErr('');
    try {
      await apiFetch(`/api/v1/companies/${companyId}/jobs${editing ? `/${editing.id}` : ''}`, {
        method: editing ? 'PATCH' : 'POST',
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          trade_category_id: tradeCategoryId ? Number(tradeCategoryId) : null,
          employment_type: empType,
          district,
          location_detail: locationDetail.trim() || null,
          min_nvq_level: minNvq || null,
          min_years_experience: Number(minExp) || 0,
          salary_min: salaryMin ? Number(salaryMin) : null,
          salary_max: salaryMax ? Number(salaryMax) : null,
          salary_visibility: salaryVis,
          vacancies_count: Number(vacancies) || 1,
          required_skills: skillsInput
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          // Editing keeps the current state; Publish and Close are separate buttons.
          ...(editing ? {} : { status: publishNow ? 'published' : 'draft' }),
        }),
      });
      resetForm();
      setMsg(editing ? tx('Vacancy updated.') : publishNow ? tx('Domestic opportunity published to Blu Careers.') : tx('Opportunity saved as draft.'));
      await onReload();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : tx('Unable to save opportunity.'));
    } finally {
      setBusy(false);
    }
  }

  async function transitionJob(jobId: number, action: 'publish' | 'close' | 'archive') {
    setMsg('');
    setErr('');
    try {
      await apiFetch(`/api/v1/companies/${companyId}/jobs/${jobId}/${action}`, { method: 'POST' });
      setMsg(tx('Opportunity marked as {0}.', [tx(action === 'publish' ? 'published' : action === 'close' ? 'closed' : 'archived')]));
      await onReload();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : tx('Action failed.'));
    }
  }

  async function updateApplicant(app: JobApplicationItem, nextStatus?: string) {
    const message = (candMsgDrafts[app.id] || '').trim();
    setMsg('');
    setErr('');
    try {
      await apiFetch(`/api/v1/companies/${companyId}/applications/${app.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: nextStatus || undefined,
          employer_private_notes: noteDrafts[app.id] ?? app.employer_private_notes ?? '',
          candidate_message: message || undefined,
        }),
      });
      setCandMsgDrafts((p) => ({ ...p, [app.id]: '' }));
      setMsg(nextStatus ? tx('Applicant moved to {0}.', [tx(nextStatus.replace('_', ' '))]) : message ? tx('Message sent to the applicant.') : tx('Private recruitment notes saved.'));
      await onReload();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : tx('Unable to update applicant.'));
    }
  }

  if (mode === 'opportunities') {
    return (
      <div className="space-y-6">
        {msg && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
            {msg}
          </div>
        )}
        {err && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
            {err}
          </div>
        )}

        {canRecruit && (
          <form ref={formRef} onSubmit={saveJob} className="scroll-mt-24 rounded-2xl border border-blu-border bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-blu-ink">
                  {editing ? tx('Edit vacancy: {0}', [editing.title]) : tx('Post a Skilled Opportunity (Sri Lanka Domestic)')}
                </h2>
                <p className="text-xs text-blu-inkMuted">
                  {tx('Employment, contract, and apprenticeship vacancies only. Overseas recruitment is disabled until SLBFE licensing is confirmed.')}
                </p>
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-blu-ink">{tx('Vacancy Title *')}</span>
                <input
                  type="text"
                  required
                  minLength={4}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={tx('e.g. Senior 3-Phase Industrial Electrician')}
                  className="blu-input mt-1 text-xs"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">{tx('Trade Category')}</span>
                <select
                  value={tradeCategoryId}
                  onChange={(e) => setTradeCategoryId(e.target.value ? Number(e.target.value) : '')}
                  className="blu-input mt-1 text-xs"
                >
                  <option value="">{tx('Select trade...')}</option>
                  {taxonomies.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">{tx('Employment Type *')}</span>
                <select
                  value={empType}
                  onChange={(e) => setEmpType(e.target.value)}
                  className="blu-input mt-1 text-xs"
                >
                  {EMP_TYPES.map(([val, label]) => (
                    <option key={val} value={val}>
                      {tx(label)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">{tx('District (Sri Lanka) *')}</span>
                <select aria-label={tx('District')}
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="blu-input mt-1 text-xs"
                >
                  {(taxonomies.districts.length ? taxonomies.districts : ['Colombo', 'Gampaha', 'Kandy', 'Galle']).map((d) => (
                    <option key={d} value={d}>
                      {tx(d)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-blu-ink">{tx('Area / Town (Optional)')}</span>
                <input
                  type="text"
                  value={locationDetail}
                  onChange={(e) => setLocationDetail(e.target.value)}
                  placeholder={tx('e.g. Peliyagoda / Colombo 03')}
                  className="blu-input mt-1 text-xs"
                />
              </label>

              <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Min NVQ')}</span>
                  <select aria-label={tx('Minimum NVQ level')}
                    value={minNvq}
                    onChange={(e) => setMinNvq(e.target.value)}
                    className="blu-input mt-1 text-xs"
                  >
                    <option value="">{tx('Any')}</option>
                    {taxonomies.nvq_levels.map((n) => (
                      <option key={n.code} value={n.code}>
                        {tx(n.label)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Min Years Exp')}</span>
                  <input
                    type="number"
                    min={0}
                    max={40}
                    value={minExp}
                    onChange={(e) => setMinExp(Number(e.target.value) || 0)}
                    className="blu-input mt-1 text-xs"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Vacancies')}</span>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={vacancies}
                    onChange={(e) => setVacancies(Number(e.target.value) || 1)}
                    className="blu-input mt-1 text-xs"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Min Salary (LKR)')}</span>
                  <input
                    type="number"
                    min={0}
                    value={salaryMin}
                    onChange={(e) => setSalaryMin(e.target.value)}
                    placeholder="95000"
                    className="blu-input mt-1 text-xs"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Max Salary (LKR)')}</span>
                  <input
                    type="number"
                    min={0}
                    value={salaryMax}
                    onChange={(e) => setSalaryMax(e.target.value)}
                    placeholder="140000"
                    className="blu-input mt-1 text-xs"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">{tx('Salary Display')}</span>
                  <select
                    value={salaryVis}
                    onChange={(e) => setSalaryVis(e.target.value)}
                    className="blu-input mt-1 text-xs"
                  >
                    <option value="public">{tx('Show Range')}</option>
                    <option value="negotiable">{tx('Negotiable')}</option>
                    <option value="hidden">{tx('Hidden')}</option>
                  </select>
                </label>
              </div>

              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-blu-ink">{tx('Required Skills (comma separated)')}</span>
                <input
                  type="text"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder={tx('3-Phase Wiring, DB Panels, Fault Diagnostics')}
                  className="blu-input mt-1 text-xs"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-blu-ink">{tx('Role Description & Scope *')}</span>
                <textarea
                  rows={4}
                  required
                  minLength={20}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={tx('Describe daily responsibilities, work sites, shift expectations, safety gear, and benefits...')}
                  className="blu-input mt-1 text-xs"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {editing ? (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-full border border-blu-borderStrong px-4 py-2 text-xs font-semibold text-blu-ink hover:border-blu-ink"
                >
                  {tx('Cancel')}
                </button>
              ) : (
                <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-blu-ink">
                  <input
                    type="checkbox"
                    checked={publishNow}
                    onChange={(e) => setPublishNow(e.target.checked)}
                    className="h-4 w-4 rounded accent-blu-electric"
                  />
                  {tx('Publish immediately to Blu Careers')}
                </label>
              )}

              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-full bg-blu-electric px-5 py-2.5 text-xs font-semibold text-white hover:bg-blu-electricHover disabled:opacity-60"
              >
                {editing ? <Pencil className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                {busy ? tx('Saving...') : editing ? tx('Save changes') : publishNow ? tx('Publish Opportunity') : tx('Save Draft')}
              </button>
            </div>
          </form>
        )}

        {/* Existing Vacancies List */}
        <div className="rounded-2xl border border-blu-border bg-white p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-blu-ink">
            {tx('Company Opportunities ({0})', [opportunities.length])}
          </h2>
          {opportunities.length === 0 ? (
            <p className="text-xs text-blu-inkMuted">{tx('No opportunities created yet.')}</p>
          ) : (
            <div className="divide-y divide-blu-iceSubtle">
              {opportunities.map((job) => {
                const expired = job.status === 'published' && Boolean(job.expires_at) && new Date(job.expires_at as string) < new Date();
                const live = job.status === 'published' && !expired;
                const suspended = job.moderation_status === 'suspended';
                return (
                <div key={job.id} className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-sm font-bold text-blu-ink">{job.title}</p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          suspended
                            ? 'bg-rose-50 text-rose-700'
                            : live
                            ? 'bg-emerald-50 text-emerald-700'
                            : job.status === 'closed' || expired
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-blu-iceSubtle text-blu-inkMuted'
                        }`}
                      >
                        {suspended ? tx('Suspended by Blu') : expired ? tx('Expired') : tx(job.status)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-blu-inkSecondary">
                      {tx(job.district)} · {tx(job.employment_type.replace('_', ' '))} ·{' '}
                      {tx('{0} applicants', [job.applications_count || 0])}
                    </p>
                    {suspended && job.moderation_note && (
                      <p className="mt-0.5 text-xs text-rose-700">{tx('Reason: {0}', [job.moderation_note])}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {live && !suspended && (
                      <Link
                        href={`/jobs/${job.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 rounded-full border border-blu-border px-3 py-1.5 text-xs font-semibold text-blu-ink hover:border-blu-ink"
                      >
                        {tx('View')}{' '}<ExternalLink className="h-3 w-3" />
                      </Link>
                    )}
                    {canRecruit && (
                      <button
                        type="button"
                        onClick={() => startEdit(job)}
                        className="inline-flex items-center gap-1 rounded-full border border-blu-border px-3 py-1.5 text-xs font-semibold text-blu-ink hover:border-blu-ink"
                      >
                        <Pencil className="h-3 w-3" />{' '}{tx('Edit')}
                      </button>
                    )}
                    {canRecruit && !live && !suspended && (
                      <button
                        type="button"
                        onClick={() => transitionJob(job.id, 'publish')}
                        className="inline-flex items-center gap-1 rounded-full bg-blu-electric px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        <CheckCircle2 className="h-3 w-3" />{' '}{tx('Publish')}
                      </button>
                    )}
                    {canRecruit && job.status === 'published' && (
                      <button
                        type="button"
                        onClick={() => transitionJob(job.id, 'close')}
                        className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700"
                      >
                        <XCircle className="h-3 w-3" />{' '}{tx('Close Vacancy')}
                      </button>
                    )}
                    {canRecruit && job.status !== 'archived' && (
                      <button
                        type="button"
                        onClick={() => transitionJob(job.id, 'archive')}
                        className="inline-flex items-center gap-1 rounded-full border border-blu-border px-3 py-1.5 text-xs font-semibold text-blu-inkSecondary"
                      >
                        <Archive className="h-3 w-3" />{' '}{tx('Archive')}
                      </button>
                    )}
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Applicants Pipeline Tab
  const filteredApps = applications.filter((a) => {
    if (filterStatus && a.status !== filterStatus) return false;
    if (filterJobId && String(a.job_opportunity_id) !== filterJobId) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {msg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {msg}
        </div>
      )}
      {err && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {err}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-blu-border bg-white p-4">
        <select aria-label={tx('Filter by opportunity')}
          value={filterJobId}
          onChange={(e) => setFilterJobId(e.target.value)}
          className="blu-input w-auto text-xs"
        >
          <option value="">{tx('All Vacancies')}</option>
          {opportunities.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title}
            </option>
          ))}
        </select>
        <select aria-label={tx('Filter by application status')}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="blu-input w-auto text-xs"
        >
          <option value="">{tx('All Pipeline Statuses')}</option>
          {Object.keys(STATUS_BADGES).map((st) => (
            <option key={st} value={st}>
              {tx(st.replace('_', ' '))}
            </option>
          ))}
        </select>
        <span className="ml-auto text-xs font-semibold text-blu-inkSecondary">
          {filteredApps.length === 1 ? tx('1 applicant') : tx('{0} applicants', [filteredApps.length])}
        </span>
      </div>

      {filteredApps.length === 0 ? (
        <div className="rounded-2xl border border-blu-border bg-white p-10 text-center text-sm text-blu-inkSecondary">
          <Briefcase className="mx-auto h-8 w-8 text-blu-darkMuted" />
          <p className="mt-3 font-semibold text-blu-ink">{tx('No applications in this view yet.')}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApps.map((app) => {
            const snap = app.profile_snapshot || {};
            const transitions = app.allowed_transitions || [];
            return (
              <div key={app.id} className="rounded-2xl border border-blu-border bg-white p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-bold text-blu-ink">
                        {snap.name || tx('Blu Professional')}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          STATUS_BADGES[app.status] || 'bg-blu-iceSubtle text-blu-inkMuted'
                        }`}
                      >
                        {tx(app.status.replace('_', ' '))}
                      </span>
                    </div>
                    <p className="text-xs text-blu-inkSecondary">
                      {tx('Applied for {0} · {1} · {2} ({3} yrs)', [app.job_title, snap.headline || snap.primary_trade || tx('Skilled Technician'), snap.district || tx('Sri Lanka'), snap.years_experience || 0])}
                    </p>
                  </div>

                  {snap.slug && (
                    <Link
                      href={`/in/${snap.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 rounded-full border border-blu-borderStrong px-3 py-1.5 text-xs font-semibold text-blu-ink hover:border-blu-electric hover:text-blu-electric"
                    >
                      {tx('View Blu Profile')}{' '}<ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                </div>

                {app.cover_note && (
                  <div className="rounded-xl bg-blu-warm p-3.5 text-xs leading-relaxed text-blu-charcoal3">
                    <span className="font-bold text-blu-ink">{tx('Candidate Note:')}{' '}</span>
                    {app.cover_note}
                  </div>
                )}

                {/* Permitted Snapshot Contact + Credentials */}
                <div className="grid gap-3 text-xs sm:grid-cols-2">
                  <div className="rounded-xl border border-blu-iceSubtle p-3 space-y-1">
                    <p className="font-bold text-blu-ink">{tx('Permitted Contact Shared')}</p>
                    <p className="text-blu-inkSecondary">
                      {tx('WhatsApp: {0} · Phone: {1} · Email: {2}', [snap.contact?.whatsapp || tx('Not shared'), snap.contact?.phone || tx('Not shared'), snap.contact?.email || tx('Not shared')])}
                    </p>
                    {snap.skills && snap.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {snap.skills.slice(0, 6).map((s) => (
                          <span key={s} className="rounded-full bg-blu-warm px-2 py-0.5 text-[11px] font-medium">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="rounded-xl border border-blu-iceSubtle p-3 space-y-1">
                    <p className="font-bold text-blu-ink">{tx('Qualifications & Portfolio Snapshot')}</p>
                    {snap.qualifications && snap.qualifications.length > 0 ? (
                      snap.qualifications.slice(0, 3).map((q, i) => (
                        <p key={i} className="text-blu-inkSecondary">
                          {q.title} {q.nvq_level ? tx('(NVQ {0})', [q.nvq_level]) : ''} ·{' '}
                          <span className="font-semibold">
                            {q.verification_status === 'verified' ? tx('Verified') : tx('Self-Declared')}
                          </span>
                        </p>
                      ))
                    ) : (
                      <p className="text-blu-inkMuted">{tx('No formal qualifications listed in snapshot.')}</p>
                    )}
                  </div>
                </div>

                {/* Private Employer Notes + Status Transitions */}
                {canRecruit && (
                  <div className="border-t border-blu-iceSubtle pt-4 space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blu-ink">
                          <Lock className="h-3 w-3 text-blu-electric" />
                          {tx('Private Internal Notes (Never shown to candidate)')}
                        </span>
                        <textarea
                          rows={2}
                          value={noteDrafts[app.id] ?? app.employer_private_notes ?? ''}
                          onChange={(e) => setNoteDrafts((p) => ({ ...p, [app.id]: e.target.value }))}
                          placeholder={tx('Internal evaluation notes...')}
                          className="blu-input mt-1 text-xs"
                        />
                      </label>
                      {app.status !== 'withdrawn' && <label className="block">
                        <span className="text-[11px] font-bold text-blu-ink">
                          {tx('Message to the applicant (they will see this)')}
                        </span>
                        <textarea
                          rows={2}
                          value={candMsgDrafts[app.id] ?? ''}
                          onChange={(e) => setCandMsgDrafts((p) => ({ ...p, [app.id]: e.target.value }))}
                          placeholder={tx('e.g. Interview scheduled for Tuesday 10 AM at Colombo office...')}
                          className="blu-input mt-1 text-xs"
                        />
                      </label>}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateApplicant(app)}
                        className="rounded-full border border-blu-borderStrong px-3.5 py-1.5 text-xs font-semibold text-blu-ink hover:border-blu-ink"
                      >
                        {(candMsgDrafts[app.id] || '').trim() ? tx('Send message and save notes') : tx('Save Private Notes')}
                      </button>
                      {transitions.map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => updateApplicant(app, st)}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                            st === 'rejected'
                              ? 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                              : st === 'shortlisted' || st === 'hired'
                              ? 'bg-blu-electric text-white hover:bg-blu-electricHover'
                              : 'bg-blu-charcoal text-white hover:bg-blu-electric'
                          }`}
                        >
                          {tx('Move to {0}', [tx(st.replace('_', ' '))])}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
