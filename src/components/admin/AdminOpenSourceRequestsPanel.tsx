'use client';

import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  ExternalLink,
  Mail,
  MessageCircle,
  Phone,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';

export interface AdminOpenSourceRequestRow {
  id: number;
  user_id?: number | null;
  requester_name: string;
  requester_email?: string | null;
  requester_phone?: string | null;
  trade_category?: string | null;
  tool_title: string;
  problem_description: string;
  use_case?: string | null;
  status: 'new' | 'reviewing' | 'planned' | 'building' | 'shipped' | 'declined' | string;
  priority: 'low' | 'normal' | 'high' | string;
  admin_notes?: string | null;
  github_url?: string | null;
  tool_url?: string | null;
  reviewed_at?: string | null;
  reviewer?: { id: number; name: string; email: string } | null;
  created_at?: string | null;
}

const STATUS_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'new', label: 'New' },
  { id: 'reviewing', label: 'Reviewing' },
  { id: 'planned', label: 'Planned (Public)' },
  { id: 'building', label: 'Building (Public)' },
  { id: 'shipped', label: 'Shipped (Public)' },
  { id: 'declined', label: 'Declined' },
] as const;

const STATUS_BADGE: Record<string, string> = {
  new: 'border-blu-electric/30 bg-blu-ice text-blu-electric',
  reviewing: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  planned: 'border-sky-200 bg-sky-50 text-sky-800',
  building: 'border-amber-200 bg-amber-50 text-amber-800',
  shipped: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  declined: 'border-rose-200 bg-rose-50 text-rose-700',
};

const PRIORITY_BADGE: Record<string, string> = {
  high: 'bg-rose-100 text-rose-800',
  normal: 'bg-blu-warm text-blu-inkSecondary',
  low: 'bg-slate-100 text-slate-600',
};

interface DraftState {
  status: string;
  priority: string;
  admin_notes: string;
  github_url: string;
  tool_url: string;
}

export function AdminOpenSourceRequestsPanel({
  rows,
  onChanged,
  onFlash,
  onError,
}: {
  rows: AdminOpenSourceRequestRow[];
  onChanged: () => Promise<void>;
  onFlash: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [drafts, setDrafts] = useState<Record<number, DraftState>>({});
  const [savingId, setSavingId] = useState<number | null>(null);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: rows.length };
    for (const r of rows) {
      map[r.status] = (map[r.status] || 0) + 1;
    }
    return map;
  }, [rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.tool_title.toLowerCase().includes(q) ||
        r.problem_description.toLowerCase().includes(q) ||
        r.requester_name.toLowerCase().includes(q) ||
        (r.trade_category || '').toLowerCase().includes(q) ||
        (r.requester_email || '').toLowerCase().includes(q)
      );
    });
  }, [rows, statusFilter, query]);

  function getDraft(row: AdminOpenSourceRequestRow): DraftState {
    return (
      drafts[row.id] ?? {
        status: row.status,
        priority: row.priority || 'normal',
        admin_notes: row.admin_notes || '',
        github_url: row.github_url || '',
        tool_url: row.tool_url || '',
      }
    );
  }

  function updateDraft(row: AdminOpenSourceRequestRow, patch: Partial<DraftState>) {
    const current = getDraft(row);
    setDrafts((prev) => ({ ...prev, [row.id]: { ...current, ...patch } }));
  }

  async function saveRow(row: AdminOpenSourceRequestRow) {
    const draft = getDraft(row);
    setSavingId(row.id);
    onError('');
    try {
      await apiFetch(`/api/v1/admin/open-source-requests/${row.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: draft.status,
          priority: draft.priority,
          admin_notes: draft.admin_notes.trim() || null,
          github_url: draft.github_url.trim() || null,
          tool_url: draft.tool_url.trim() || null,
        }),
      });
      onFlash(`Saved open-source tool request #${row.id} (${draft.status}).`);
      await onChanged();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to update tool request.');
    } finally {
      setSavingId(null);
    }
  }

  async function deleteRow(row: AdminOpenSourceRequestRow) {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(`Delete open-source tool request #${row.id} ("${row.tool_title}")?`)
    ) {
      return;
    }
    setSavingId(row.id);
    onError('');
    try {
      await apiFetch(`/api/v1/admin/open-source-requests/${row.id}`, {
        method: 'DELETE',
      });
      onFlash(`Deleted open-source tool request #${row.id}.`);
      await onChanged();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to delete tool request.');
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-blu-border bg-white p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-blu-electric">
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              BLU Open Source Queue
            </p>
            <h2 className="mt-1 font-display text-xl font-extrabold text-blu-ink">
              Open Source Tool Requests ({rows.length})
            </h2>
            <p className="mt-0.5 text-xs text-blu-inkSecondary">
              Review tool ideas requested by the BLU Worker community. Setting a request to{' '}
              <strong>Planned</strong>, <strong>Building</strong>, or <strong>Shipped</strong>{' '}
              publishes its title and status on <code className="text-blu-electric">/open-source</code>{' '}
              (requester phone, email, and admin notes always stay private).
            </p>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-blu-inkMuted" />
            <input
              type="text"
              aria-label="Search open source tool requests"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, trade, requester…"
              className="blu-input !py-2 !pl-10 !text-xs"
            />
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {STATUS_OPTIONS.map((opt) => {
            const count = counts[opt.id] || 0;
            const active = statusFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-blu-charcoal text-white'
                    : 'border border-blu-border bg-blu-warm text-blu-inkSecondary hover:border-blu-ink hover:text-blu-ink'
                }`}
              >
                <span>{opt.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-white text-blu-inkMuted'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-blu-border bg-white p-12 text-center">
          <Code2 className="mx-auto h-9 w-9 text-blu-inkMuted" aria-hidden="true" />
          <p className="mt-3 font-display text-base font-bold text-blu-ink">
            No open-source tool requests match this filter
          </p>
          <p className="mt-1 text-xs text-blu-inkSecondary">
            When tradespeople submit ideas on <code className="text-blu-electric">/open-source</code>, they will appear here for review.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((row) => {
            const draft = getDraft(row);
            const busy = savingId === row.id;
            const rawDigits = (row.requester_phone || '').replace(/[^\d]/g, '');
            const waDigits = /^0\d{9}$/.test(rawDigits) ? `94${rawDigits.slice(1)}` : rawDigits;
            return (
              <article
                key={row.id}
                className="rounded-2xl border border-blu-border bg-white p-5 sm:p-6 space-y-4"
              >
                {/* Header */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-blu-inkMuted">#{row.id}</span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          STATUS_BADGE[row.status] || STATUS_BADGE.new
                        }`}
                      >
                        {row.status}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          PRIORITY_BADGE[row.priority] || PRIORITY_BADGE.normal
                        }`}
                      >
                        {row.priority || 'normal'} priority
                      </span>
                      {row.trade_category && (
                        <span className="rounded-full bg-blu-warm px-2.5 py-0.5 text-[11px] font-semibold text-blu-inkSecondary">
                          {row.trade_category}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 font-display text-lg font-extrabold text-blu-ink">
                      {row.tool_title}
                    </h3>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-blu-inkSecondary">
                      {row.problem_description}
                    </p>
                    {row.use_case && (
                      <div className="mt-3 rounded-xl border border-blu-border bg-blu-warm/60 p-3 text-xs text-blu-inkSecondary">
                        <strong className="text-blu-ink">Example inputs / workflow:</strong> {row.use_case}
                      </div>
                    )}
                  </div>

                  <div className="text-right text-xs text-blu-inkMuted shrink-0">
                    {row.created_at && <div>{new Date(row.created_at).toLocaleString('en-LK')}</div>}
                    {row.reviewer && (
                      <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        Reviewed by {row.reviewer.name || row.reviewer.email}
                      </div>
                    )}
                  </div>
                </div>

                {/* Requester Contact Strip */}
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-blu-border bg-blu-ice/50 px-4 py-2.5 text-xs">
                  <span className="font-bold text-blu-ink">Requested by: {row.requester_name}</span>
                  {row.requester_phone && (
                    <a
                      href={`tel:${row.requester_phone.replace(/\s+/g, '')}`}
                      className="inline-flex items-center gap-1 font-semibold text-blu-inkSecondary hover:text-blu-electric"
                    >
                      <Phone className="h-3.5 w-3.5 text-blu-electric" aria-hidden="true" />
                      {row.requester_phone}
                    </a>
                  )}
                  {waDigits && (
                    <a
                      href={`https://wa.me/${waDigits}?text=${encodeURIComponent(
                        `Hi ${row.requester_name}, thanks for requesting "${row.tool_title}" on BLU Open Source!`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      WhatsApp
                    </a>
                  )}
                  {row.requester_email && (
                    <a
                      href={`mailto:${row.requester_email}?subject=${encodeURIComponent(`BLU Open Source: ${row.tool_title}`)}`}
                      className="inline-flex items-center gap-1 font-semibold text-blu-inkSecondary hover:text-blu-electric"
                    >
                      <Mail className="h-3.5 w-3.5 text-blu-electric" aria-hidden="true" />
                      {row.requester_email}
                    </a>
                  )}
                </div>

                {/* Admin Review Controls */}
                <div className="grid gap-3 border-t border-blu-border pt-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label htmlFor={`os-status-${row.id}`} className="text-[11px] font-semibold text-blu-ink">
                      Status
                    </label>
                    <select
                      id={`os-status-${row.id}`}
                      value={draft.status}
                      onChange={(e) => updateDraft(row, { status: e.target.value })}
                      className="blu-input mt-1 !py-1.5 !text-xs"
                    >
                      <option value="new">New</option>
                      <option value="reviewing">Reviewing</option>
                      <option value="planned">Planned (Shows on /open-source)</option>
                      <option value="building">Building (Shows on /open-source)</option>
                      <option value="shipped">Shipped (Shows on /open-source)</option>
                      <option value="declined">Declined</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor={`os-prio-${row.id}`} className="text-[11px] font-semibold text-blu-ink">
                      Priority
                    </label>
                    <select
                      id={`os-prio-${row.id}`}
                      value={draft.priority}
                      onChange={(e) => updateDraft(row, { priority: e.target.value })}
                      className="blu-input mt-1 !py-1.5 !text-xs"
                    >
                      <option value="low">Low</option>
                      <option value="normal">Normal</option>
                      <option value="high">High</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor={`os-tool-url-${row.id}`} className="text-[11px] font-semibold text-blu-ink">
                      Live Tool URL (Optional)
                    </label>
                    <input
                      id={`os-tool-url-${row.id}`}
                      value={draft.tool_url}
                      onChange={(e) => updateDraft(row, { tool_url: e.target.value })}
                      placeholder="/tools/your-new-tool"
                      className="blu-input mt-1 !py-1.5 !text-xs"
                    />
                  </div>

                  <div>
                    <label htmlFor={`os-gh-url-${row.id}`} className="text-[11px] font-semibold text-blu-ink">
                      GitHub Repo / PR URL (Optional)
                    </label>
                    <input
                      id={`os-gh-url-${row.id}`}
                      type="url"
                      value={draft.github_url}
                      onChange={(e) => updateDraft(row, { github_url: e.target.value })}
                      placeholder="https://github.com/blu-lk/..."
                      className="blu-input mt-1 !py-1.5 !text-xs"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="flex-1">
                    <label htmlFor={`os-notes-${row.id}`} className="text-[11px] font-semibold text-blu-ink">
                      Internal Admin Notes (Private)
                    </label>
                    <input
                      id={`os-notes-${row.id}`}
                      value={draft.admin_notes}
                      onChange={(e) => updateDraft(row, { admin_notes: e.target.value })}
                      placeholder="Add scoping notes, target sprint, or why declined…"
                      className="blu-input mt-1 !py-2 !text-xs"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {row.github_url && (
                      <a
                        href={row.github_url}
                        target="_blank"
                        rel="noreferrer"
                        className="blu-btn-outline !py-2 !px-3 !text-xs"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        GitHub
                      </a>
                    )}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => saveRow(row)}
                      className="blu-btn-primary !py-2 !px-4 !text-xs"
                    >
                      <Save className="h-3.5 w-3.5" aria-hidden="true" />
                      {busy ? 'Saving…' : 'Save Update'}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => deleteRow(row)}
                      aria-label={`Delete request #${row.id}`}
                      className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
