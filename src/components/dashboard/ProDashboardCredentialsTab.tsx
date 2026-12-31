'use client';

import { useState } from 'react';
import { useT } from '@/lib/i18n';
import { Award, Briefcase, Check, GraduationCap, Plus, Trash2, Upload } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { compressImageForUpload } from '@/lib/cv-pdf';
import type { ProfessionalProfileDetail, TaxonomiesBootstrap } from '@/types/pro';

export function ProDashboardCredentialsTab({
  mode,
  profile,
  taxonomies,
  onProfileUpdated,
}: {
  mode: 'skills_experience' | 'qualifications';
  profile: ProfessionalProfileDetail;
  taxonomies: TaxonomiesBootstrap;
  onProfileUpdated: () => Promise<void>;
}) {
  const tx = useT();
  const [selectedSkillIds, setSelectedSkillIds] = useState<number[]>(
    profile.skills.map((s) => s.id)
  );
  const [savingSkills, setSavingSkills] = useState(false);

  // Experience form
  const [companyName, setCompanyName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [empType, setEmpType] = useState('full_time');
  const [expDistrict, setExpDistrict] = useState(profile.district || 'Colombo');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isCurrent, setIsCurrent] = useState(false);
  const [summary, setSummary] = useState('');

  // Qualification form
  const [qualType, setQualType] = useState<'nvq' | 'vocational' | 'diploma' | 'trade_license' | 'safety' | 'certification'>('nvq');
  const [qualTitle, setQualTitle] = useState('');
  const [issuer, setIssuer] = useState('TVEC / VTA');
  const [nvqLevel, setNvqLevel] = useState('L4');
  const [certRef, setCertRef] = useState('');
  const [issuedAt, setIssuedAt] = useState('');
  const [certFile, setCertFile] = useState<File | null>(null);
  const [uploadingCert, setUploadingCert] = useState<number | null>(null);

  // Education form
  const [eduInst, setEduInst] = useState('');
  const [eduProgram, setEduProgram] = useState('');
  const [eduStart, setEduStart] = useState('');
  const [eduEnd, setEduEnd] = useState('');

  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const toggleSkill = (id: number) => {
    setSelectedSkillIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 25 ? [...prev, id] : prev
    );
  };

  async function saveSkills() {
    setSavingSkills(true);
    setMsg('');
    setErr('');
    try {
      await apiFetch('/api/v1/me/skills', {
        method: 'PUT',
        body: JSON.stringify({
          skills: selectedSkillIds.map((skill_id) => ({ skill_id, proficiency: 'skilled' })),
        }),
      });
      setMsg(tx('Skills saved.'));
      await onProfileUpdated();
    } catch (e) {
      setErr(e instanceof Error ? e.message : tx('Unable to save skills.'));
    } finally {
      setSavingSkills(false);
    }
  }

  async function addExperience(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      await apiFetch('/api/v1/me/experiences', {
        method: 'POST',
        body: JSON.stringify({
          company_name: companyName.trim(),
          job_title: jobTitle.trim(),
          employment_type: empType,
          district: expDistrict,
          start_date: startDate || null,
          end_date: isCurrent ? null : endDate || null,
          is_current: isCurrent,
          summary: summary.trim() || null,
        }),
      });
      setCompanyName('');
      setJobTitle('');
      setStartDate('');
      setEndDate('');
      setIsCurrent(false);
      setSummary('');
      setMsg(tx('Work experience added.'));
      await onProfileUpdated();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : tx('Unable to add experience.'));
    }
  }

  async function deleteExperience(id: number) {
    await apiFetch(`/api/v1/me/experiences/${id}`, { method: 'DELETE' });
    await onProfileUpdated();
  }

  async function addQualification(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      const created = await apiFetch<{ qualification: { id: number } }>('/api/v1/me/qualifications', {
        method: 'POST',
        body: JSON.stringify({
          qualification_type: qualType,
          title: qualTitle.trim(),
          issuer: issuer.trim(),
          nvq_level: qualType === 'nvq' ? nvqLevel || null : null,
          certificate_ref_masked: certRef.trim() || null,
          issued_at: issuedAt || null,
        }),
      });
      const file = certFile;
      setQualTitle('');
      setCertRef('');
      setIssuedAt('');
      setCertFile(null);
      if (file) {
        await uploadCertificate(created.qualification.id, file);
        return;
      }
      setMsg(tx('Qualification added. Upload a photo or PDF of the certificate to have it verified.'));
      await onProfileUpdated();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : tx('Unable to add qualification.'));
    }
  }

  async function uploadCertificate(id: number, file?: File | null) {
    if (!file) return;
    setMsg('');
    setErr('');
    setUploadingCert(id);
    try {
      const prepared = await compressImageForUpload(file, 2200);
      if (prepared.size > 4 * 1024 * 1024) {
        throw new Error(tx('This file is too large. Please use a photo or a PDF smaller than 4 MB.'));
      }
      const fd = new FormData();
      fd.append('certificate_file', prepared);
      await apiFetch(`/api/v1/me/qualifications/${id}/certificate`, { method: 'POST', body: fd });
      setMsg(tx('Certificate uploaded. Our team will check it.'));
    } catch (e) {
      setErr(e instanceof Error ? e.message : tx('The file could not be uploaded. Please try again.'));
    } finally {
      setUploadingCert(null);
      // The qualification itself is saved even when its file is rejected, so always refresh.
      await onProfileUpdated();
    }
  }

  async function deleteQualification(id: number) {
    await apiFetch(`/api/v1/me/qualifications/${id}`, { method: 'DELETE' });
    await onProfileUpdated();
  }

  async function addEducation(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      await apiFetch('/api/v1/me/educations', {
        method: 'POST',
        body: JSON.stringify({
          institution: eduInst.trim(),
          program_title: eduProgram.trim(),
          start_year: eduStart ? Number(eduStart) : null,
          end_year: eduEnd ? Number(eduEnd) : null,
        }),
      });
      setEduInst('');
      setEduProgram('');
      setEduStart('');
      setEduEnd('');
      setMsg(tx('Vocational education added.'));
      await onProfileUpdated();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : tx('Unable to add education.'));
    }
  }

  async function deleteEducation(id: number) {
    await apiFetch(`/api/v1/me/educations/${id}`, { method: 'DELETE' });
    await onProfileUpdated();
  }

  const prioritizedSkills = [
    ...taxonomies.skills.filter((s) => s.trade_category_id === profile.primary_category_id),
    ...taxonomies.skills.filter((s) => s.trade_category_id !== profile.primary_category_id),
  ];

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

      {mode === 'skills_experience' ? (
        <>
          {/* Skills Picker */}
          <div className="rounded-2xl border border-blu-border bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-blu-ink">
                  {tx('Trade Skills ({0} selected)', [selectedSkillIds.length])}
                </h2>
                <p className="text-xs text-blu-inkMuted">
                  {tx('Select at least 3 skills matching your primary trade to improve directory discovery.')}
                </p>
              </div>
              <button
                type="button"
                disabled={savingSkills}
                onClick={saveSkills}
                className="rounded-full bg-blu-electric px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electricHover disabled:opacity-60"
              >
                {savingSkills ? tx('Saving...') : tx('Save Skills')}
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {prioritizedSkills.map((skill) => {
                const active = selectedSkillIds.includes(skill.id);
                return (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => toggleSkill(skill.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-blu-electric bg-blu-electric text-white'
                        : 'border-blu-border bg-blu-warm text-blu-ink hover:border-blu-ink'
                    }`}
                  >
                    {active && <Check className="h-3 w-3" />}
                    {skill.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Work Experience */}
          <div className="rounded-2xl border border-blu-border bg-white p-6 space-y-5">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-blu-electric" />
              <h2 className="font-display text-base font-bold text-blu-ink">{tx('Work Experience')}</h2>
            </div>

            <form onSubmit={addExperience} className="grid gap-3 rounded-xl bg-blu-warm p-4 sm:grid-cols-2">
              <input
                type="text"
                required
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder={tx('Role / Job Title (e.g. Senior Electrician)')}
                className="blu-input text-xs"
              />
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder={tx('Employer / Contractor (or Independent)')}
                className="blu-input text-xs"
              />
              <select
                value={empType}
                onChange={(e) => setEmpType(e.target.value)}
                className="blu-input text-xs"
              >
                <option value="full_time">{tx('Full-Time')}</option>
                <option value="contract">{tx('Contract / Project')}</option>
                <option value="self_employed">{tx('Independent / Self-Employed')}</option>
                <option value="apprenticeship">{tx('Apprenticeship')}</option>
                <option value="part_time">{tx('Part-Time')}</option>
              </select>
              <select
                value={expDistrict}
                onChange={(e) => setExpDistrict(e.target.value)}
                className="blu-input text-xs"
              >
                {taxonomies.districts.map((d) => (
                  <option key={d} value={d}>
                    {tx(d)}
                  </option>
                ))}
              </select>
              <label className="block">
                <span className="text-[11px] font-semibold text-blu-inkSecondary">{tx('Start Date')}</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="blu-input mt-1 text-xs"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold text-blu-inkSecondary">{tx('End Date')}</span>
                <input
                  type="date"
                  disabled={isCurrent}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="blu-input mt-1 text-xs disabled:opacity-50"
                />
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-blu-ink sm:col-span-2">
                <input
                  type="checkbox"
                  checked={isCurrent}
                  onChange={(e) => setIsCurrent(e.target.checked)}
                  className="h-4 w-4 rounded accent-blu-electric"
                />
                {tx('I currently work here')}
              </label>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder={tx('Key duties, equipment handled, or commercial sites...')}
                className="blu-input text-xs sm:col-span-2"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-blu-charcoal px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electric sm:w-fit"
              >
                <Plus className="h-3.5 w-3.5" />
                {tx('Add Experience')}
              </button>
            </form>

            <div className="divide-y divide-blu-iceSubtle">
              {profile.experiences.map((exp) => (
                <div key={exp.id} className="flex items-start justify-between gap-3 py-3">
                  <div>
                    <p className="font-display text-sm font-bold text-blu-ink">{exp.job_title}</p>
                    <p className="text-xs text-blu-inkSecondary">
                      {exp.company_name} · {tx(exp.district)}
                    </p>
                    {exp.summary && <p className="mt-1 text-xs text-blu-inkSecondary">{exp.summary}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteExperience(exp.id)}
                    className="rounded-lg p-1.5 text-blu-inkMuted hover:bg-rose-50 hover:text-rose-600"
                    aria-label={tx('Delete experience')}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Qualifications & NVQ */}
          <div className="rounded-2xl border border-blu-border bg-white p-6 space-y-5">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-blu-electric" />
              <h2 className="font-display text-base font-bold text-blu-ink">
                {tx('NVQ Qualifications, Trade Licenses & Certifications')}
              </h2>
            </div>

            <form onSubmit={addQualification} className="grid gap-3 rounded-xl bg-blu-warm p-4 sm:grid-cols-2">
              <select
                value={qualType}
                onChange={(e) => setQualType(e.target.value as typeof qualType)}
                className="blu-input text-xs"
              >
                <option value="nvq">{tx('NVQ Qualification (TVEC)')}</option>
                <option value="trade_license">{tx('Trade / CEB License')}</option>
                <option value="vocational">{tx('Vocational Certificate')}</option>
                <option value="diploma">{tx('Technical Diploma')}</option>
                <option value="safety">{tx('Safety / OSHA / First Aid')}</option>
                <option value="certification">{tx('Manufacturer Certification')}</option>
              </select>
              {qualType === 'nvq' && (
                <select
                  value={nvqLevel}
                  onChange={(e) => setNvqLevel(e.target.value)}
                  className="blu-input text-xs"
                >
                  {taxonomies.nvq_levels.map((n) => (
                    <option key={n.code} value={n.code}>
                      {tx(n.label)}
                    </option>
                  ))}
                </select>
              )}
              <input
                type="text"
                required
                value={qualTitle}
                onChange={(e) => setQualTitle(e.target.value)}
                placeholder={tx('Qualification Title (e.g. Electrician NVQ Level 4)')}
                className="blu-input text-xs sm:col-span-2"
              />
              <input
                type="text"
                required
                value={issuer}
                onChange={(e) => setIssuer(e.target.value)}
                placeholder={tx('Issuing Body (TVEC, NAITA, VTA, CGTTI, SLGTI)')}
                className="blu-input text-xs"
              />
              <input
                type="text"
                value={certRef}
                onChange={(e) => setCertRef(e.target.value)}
                placeholder={tx('Masked Certificate Ref (optional)')}
                className="blu-input text-xs"
              />
              <label className="block">
                <span className="text-[11px] font-semibold text-blu-inkSecondary">{tx('Issue Date')}</span>
                <input
                  type="date"
                  value={issuedAt}
                  onChange={(e) => setIssuedAt(e.target.value)}
                  className="blu-input mt-1 text-xs"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-[11px] font-semibold text-blu-inkSecondary">{tx('Certificate photo or PDF (optional, kept private)')}</span>
                <input
                  key={certFile ? 'chosen' : 'empty'}
                  type="file"
                  accept="image/jpeg,image/png,.pdf"
                  onChange={(e) => setCertFile(e.target.files?.[0] ?? null)}
                  className={certFile ? 'hidden' : 'blu-input mt-1 text-xs'}
                />
                {certFile && (
                  <span className="mt-1 flex items-center justify-between gap-2 rounded-xl border border-blu-border bg-white px-3 py-2 text-xs">
                    <span className="truncate">{certFile.name}</span>
                    <button type="button" onClick={() => setCertFile(null)} className="font-semibold text-blu-electric">
                      {tx('Remove')}
                    </button>
                  </span>
                )}
              </label>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-full bg-blu-charcoal px-5 py-2.5 text-xs font-semibold text-white hover:bg-blu-electric"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {tx('Add Qualification')}
                </button>
              </div>
            </form>

            <div className="space-y-2.5">
              {profile.qualifications.map((q) => (
                <div
                  key={q.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blu-border p-3.5"
                >
                  <div>
                    <p className="font-display text-sm font-bold text-blu-ink">
                      {q.title}
                      {q.nvq_level ? tx(' (NVQ {0})', [q.nvq_level]) : ''}
                    </p>
                    <p className="text-xs text-blu-inkSecondary">{q.issuer}</p>
                    {q.verification_status === 'rejected' && q.review_note && (
                      <p className="mt-0.5 text-xs text-rose-700">{q.review_note}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        q.verification_status === 'verified'
                          ? 'bg-emerald-50 text-emerald-700'
                          : q.verification_status === 'pending'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-blu-iceSubtle text-blu-inkMuted'
                      }`}
                    >
                      {q.verification_status === 'verified'
                        ? tx('Qualification Verified')
                        : q.verification_status === 'pending'
                        ? tx('Pending Review')
                        : q.verification_status === 'rejected'
                        ? tx('Not approved')
                        : q.verification_status === 'expired'
                        ? tx('Expired')
                        : tx('Self-Declared')}
                    </span>
                    {q.verification_status !== 'verified' && (
                      <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-blu-borderStrong px-3 py-1 text-[11px] font-semibold text-blu-ink focus-within:ring-2 focus-within:ring-blu-electric hover:border-blu-ink">
                        <Upload className="h-3 w-3" />
                        {uploadingCert === q.id ? tx('Uploading...') : tx('Upload certificate')}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,.pdf"
                          disabled={uploadingCert !== null}
                          className="sr-only"
                          onChange={(e) => {
                            uploadCertificate(q.id, e.target.files?.[0]);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteQualification(q.id)}
                      aria-label={tx('Delete qualification')}
                      className="rounded-lg p-1.5 text-blu-inkMuted hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Vocational Education */}
          <div className="rounded-2xl border border-blu-border bg-white p-6 space-y-5">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-blu-electric" />
              <h2 className="font-display text-base font-bold text-blu-ink">
                {tx('Vocational Training & Education')}
              </h2>
            </div>

            <form onSubmit={addEducation} className="grid gap-3 rounded-xl bg-blu-warm p-4 sm:grid-cols-2">
              <input
                type="text"
                required
                value={eduInst}
                onChange={(e) => setEduInst(e.target.value)}
                placeholder={tx('Institute (e.g. CGTTI German Tech, VTA, NAITA)')}
                className="blu-input text-xs"
              />
              <input
                type="text"
                required
                value={eduProgram}
                onChange={(e) => setEduProgram(e.target.value)}
                placeholder={tx('Course / Diploma Name')}
                className="blu-input text-xs"
              />
              <input
                type="number"
                value={eduStart}
                onChange={(e) => setEduStart(e.target.value)}
                placeholder={tx('Start Year (e.g. 2019)')}
                className="blu-input text-xs"
              />
              <input
                type="number"
                value={eduEnd}
                onChange={(e) => setEduEnd(e.target.value)}
                placeholder={tx('End Year (e.g. 2021)')}
                className="blu-input text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-blu-charcoal px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electric sm:w-fit"
              >
                <Plus className="h-3.5 w-3.5" />
                {tx('Add Education')}
              </button>
            </form>

            <div className="divide-y divide-blu-iceSubtle">
              {profile.educations.map((edu) => (
                <div key={edu.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-display text-sm font-bold text-blu-ink">
                      {edu.program_title}
                    </p>
                    <p className="text-xs text-blu-inkSecondary">
                      {edu.institution}
                      {edu.start_year ? ` · ${edu.start_year}-${edu.end_year || tx('Present')}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteEducation(edu.id)}
                    aria-label={tx('Delete education')}
                    className="rounded-lg p-1.5 text-blu-inkMuted hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
