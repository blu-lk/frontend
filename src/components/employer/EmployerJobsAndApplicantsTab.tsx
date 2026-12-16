'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Archive, Briefcase, CheckCircle2, ExternalLink, Lock, Plus, XCircle } from 'lucide-react';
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
  shortlisted: 'bg-[#0055FF]/10 text-[#0055FF]',
  interview_requested: 'bg-indigo-50 text-indigo-700',
  offered: 'bg-emerald-50 text-emerald-700',
  hired: 'bg-emerald-600 text-white',
  rejected: 'bg-rose-50 text-rose-700',
  withdrawn: 'bg-[#F5F5F7] text-[#6E6E73]',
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

  const [filterStatus, setFilterStatus] = useState('');
  const [filterJobId, setFilterJobId] = useState('');
  const [noteDrafts, setNoteDrafts] = useState<Record<number, string>>({});
  const [candMsgDrafts, setCandMsgDrafts] = useState<Record<number, string>>({});

  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  async function createJob(e: React.FormEvent) {
    e.preventDefault();
    if (salaryMin && salaryMax && Number(salaryMax) < Number(salaryMin)) {
      setErr('Maximum remuneration must be greater than or equal to minimum remuneration.');
      return;
    }
    setBusy(true);
    setMsg('');
    setErr('');
    try {
      await apiFetch(`/api/v1/companies/${companyId}/jobs`, {
        method: 'POST',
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
          status: publishNow ? 'published' : 'draft',
        }),
      });
      setTitle('');
      setDescription('');
      setLocationDetail('');
      setSkillsInput('');
      setSalaryMin('');
      setSalaryMax('');
      setMsg(publishNow ? 'Domestic opportunity published to Blu Careers.' : 'Opportunity saved as draft.');
      await onReload();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Unable to save opportunity.');
    } finally {
      setBusy(false);
    }
  }

  async function transitionJob(jobId: number, action: 'publish' | 'close' | 'archive') {
    setMsg('');
    setErr('');
    try {
      await apiFetch(`/api/v1/companies/${companyId}/jobs/${jobId}/${action}`, { method: 'POST' });
      setMsg(`Opportunity marked as ${action === 'publish' ? 'published' : action === 'close' ? 'closed' : 'archived'}.`);
      await onReload();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Action failed.');
    }
  }

  async function updateApplicant(app: JobApplicationItem, nextStatus?: string) {
    setMsg('');
    setErr('');
    try {
      await apiFetch(`/api/v1/companies/${companyId}/applications/${app.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: nextStatus || undefined,
          employer_private_notes: noteDrafts[app.id] ?? app.employer_private_notes ?? '',
          candidate_message: candMsgDrafts[app.id] || undefined,
        }),
      });
      setCandMsgDrafts((p) => ({ ...p, [app.id]: '' }));
      setMsg(nextStatus ? `Applicant moved to ${nextStatus.replace('_', ' ')}.` : 'Private recruitment notes saved.');
      await onReload();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Unable to update applicant.');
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
          <form onSubmit={createJob} className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-[#111318]">
                  Post a Skilled Opportunity (Sri Lanka Domestic)
                </h2>
                <p className="text-xs text-[#6E6E73]">
                  Employment, contract, and apprenticeship vacancies only. Overseas recruitment is
                  disabled until SLBFE licensing is confirmed.
                </p>
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-[#111318]">Vacancy Title *</span>
                <input
                  type="text"
                  required
                  minLength={4}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Senior 3-Phase Industrial Electrician"
                  className="blu-input mt-1 text-xs"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#111318]">Trade Category</span>
                <select
                  value={tradeCategoryId}
                  onChange={(e) => setTradeCategoryId(e.target.value ? Number(e.target.value) : '')}
                  className="blu-input mt-1 text-xs"
                >
                  <option value="">Select trade...</option>
                  {taxonomies.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#111318]">Employment Type *</span>
                <select
                  value={empType}
                  onChange={(e) => setEmpType(e.target.value)}
                  className="blu-input mt-1 text-xs"
                >
                  {EMP_TYPES.map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#111318]">District (Sri Lanka) *</span>
                <select aria-label="District"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="blu-input mt-1 text-xs"
                >
                  {(taxonomies.districts.length ? taxonomies.districts : ['Colombo', 'Gampaha', 'Kandy', 'Galle']).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#111318]">Area / Town (Optional)</span>
                <input
                  type="text"
                  value={locationDetail}
                  onChange={(e) => setLocationDetail(e.target.value)}
                  placeholder="e.g. Peliyagoda / Colombo 03"
                  className="blu-input mt-1 text-xs"
                />
              </label>

              <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                <label className="block">
                  <span className="text-xs font-semibold text-[#111318]">Min NVQ</span>
                  <select aria-label="Minimum NVQ level"
                    value={minNvq}
                    onChange={(e) => setMinNvq(e.target.value)}
                    className="blu-input mt-1 text-xs"
                  >
                    <option value="">Any</option>
                    {taxonomies.nvq_levels.map((n) => (
                      <option key={n.code} value={n.code}>
                        {n.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-[#111318]">Min Years Exp</span>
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
                  <span className="text-xs font-semibold text-[#111318]">Vacancies</span>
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
                  <span className="text-xs font-semibold text-[#111318]">Min Salary (LKR)</span>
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
                  <span className="text-xs font-semibold text-[#111318]">Max Salary (LKR)</span>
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
                  <span className="text-xs font-semibold text-[#111318]">Salary Display</span>
                  <select
                    value={salaryVis}
                    onChange={(e) => setSalaryVis(e.target.value)}
                    className="blu-input mt-1 text-xs"
                  >
                    <option value="public">Show Range</option>
                    <option value="negotiable">Negotiable</option>
                    <option value="hidden">Hidden</option>
                  </select>
                </label>
              </div>

              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-[#111318]">Required Skills (comma separated)</span>
                <input
                  type="text"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder="3-Phase Wiring, DB Panels, Fault Diagnostics"
                  className="blu-input mt-1 text-xs"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-[#111318]">Role Description &amp; Scope *</span>
                <textarea
                  rows={4}
                  required
                  minLength={20}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe daily responsibilities, work sites, shift expectations, safety gear, and benefits..."
                  className="blu-input mt-1 text-xs"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#111318]">
                <input
                  type="checkbox"
                  checked={publishNow}
                  onChange={(e) => setPublishNow(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#0055FF]"
                />
                Publish immediately to Blu Careers
              </label>

              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0055FF] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0044CC] disabled:opacity-60"
              >
                <Plus className="h-3.5 w-3.5" />
                {busy ? 'Saving...' : publishNow ? 'Publish Opportunity' : 'Save Draft'}
              </button>
            </div>
          </form>
        )}

        {/* Existing Vacancies List */}
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#111318]">
            Company Opportunities ({opportunities.length})
          </h2>
          {opportunities.length === 0 ? (
            <p className="text-xs text-[#6E6E73]">No opportunities created yet.</p>
          ) : (
            <div className="divide-y divide-[#F0F0F2]">
              {opportunities.map((job) => (
                <div key={job.id} className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-sm font-bold text-[#111318]">{job.title}</p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          job.status === 'published'
                            ? 'bg-emerald-50 text-emerald-700'
                            : job.status === 'closed'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-[#F5F5F7] text-[#6E6E73]'
                        }`}
                      >
                        {job.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#525866]">
                      {job.district} · {job.employment_type.replace('_', ' ')} ·{' '}
                      <strong>{job.applications_count || 0}</strong> applicants
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {job.status === 'published' && (
                      <Link
                        href={`/jobs/${job.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] px-3 py-1.5 text-xs font-semibold text-[#111318] hover:border-[#111318]"
                      >
                        View <ExternalLink className="h-3 w-3" />
                      </Link>
                    )}
                    {canRecruit && job.status !== 'published' && (
                      <button
                        type="button"
                        onClick={() => transitionJob(job.id, 'publish')}
                        className="inline-flex items-center gap-1 rounded-full bg-[#0055FF] px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        <CheckCircle2 className="h-3 w-3" /> Publish
                      </button>
                    )}
                    {canRecruit && job.status === 'published' && (
                      <button
                        type="button"
                        onClick={() => transitionJob(job.id, 'close')}
                        className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700"
                      >
                        <XCircle className="h-3 w-3" /> Close Vacancy
                      </button>
                    )}
                    {canRecruit && job.status !== 'archived' && (
                      <button
                        type="button"
                        onClick={() => transitionJob(job.id, 'archive')}
                        className="inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] px-3 py-1.5 text-xs font-semibold text-[#525866]"
                      >
                        <Archive className="h-3 w-3" /> Archive
                      </button>
                    )}
                  </div>
                </div>
              ))}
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

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4">
        <select aria-label="Filter by opportunity"
          value={filterJobId}
          onChange={(e) => setFilterJobId(e.target.value)}
          className="blu-input w-auto text-xs"
        >
          <option value="">All Vacancies</option>
          {opportunities.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title}
            </option>
          ))}
        </select>
        <select aria-label="Filter by application status"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="blu-input w-auto text-xs"
        >
          <option value="">All Pipeline Statuses</option>
          {Object.keys(STATUS_BADGES).map((st) => (
            <option key={st} value={st}>
              {st.replace('_', ' ')}
            </option>
          ))}
        </select>
        <span className="ml-auto text-xs font-semibold text-[#525866]">
          {filteredApps.length} {filteredApps.length === 1 ? 'applicant' : 'applicants'}
        </span>
      </div>

      {filteredApps.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-10 text-center text-sm text-[#525866]">
          <Briefcase className="mx-auto h-8 w-8 text-[#9CA3AF]" />
          <p className="mt-3 font-semibold text-[#111318]">No applications in this view yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApps.map((app) => {
            const snap = app.profile_snapshot || {};
            const transitions = app.allowed_transitions || [];
            return (
              <div key={app.id} className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-bold text-[#111318]">
                        {snap.name || 'Blu Professional'}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          STATUS_BADGES[app.status] || 'bg-[#F5F5F7] text-[#6E6E73]'
                        }`}
                      >
                        {app.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-[#525866]">
                      Applied for <strong className="text-[#111318]">{app.job_title}</strong> ·{' '}
                      {snap.headline || snap.primary_trade || 'Skilled Technician'} ·{' '}
                      {snap.district || 'Sri Lanka'} ({snap.years_experience || 0} yrs)
                    </p>
                  </div>

                  {snap.slug && (
                    <Link
                      href={`/in/${snap.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 rounded-full border border-[#D2D2D7] px-3 py-1.5 text-xs font-semibold text-[#111318] hover:border-[#0055FF] hover:text-[#0055FF]"
                    >
                      View Blu Profile <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                </div>

                {app.cover_note && (
                  <div className="rounded-xl bg-[#F7F6F2] p-3.5 text-xs leading-relaxed text-[#252830]">
                    <span className="font-bold text-[#111318]">Candidate Note: </span>
                    {app.cover_note}
                  </div>
                )}

                {/* Permitted Snapshot Contact + Credentials */}
                <div className="grid gap-3 text-xs sm:grid-cols-2">
                  <div className="rounded-xl border border-[#F0F0F2] p-3 space-y-1">
                    <p className="font-bold text-[#111318]">Permitted Contact Shared</p>
                    <p className="text-[#525866]">
                      WhatsApp: {snap.contact?.whatsapp || 'Not shared'} · Phone:{' '}
                      {snap.contact?.phone || 'Not shared'} · Email: {snap.contact?.email || 'Not shared'}
                    </p>
                    {snap.skills && snap.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {snap.skills.slice(0, 6).map((s) => (
                          <span key={s} className="rounded-full bg-[#F7F6F2] px-2 py-0.5 text-[11px] font-medium">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="rounded-xl border border-[#F0F0F2] p-3 space-y-1">
                    <p className="font-bold text-[#111318]">Qualifications &amp; Portfolio Snapshot</p>
                    {snap.qualifications && snap.qualifications.length > 0 ? (
                      snap.qualifications.slice(0, 3).map((q, i) => (
                        <p key={i} className="text-[#525866]">
                          {q.title} {q.nvq_level ? `(NVQ ${q.nvq_level})` : ''} ·{' '}
                          <span className="font-semibold">
                            {q.verification_status === 'verified' ? 'Verified' : 'Self-Declared'}
                          </span>
                        </p>
                      ))
                    ) : (
                      <p className="text-[#6E6E73]">No formal qualifications listed in snapshot.</p>
                    )}
                  </div>
                </div>

                {/* Private Employer Notes + Status Transitions */}
                {canRecruit && (
                  <div className="border-t border-[#F0F0F2] pt-4 space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#111318]">
                          <Lock className="h-3 w-3 text-[#0055FF]" />
                          Private Internal Notes (Never shown to candidate)
                        </span>
                        <textarea
                          rows={2}
                          value={noteDrafts[app.id] ?? app.employer_private_notes ?? ''}
                          onChange={(e) => setNoteDrafts((p) => ({ ...p, [app.id]: e.target.value }))}
                          placeholder="Internal evaluation notes..."
                          className="blu-input mt-1 text-xs"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] font-bold text-[#111318]">
                          Optional Candidate Update Message
                        </span>
                        <textarea
                          rows={2}
                          value={candMsgDrafts[app.id] ?? ''}
                          onChange={(e) => setCandMsgDrafts((p) => ({ ...p, [app.id]: e.target.value }))}
                          placeholder="e.g. Interview scheduled for Tuesday 10 AM at Colombo office..."
                          className="blu-input mt-1 text-xs"
                        />
                      </label>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateApplicant(app)}
                        className="rounded-full border border-[#D2D2D7] px-3.5 py-1.5 text-xs font-semibold text-[#111318] hover:border-[#111318]"
                      >
                        Save Private Notes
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
                              ? 'bg-[#0055FF] text-white hover:bg-[#0044CC]'
                              : 'bg-[#111318] text-white hover:bg-[#0055FF]'
                          }`}
                        >
                          Move to {st.replace('_', ' ')}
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
