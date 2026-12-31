'use client';

import { useState } from 'react';
import { useT } from '@/lib/i18n';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  ImagePlus,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { apiFetch, resolveMediaUrl } from '@/lib/api';
import { compressImageForUpload } from '@/lib/cv-pdf';
import { BeforeAfterSlider } from '@/components/pro/BeforeAfterSlider';
import type {
  PortfolioProjectItem,
  ProfessionalProfileDetail,
  TaxonomiesBootstrap,
} from '@/types/pro';

export function ProDashboardPortfolioTab({
  profile,
  taxonomies,
  prefill,
  onProfileUpdated,
}: {
  profile: ProfessionalProfileDetail;
  taxonomies: TaxonomiesBootstrap;
  /** Starts a new project from a finished Blu Match job. */
  prefill?: { title: string; district: string } | null;
  onProfileUpdated: () => Promise<void>;
}) {
  const tx = useT();
  const [title, setTitle] = useState(prefill?.title || '');
  const [description, setDescription] = useState('');
  const [tradeId, setTradeId] = useState<number | ''>(profile.primary_category_id || '');
  const [district, setDistrict] = useState(
    prefill && taxonomies.districts.includes(prefill.district) ? prefill.district : profile.district || 'Colombo'
  );
  const [completedYear, setCompletedYear] = useState(new Date().getFullYear());
  const [toolsInput, setToolsInput] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setTradeId(profile.primary_category_id || '');
    setDistrict(profile.district || 'Colombo');
    setCompletedYear(new Date().getFullYear());
    setToolsInput('');
    setSkillsInput('');
    setConsentConfirmed(false);
    setIsPublished(true);
  };

  const startEdit = (p: PortfolioProjectItem) => {
    setEditingId(p.id);
    setTitle(p.title);
    setDescription(p.description || '');
    setTradeId(p.trade_category_id || profile.primary_category_id || '');
    setDistrict(p.district || profile.district || 'Colombo');
    setCompletedYear(p.completed_year || new Date().getFullYear());
    setToolsInput((p.tools_materials || []).join(', '));
    setSkillsInput((p.skills_used || []).join(', '));
    setConsentConfirmed(Boolean(p.consent_confirmed));
    setIsPublished(Boolean(p.is_published ?? true));
    setMsg('');
    setErr('');
  };

  async function handleSaveProject(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    setMsg('');
    if (isPublished && !consentConfirmed) {
      setErr(tx('Please confirm photo and property privacy consent before publishing.'));
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim() || null,
        trade_category_id: tradeId ? Number(tradeId) : null,
        district,
        completed_year: Number(completedYear) || new Date().getFullYear(),
        tools_materials: toolsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        skills_used: skillsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        consent_confirmed: consentConfirmed,
        is_published: isPublished,
      };

      if (editingId) {
        await apiFetch(`/api/v1/me/projects/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        setMsg(tx('Portfolio project updated.'));
      } else {
        await apiFetch('/api/v1/me/projects', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setMsg(tx('Portfolio project created. You can now attach gallery or before/after photos below.'));
      }
      resetForm();
      await onProfileUpdated();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : tx('Unable to save project.'));
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteProject(projectId: number) {
    setErr('');
    setMsg('');
    try {
      await apiFetch(`/api/v1/me/projects/${projectId}`, { method: 'DELETE' });
      setMsg(tx('Project and its photos deleted.'));
      await onProfileUpdated();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : tx('Unable to delete project.'));
    }
  }

  async function handleReorder(index: number, direction: -1 | 1) {
    const list = [...profile.projects];
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    try {
      await apiFetch('/api/v1/me/projects/reorder', {
        method: 'POST',
        body: JSON.stringify({ ordered_ids: list.map((p) => p.id) }),
      });
      await onProfileUpdated();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : tx('Unable to reorder projects.'));
    }
  }

  async function handlePhotoUpload(
    projectId: number,
    role: 'gallery' | 'cover' | 'before' | 'after',
    file?: File | null
  ) {
    if (!file) return;
    setErr('');
    setMsg('');
    const key = `${projectId}-${role}`;
    setUploadingKey(key);
    try {
      const compressed = await compressImageForUpload(file, 1600);
      const fd = new FormData();
      fd.append('image', compressed);
      fd.append('role', role);
      await apiFetch(`/api/v1/me/projects/${projectId}/media`, {
        method: 'POST',
        body: fd,
      });
      setMsg(tx('Photo sanitized (EXIF stripped) and uploaded.'));
      await onProfileUpdated();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : tx('Photo upload failed.'));
    } finally {
      setUploadingKey(null);
    }
  }

  async function handleDeleteMedia(projectId: number, mediaId: number) {
    try {
      await apiFetch(`/api/v1/me/projects/${projectId}/media/${mediaId}`, { method: 'DELETE' });
      await onProfileUpdated();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : tx('Unable to remove photo.'));
    }
  }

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

      {/* Create / Edit Project Form */}
      <form
        onSubmit={handleSaveProject}
        className="rounded-2xl border border-blu-border bg-white p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-blu-ink">
              {editingId ? tx('Edit Portfolio Project') : tx('Add Completed Work Project')}
            </h2>
            <p className="text-xs text-blu-inkMuted">
              {tx('Use district-level location only (never private street addresses). All uploaded photos are stripped of GPS metadata automatically.')}
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-blu-inkSecondary hover:text-blu-ink"
            >
              {tx('Cancel Edit')}
            </button>
          )}
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="text-xs font-semibold text-blu-ink">{tx('Project Title *')}</span>
            <input
              type="text"
              required
              minLength={3}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={tx('e.g. 10kW Hybrid Solar & 3-Phase DB Upgrade')}
              className="blu-input mt-1"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-blu-ink">{tx('Trade Category')}</span>
            <select
              value={tradeId}
              onChange={(e) => setTradeId(e.target.value ? Number(e.target.value) : '')}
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

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-blu-ink">{tx('District (No Street)')}</span>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="blu-input mt-1 text-xs"
              >
                {taxonomies.districts.map((d) => (
                  <option key={d} value={d}>
                    {tx(d)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-blu-ink">{tx('Year')}</span>
              <input
                type="number"
                min={1990}
                max={2035}
                value={completedYear}
                onChange={(e) => setCompletedYear(Number(e.target.value))}
                className="blu-input mt-1 text-xs"
              />
            </label>
          </div>
        </div>

        <label className="block">
          <span className="text-xs font-semibold text-blu-ink">{tx('Work Performed & Outcome')}</span>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={tx('Describe technical scope, safety testing, and final handover...')}
            className="blu-input mt-1 text-xs"
          />
        </label>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-semibold text-blu-ink">
              {tx('Materials & Tools (comma separated)')}
            </span>
            <input
              type="text"
              value={toolsInput}
              onChange={(e) => setToolsInput(e.target.value)}
              placeholder={tx('Schneider MCB, Huawei Inverter, Fluke Meter')}
              className="blu-input mt-1 text-xs"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-blu-ink">
              {tx('Skills Demonstrated (comma separated)')}
            </span>
            <input
              type="text"
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              placeholder={tx('3-Phase Wiring, Earthing, Commissioning')}
              className="blu-input mt-1 text-xs"
            />
          </label>
        </div>

        <div className="space-y-2.5 rounded-xl border border-blu-border bg-blu-warm p-4 text-xs">
          <label className="flex cursor-pointer items-center gap-2 font-semibold text-blu-ink">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 rounded accent-blu-electric"
            />
            {tx('Publish this project on my public profile')}
          </label>
          <label className="flex cursor-pointer items-start gap-2 text-blu-inkSecondary">
            <input
              type="checkbox"
              checked={consentConfirmed}
              onChange={(e) => setConsentConfirmed(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded accent-blu-electric"
            />
            <span>
              <strong>{tx('Property & Privacy Consent:')}</strong>{' '}{tx('I confirm I have permission to share these work photos and they do not reveal private client street addresses, vehicle number plates, or identifiable residents without consent.')}
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-full bg-blu-electric px-5 py-2.5 text-xs font-semibold text-white hover:bg-blu-electricHover disabled:opacity-60"
        >
          <Plus className="h-3.5 w-3.5" />
          {saving ? tx('Saving...') : editingId ? tx('Update Project') : tx('Create Project')}
        </button>
      </form>

      {/* Existing Projects List */}
      <div className="space-y-4">
        {profile.projects.length === 0 ? (
          <div className="rounded-2xl border border-blu-border bg-white p-10 text-center text-sm text-blu-inkSecondary">
            {tx('No portfolio projects yet. Add your first completed project above to build proof of work.')}
          </div>
        ) : (
          profile.projects.map((proj, idx) => (
            <div
              key={proj.id}
              className="rounded-2xl border border-blu-border bg-white p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-bold text-blu-ink">{proj.title}</h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        proj.is_published
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-blu-iceSubtle text-blu-inkMuted'
                      }`}
                    >
                      {proj.is_published ? tx('Published') : tx('Draft')}
                    </span>
                    {proj.has_before_after && (
                      <span className="rounded-full bg-blu-electric/10 px-2 py-0.5 text-[10px] font-bold text-blu-electric">
                        {tx('Before & After')}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-blu-inkSecondary">
                    {[proj.trade_category?.name, tx(proj.district), proj.completed_year]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleReorder(idx, -1)}
                    className="rounded-lg border border-blu-border p-1.5 text-blu-inkSecondary hover:text-blu-ink disabled:opacity-30"
                    title={tx('Move up')}
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === profile.projects.length - 1}
                    onClick={() => handleReorder(idx, 1)}
                    className="rounded-lg border border-blu-border p-1.5 text-blu-inkSecondary hover:text-blu-ink disabled:opacity-30"
                    title={tx('Move down')}
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(proj)}
                    className="rounded-lg border border-blu-border px-2.5 py-1 text-xs font-semibold text-blu-ink hover:border-blu-ink"
                  >
                    {tx('Edit')}
                  </button>
                  {proj.is_published && profile.published && (
                    <Link
                      href={`/projects/${proj.slug}`}
                      target="_blank"
                      className="rounded-lg border border-blu-border p-1.5 text-blu-electric"
                      title={tx('Open public project link')}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteProject(proj.id)}
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                    title={tx('Delete project')}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Before & After Preview */}
              {proj.has_before_after && proj.before_media?.url && proj.after_media?.url && (
                <BeforeAfterSlider
                  beforeUrl={resolveMediaUrl(proj.before_media.url) || ''}
                  afterUrl={resolveMediaUrl(proj.after_media.url) || ''}
                  title={proj.title}
                />
              )}

              {/* Media Grid */}
              {proj.media.length > 0 && (
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {proj.media.map((m) => (
                    <div
                      key={m.id}
                      className="group relative overflow-hidden rounded-xl border border-blu-border bg-blu-warm"
                    >
                      {m.url && (
                        <img
                          src={resolveMediaUrl(m.url) || ''}
                          alt={m.caption || proj.title}
                          className="aspect-[4/3] w-full object-cover"
                        />
                      )}
                      <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
                        {tx(m.role)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteMedia(proj.id, m.id)}
                        className="absolute right-2 top-2 rounded-full bg-white/90 p-1 text-rose-600 shadow hover:bg-rose-600 hover:text-white"
                        aria-label={tx('Delete photo')}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Photo Upload Controls */}
              <div className="flex flex-wrap gap-2 border-t border-blu-iceSubtle pt-3">
                {(
                  [
                    ['gallery', 'Add Photo'],
                    ['before', 'Upload Before Photo'],
                    ['after', 'Upload After Photo'],
                  ] as const
                ).map(([role, label]) => {
                  const busy = uploadingKey === `${proj.id}-${role}`;
                  return (
                    <label
                      key={role}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-blu-borderStrong bg-blu-warm px-3.5 py-1.5 text-xs font-semibold text-blu-ink transition hover:border-blu-electric hover:text-blu-electric"
                    >
                      {role === 'gallery' ? (
                        <ImagePlus className="h-3.5 w-3.5" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      <span>{busy ? tx('Uploading...') : tx(label)}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={busy}
                        onChange={(e) => {
                          handlePhotoUpload(proj.id, role, e.target.files?.[0]);
                          e.target.value = '';
                        }}
                        className="hidden"
                      />
                    </label>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
