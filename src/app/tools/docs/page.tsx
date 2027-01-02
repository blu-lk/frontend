'use client';

import { useEffect, useState } from 'react';
import { useT } from '@/lib/i18n';
import {
  Check,
  Copy,
  Download,
  Eye,
  FilePlus,
  FileText,
  MessageCircle,
  PenLine,
  Printer,
  Trash2,
} from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';

interface LocalNote {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
}

const STORAGE_KEY = 'blu_docs_notes_v2';

const TRADE_TEMPLATES: { label: string; title: string; body: string }[] = [
  {
    label: 'Site Inspection',
    title: 'Site Inspection Report — Colombo',
    body: `# Site Inspection Summary

- Client / Site Address:
- Date & Technician:

## Findings
- Main DB panel, RCCB trip test, and earth leakage check
- Existing cable / pipe condition and access clearances
- Safety or structural hazards observed

## Recommended Work Scope
1. Replace faulty breaker / components
2. Test under full load and label circuits
3. Complete signed handover & warranty certificate`,
  },
  {
    label: 'Scope Agreement',
    title: 'Written Work Scope Agreement',
    body: `# Agreed Scope of Work

## Included
- Supply & installation of listed materials
- Testing, commissioning, and site clean-up

## Excluded
- Civil hacking / repainting unless listed separately
- Additional fault repairs discovered after opening walls

## Payment Schedule
- 40% advance before material purchase
- 60% balance upon satisfactory completion & handover`,
  },
  {
    label: 'Material List',
    title: 'Hardware & Materials Order List',
    body: `# Site Material Order List

- [ ] 2.5mm² Kelani Copper Cable (Red / Black / Earth) — 2 rolls
- [ ] 32A 2-Pole 30mA RCCB — 1 unit
- [ ] 20mm Heavy-Gauge PVC Conduit — 15 lengths
- [ ] Metal Sunk Boxes, Wall Plugs & Screws — 1 lot

Delivery / Pick-up Note: Confirm stock & LKR pricing before dispatch.`,
  },
  {
    label: 'Change Order',
    title: 'Job Variation / Extra Work Note',
    body: `# Extra Work / Variation Note

## Original Job Reference
- Site:
- Original Quote Ref:

## Requested Additional Work
- Describe the extra circuit, fixture, or repair requested by client

## Additional Cost & Timeline
- Extra Material & Labour: LKR
- Extra Time Needed: 1 day

Confirmed with client before starting extra work.`,
  },
];

function renderSimplePreview(markdown: string) {
  const lines = markdown.split('\n');
  return lines.map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} className="h-3" />;
    if (trimmed.startsWith('# ')) {
      return (
        <h2 key={i} className="mt-4 font-display text-xl font-extrabold text-blu-ink first:mt-0">
          {trimmed.slice(2)}
        </h2>
      );
    }
    if (trimmed.startsWith('## ')) {
      return (
        <h3 key={i} className="mt-4 font-display text-base font-bold text-blu-ink">
          {trimmed.slice(3)}
        </h3>
      );
    }
    if (trimmed === '---') {
      return <hr key={i} className="my-4 border-blu-border" />;
    }
    if (trimmed.startsWith('- [ ] ') || trimmed.startsWith('- [x] ')) {
      const done = trimmed.startsWith('- [x] ');
      return (
        <div key={i} className="flex items-start gap-2 py-0.5 text-sm text-blu-inkSecondary">
          <span
            className={`mt-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] ${
              done ? 'border-blu-electric bg-blu-electric text-white' : 'border-blu-borderStrong bg-white'
            }`}
          >
            {done ? '✓' : ''}
          </span>
          <span className={done ? 'line-through opacity-70' : ''}>{trimmed.slice(6)}</span>
        </div>
      );
    }
    if (trimmed.startsWith('- ')) {
      return (
        <div key={i} className="flex items-start gap-2 py-0.5 text-sm text-blu-inkSecondary">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blu-electric" />
          <span>{trimmed.slice(2)}</span>
        </div>
      );
    }
    return (
      <p key={i} className="text-sm leading-relaxed text-blu-inkSecondary">
        {line}
      </p>
    );
  });
}

export default function DocsStudioPage() {
  const tx = useT();
  const [notes, setNotes] = useState<LocalNote[]>([
    {
      id: 'welcome',
      title: TRADE_TEMPLATES[0].title,
      body: TRADE_TEMPLATES[0].body,
      updatedAt: '',
    },
  ]);
  const [activeId, setActiveId] = useState('welcome');
  const [mode, setMode] = useState<'write' | 'preview'>('write');
  const [copied, setCopied] = useState(false);
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as LocalNote[];
        if (parsed.length > 0) {
          setNotes(parsed);
          setActiveId(parsed[0].id);
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      setStorageReady(true);
    }
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // ignore
    }
  }, [notes, storageReady]);

  const active = notes.find((n) => n.id === activeId) || notes[0];

  function updateActive(patch: Partial<LocalNote>) {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === active.id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n
      )
    );
  }

  function createDoc(template?: (typeof TRADE_TEMPLATES)[number]) {
    const id = `doc-${Date.now()}`;
    const doc: LocalNote = {
      id,
      title: template ? tx(template.title) : tx('Untitled Site Note'),
      body: template ? template.body : '',
      updatedAt: new Date().toISOString(),
    };
    setNotes((prev) => [doc, ...prev]);
    setActiveId(id);
    setMode('write');
  }

  function deleteDoc(id: string) {
    if (notes.length <= 1) return;
    const remaining = notes.filter((n) => n.id !== id);
    setNotes(remaining);
    if (activeId === id) setActiveId(remaining[0].id);
  }

  function exportFile(ext: 'md' | 'txt') {
    const blob = new Blob([`${active.title}\n\n${active.body}`], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${active.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'site-note'}.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function copyNote() {
    navigator.clipboard?.writeText(`${active.title}\n\n${active.body}`).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const words = active.body.trim() ? active.body.trim().split(/\s+/).length : 0;
  const chars = active.body.length;

  return (
    <ToolShell
      title={tx('BLU Site Notes & Scope Writer')}
      subtitle={tx('Write clean site inspection notes, work scopes, and hardware lists with one-tap trade templates, WhatsApp share, and instant local save.')}
      actions={
        <>
          <button type="button" onClick={copyNote} className="blu-btn-outline !px-3 !py-1.5 !text-xs">
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {copied ? tx('Copied') : tx('Copy Text')}
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${active.title}\n\n${active.body}`)}`}
            target="_blank"
            rel="noreferrer"
            className="blu-btn-outline !px-3 !py-1.5 !text-xs"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            {tx('WhatsApp')}
          </a>
          <button
            type="button"
            onClick={() => exportFile('txt')}
            className="blu-btn-outline !px-3 !py-1.5 !text-xs"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> {tx('Download .txt')}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="blu-btn-primary !px-3.5 !py-1.5 !text-xs"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" /> {tx('Print / PDF')}
          </button>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Sidebar: Notes & One-Tap Trade Templates */}
        <aside className="space-y-4 lg:col-span-3 print:hidden">
          <div className="blu-bento-card p-4">
            <button
              type="button"
              onClick={() => createDoc()}
              className="blu-btn-dark w-full !min-h-[42px] !py-2 !text-xs"
            >
              <FilePlus className="h-4 w-4" aria-hidden="true" /> {tx('New Blank Note')}
            </button>

            <p className="mt-4 px-1 text-[11px] font-bold uppercase tracking-[0.14em] text-blu-inkMuted">
              {tx('Saved on This Device ({0})', [notes.length])}
            </p>
            <div className="mt-2 space-y-1">
              {notes.map((n) => (
                <div
                  key={n.id}
                  className={`group flex items-center justify-between gap-1 rounded-xl transition-colors ${
                    n.id === active.id
                      ? 'bg-blu-ice font-bold text-blu-electric'
                      : 'text-blu-inkSecondary hover:bg-blu-warm hover:text-blu-ink'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveId(n.id)}
                    className="flex min-w-0 flex-1 items-center gap-2 truncate px-3 py-2.5 text-left text-xs"
                  >
                    <FileText className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
                    <span className="truncate">{n.title || tx('Untitled Note')}</span>
                  </button>
                  {notes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => deleteDoc(n.id)}
                      className="mr-1.5 rounded-lg p-1.5 text-rose-500 opacity-100 hover:bg-rose-50 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
                      aria-label={tx('Delete {0}', [n.title || tx('note')])}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Quick Trade Templates */}
          <div className="blu-bento-card p-4">
            <p className="px-1 text-[11px] font-bold uppercase tracking-[0.14em] text-blu-inkMuted">
              {tx('One-Tap Trade Templates')}
            </p>
            <div className="mt-2.5 grid gap-1.5">
              {TRADE_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => createDoc(tpl)}
                  className="flex items-center justify-between rounded-xl border border-blu-border bg-blu-warm/50 px-3 py-2 text-left text-xs font-semibold text-blu-ink transition-[border-color,background-color,transform] duration-150 hover:border-blu-electric hover:bg-white active:scale-[0.98]"
                >
                  <span>{tx(tpl.label)}</span>
                  <span className="text-blu-electric" aria-hidden="true">+</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Editor / Preview Stage */}
        <div className="blu-bento-card overflow-hidden lg:col-span-9">
          {/* Clean Top Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blu-border bg-blu-warm/50 px-5 py-3 print:hidden">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { label: 'Heading', insert: '\n## ' },
                { label: 'Bullet', insert: '\n- ' },
                { label: 'Checklist', insert: '\n- [ ] ' },
                { label: 'Divider', insert: '\n---\n' },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() => {
                    setMode('write');
                    updateActive({ body: active.body + btn.insert });
                  }}
                  className="rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1 text-xs font-semibold text-blu-ink transition-[border-color,background-color,transform] duration-150 hover:border-blu-electric hover:bg-blu-ice active:scale-[0.97]"
                >
                  {tx(btn.label)}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-full border border-blu-border bg-white p-0.5 text-xs font-semibold">
              <button
                type="button"
                aria-pressed={mode === 'write'}
                onClick={() => setMode('write')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 transition-colors ${
                  mode === 'write' ? 'bg-blu-charcoal text-white' : 'text-blu-inkSecondary hover:text-blu-ink'
                }`}
              >
                <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                {tx('Write')}
              </button>
              <button
                type="button"
                aria-pressed={mode === 'preview'}
                onClick={() => setMode('preview')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 transition-colors ${
                  mode === 'preview' ? 'bg-blu-charcoal text-white' : 'text-blu-inkSecondary hover:text-blu-ink'
                }`}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                {tx('Preview')}
              </button>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <input
              value={active.title}
              onChange={(e) => updateActive({ title: e.target.value })}
              aria-label={tx('Document title')}
              placeholder={tx('Site Note or Scope Title…')}
              className="w-full border-b border-blu-border pb-3 font-display text-2xl font-extrabold tracking-[-0.025em] text-blu-ink placeholder:text-blu-inkMuted focus:border-blu-electric focus:outline-none"
            />

            {mode === 'write' ? (
              <textarea
                rows={16}
                value={active.body}
                onChange={(e) => updateActive({ body: e.target.value })}
                aria-label={tx('Document content')}
                placeholder={tx('Write inspection findings, scope items, or hardware checklists…')}
                className="mt-5 w-full resize-y rounded-2xl border border-blu-border bg-blu-warm/40 p-5 font-sans text-sm leading-7 text-blu-ink placeholder:text-blu-inkMuted transition-[border-color,background-color] duration-150 focus:border-blu-electric focus:bg-white focus:outline-none"
              />
            ) : (
              <div className="mt-5 min-h-[380px] rounded-2xl border border-blu-border bg-blu-warm/30 p-6">
                {active.body.trim() ? (
                  renderSimplePreview(active.body)
                ) : (
                  <p className="text-sm text-blu-inkMuted">{tx('Nothing written yet. Switch to Write or pick a trade template.')}</p>
                )}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-blu-inkMuted tabular-nums print:hidden">
              <span>{tx('{0} words · {1} characters', [words, chars])}</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                {tx('Auto-saved privately in your browser')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
