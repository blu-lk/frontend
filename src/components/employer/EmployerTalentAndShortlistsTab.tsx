'use client';

import { useCallback, useEffect, useState } from 'react';
import { useT } from '@/lib/i18n';
import Link from 'next/link';
import { BadgeCheck, BookmarkPlus, ExternalLink, Mail, Plus, Search, Trash2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import type { ProfessionalSummary, TaxonomiesBootstrap } from '@/types/pro';

interface ShortlistRow {
  id: number;
  name: string;
  description?: string | null;
  items: {
    id: number;
    profile_id: number;
    private_note?: string | null;
    profile: ProfessionalSummary;
  }[];
}

export function EmployerTalentAndShortlistsTab({
  mode,
  companyId,
  canRecruit = true,
  taxonomies,
}: {
  mode: 'talent' | 'shortlists';
  companyId: number;
  canRecruit?: boolean;
  taxonomies: TaxonomiesBootstrap;
}) {
  const tx = useT();
  const [q, setQ] = useState('');
  const [trade, setTrade] = useState('');
  const [district, setDistrict] = useState('');
  const [nvq, setNvq] = useState('');
  const [openOnly, setOpenOnly] = useState(true);
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const [talent, setTalent] = useState<ProfessionalSummary[]>([]);
  const [shortlists, setShortlists] = useState<ShortlistRow[]>([]);
  const [selectedShortlistId, setSelectedShortlistId] = useState<number | ''>('');
  const [newListName, setNewListName] = useState('');
  const [outreachTarget, setOutreachTarget] = useState<ProfessionalSummary | null>(null);
  const [outreachMsg, setOutreachMsg] = useState('');

  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const loadShortlists = useCallback(async () => {
    try {
      const res = await apiFetch<{ shortlists: ShortlistRow[] }>(
        `/api/v1/companies/${companyId}/shortlists`
      );
      const lists = res.shortlists || [];
      setShortlists(lists);
      setSelectedShortlistId((prev) =>
        prev && lists.some((l) => l.id === prev) ? prev : lists[0]?.id ?? ''
      );
    } catch {
      setShortlists([]);
    }
  }, [companyId]);

  const searchTalent = useCallback(async (queryValue: string) => {
    const qs = new URLSearchParams();
    if (queryValue.trim()) qs.set('q', queryValue.trim());
    if (trade) qs.set('trade', trade);
    if (district) qs.set('district', district);
    if (nvq) qs.set('nvq_level', nvq);
    if (openOnly) qs.set('open_to_work', '1');
    if (verifiedOnly) qs.set('verified_only', '1');

    try {
      const res = await apiFetch<{ data: ProfessionalSummary[] }>(
        `/api/v1/companies/${companyId}/talent?${qs.toString()}`
      );
      setTalent(res.data || []);
    } catch {
      setTalent([]);
    }
  }, [companyId, trade, district, nvq, openOnly, verifiedOnly]);

  useEffect(() => {
    loadShortlists();
  }, [loadShortlists]);

  useEffect(() => {
    if (mode !== 'talent') return;
    const timer = setTimeout(() => {
      void searchTalent(q);
    }, q.trim() ? 300 : 0);
    return () => clearTimeout(timer);
  }, [mode, q, searchTalent]);

  async function createShortlist(e: React.FormEvent) {
    e.preventDefault();
    if (!newListName.trim()) return;
    setErr('');
    try {
      const res = await apiFetch<{ shortlist: ShortlistRow }>(
        `/api/v1/companies/${companyId}/shortlists`,
        { method: 'POST', body: JSON.stringify({ name: newListName.trim() }) }
      );
      setNewListName('');
      setSelectedShortlistId(res.shortlist.id);
      setMsg(tx('Candidate shortlist created.'));
      await loadShortlists();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : tx('Unable to create shortlist.'));
    }
  }

  async function addToShortlist(profileId: number) {
    setErr('');
    setMsg('');
    let targetListId = selectedShortlistId;
    if (!targetListId) {
      const created = await apiFetch<{ shortlist: ShortlistRow }>(
        `/api/v1/companies/${companyId}/shortlists`,
        { method: 'POST', body: JSON.stringify({ name: 'Shortlisted Candidates' }) }
      );
      targetListId = created.shortlist.id;
      setSelectedShortlistId(targetListId);
    }
    try {
      await apiFetch(`/api/v1/companies/${companyId}/shortlists/${targetListId}/items`, {
        method: 'POST',
        body: JSON.stringify({ profile_id: profileId }),
      });
      setMsg(tx('Candidate added to shortlist.'));
      await loadShortlists();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : tx('Unable to shortlist candidate.'));
    }
  }

  async function removeFromShortlist(shortlistId: number, profileId: number) {
    await apiFetch(`/api/v1/companies/${companyId}/shortlists/${shortlistId}/items/${profileId}`, {
      method: 'DELETE',
    });
    await loadShortlists();
  }

  async function sendOutreach(e: React.FormEvent) {
    e.preventDefault();
    if (!outreachTarget) return;
    setErr('');
    try {
      await apiFetch(`/api/v1/companies/${companyId}/contact-requests`, {
        method: 'POST',
        body: JSON.stringify({
          profile_id: outreachTarget.id,
          message: outreachMsg.trim(),
        }),
      });
      setOutreachTarget(null);
      setOutreachMsg('');
      setMsg(tx('Privacy-respecting contact request sent to professional.'));
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : tx('Unable to send contact request.'));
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

      {mode === 'talent' ? (
        <>
          <div className="rounded-2xl border border-blu-border bg-white p-5 space-y-3">
            <div className="grid gap-3 md:grid-cols-12">
              <div className="relative md:col-span-4">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-blu-inkMuted" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={tx('Search skill, name, trade...')}
                  className="blu-input pl-9 text-xs"
                />
              </div>
              <select aria-label={tx('Trade')} value={trade} onChange={(e) => setTrade(e.target.value)} className="blu-input text-xs md:col-span-3">
                <option value="">{tx('All Trades')}</option>
                {taxonomies.categories.map((c) => (
                  <option key={c.id} value={c.slug}>{c.name}</option>
                ))}
              </select>
              <select aria-label={tx('District')} value={district} onChange={(e) => setDistrict(e.target.value)} className="blu-input text-xs md:col-span-2">
                <option value="">{tx('All Districts')}</option>
                {taxonomies.districts.map((d) => (
                  <option key={d} value={d}>{tx(d)}</option>
                ))}
              </select>
              <select aria-label={tx('NVQ level')} value={nvq} onChange={(e) => setNvq(e.target.value)} className="blu-input text-xs md:col-span-1">
                <option value="">{tx('NVQ')}</option>
                {taxonomies.nvq_levels.map((n) => (
                  <option key={n.code} value={n.code}>{n.code}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => void searchTalent(q)}
                className="rounded-xl bg-blu-charcoal px-3 py-2 text-xs font-semibold text-white hover:bg-blu-electric md:col-span-2"
              >
                {tx('Search Talent')}
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="flex cursor-pointer items-center gap-1.5 font-semibold text-blu-ink">
                <input type="checkbox" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} className="h-3.5 w-3.5 accent-blu-electric" />
                {tx('Open to work')}
              </label>
              <label className="flex cursor-pointer items-center gap-1.5 font-semibold text-blu-ink">
                <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} className="h-3.5 w-3.5 accent-blu-electric" />
                {tx('Identity Verified only')}
              </label>
              {shortlists.length > 0 && (
                <div className="ml-auto flex items-center gap-2">
                  <span className="text-blu-inkMuted">{tx('Save to:')}</span>
                  <select
                    value={selectedShortlistId}
                    onChange={(e) => setSelectedShortlistId(Number(e.target.value))}
                    className="rounded-lg border border-blu-border px-2.5 py-1 text-xs"
                  >
                    {shortlists.map((sl) => (
                      <option key={sl.id} value={sl.id}>{sl.name}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {talent.map((pro) => (
              <div key={pro.id} className="rounded-2xl border border-blu-border bg-white p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-display text-sm font-bold text-blu-ink">{pro.name}</h3>
                      {pro.verification.identity_verified && (
                        <BadgeCheck className="h-4 w-4 text-blu-electric" aria-label={tx('Identity Verified')} />
                      )}
                    </div>
                    <p className="text-xs text-blu-inkSecondary">{pro.headline}</p>
                    <p className="mt-1 text-[11px] text-blu-inkMuted">
                      {tx('{0} · {1} · {2} yrs{3}', [pro.primary_category?.name, pro.district || tx('Sri Lanka'), pro.years_experience, pro.highest_nvq_level ? tx(' · NVQ {0}', [pro.highest_nvq_level]) : ''])}
                    </p>
                  </div>
                  <Link href={`/in/${pro.slug}`} target="_blank" className="text-xs font-semibold text-blu-electric hover:underline inline-flex items-center gap-1">
                    {tx('Profile')}{' '}<ExternalLink className="h-3 w-3" />
                  </Link>
                </div>

                {canRecruit && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => addToShortlist(pro.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-blu-charcoal px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blu-electric"
                    >
                      <BookmarkPlus className="h-3.5 w-3.5" />{' '}{tx('Shortlist')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setOutreachTarget(pro)}
                      className="inline-flex items-center gap-1 rounded-full border border-blu-borderStrong px-3.5 py-1.5 text-xs font-semibold text-blu-ink hover:border-blu-electric"
                    >
                      <Mail className="h-3.5 w-3.5" />{' '}{tx('Contact Request')}
                    </button>
                  </div>
                )}
              </div>
            ))}
            {talent.length === 0 && (
              <div className="rounded-2xl border border-blu-border bg-white p-8 text-center text-xs text-blu-inkMuted md:col-span-2">
                {tx('No published professionals match the active filters.')}
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="space-y-5">
          <form onSubmit={createShortlist} className="flex gap-2 rounded-2xl border border-blu-border bg-white p-4">
            <input
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              placeholder={tx('New shortlist name (e.g. Colombo Solar Technicians Q1)')}
              className="blu-input flex-1 text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-blu-electric px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />{' '}{tx('Create Shortlist')}
            </button>
          </form>

          {shortlists.map((sl) => (
            <div key={sl.id} className="rounded-2xl border border-blu-border bg-white p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-blu-ink">
                {sl.name} ({sl.items.length})
              </h3>
              {sl.items.length === 0 ? (
                <p className="text-xs text-blu-inkMuted">{tx('No candidates saved in this shortlist yet.')}</p>
              ) : (
                <div className="divide-y divide-blu-iceSubtle">
                  {sl.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                      <div>
                        <Link href={`/in/${item.profile.slug}`} target="_blank" className="font-display text-sm font-bold text-blu-ink hover:text-blu-electric">
                          {item.profile.name}
                        </Link>
                        <p className="text-xs text-blu-inkSecondary">
                          {item.profile.headline} · {tx(item.profile.district)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromShortlist(sl.id, item.profile_id)}
                        className="rounded-lg p-1.5 text-blu-inkMuted hover:bg-rose-50 hover:text-rose-600"
                        aria-label={tx('Remove from shortlist')}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Privacy-Respecting Contact Request Modal */}
      {outreachTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={sendOutreach} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <h3 className="font-display text-base font-bold text-blu-ink">
              {tx('Send Contact Request to {0}', [outreachTarget.name])}
            </h3>
            <p className="text-xs text-blu-inkSecondary">
              {tx('Blu protects candidate privacy. Describe the opportunity so the professional can choose whether to accept and respond.')}
            </p>
            <textarea
              required
              minLength={10}
              rows={4}
              value={outreachMsg}
              onChange={(e) => setOutreachMsg(e.target.value)}
              placeholder={tx('Role details, district, expected timeline...')}
              className="blu-input text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOutreachTarget(null)}
                className="rounded-full border border-blu-borderStrong px-4 py-2 text-xs font-semibold"
              >
                {tx('Cancel')}
              </button>
              <button
                type="submit"
                className="rounded-full bg-blu-electric px-5 py-2 text-xs font-semibold text-white"
              >
                {tx('Send Request')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
