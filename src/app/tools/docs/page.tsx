'use client';

import { useEffect, useState } from 'react';
import { useT } from '@/lib/i18n';
import { Download, FilePlus, MessageCircle, Printer, Trash2 } from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { CloudSaveButton } from '@/components/tools/CloudSaveButton';

interface LocalNote {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
}

const STORAGE_KEY = 'blu_docs_notes_v2';

export default function DocsStudioPage() {
  const tx = useT();
  const [notes, setNotes] = useState<LocalNote[]>([
    {
      id: 'welcome',
      title: 'Project Scope & Site Notes',
      body: '# Site Inspection Summary\n\n- Check main DB panel and earth leakage breaker\n- Inspect outdoor AC condenser mounting brackets\n- Confirm completion sign-off with homeowner\n\nNotes auto-save locally and can be synced to your Blu Cloud account anytime.',
      updatedAt: '',
    },
  ]);
  const [activeId, setActiveId] = useState('welcome');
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

  function createDoc() {
    const id = `doc-${Date.now()}`;
    const doc: LocalNote = {
      id,
      title: tx('Untitled Document'),
      body: '',
      updatedAt: new Date().toISOString(),
    };
    setNotes((prev) => [doc, ...prev]);
    setActiveId(id);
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
    a.download = `${active.title.toLowerCase().replace(/\s+/g, '-') || 'document'}.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const words = active.body.trim() ? active.body.trim().split(/\s+/).length : 0;
  const chars = active.body.length;
  const readMins = Math.max(1, Math.ceil(words / 200));

  return (
    <ToolShell
      title={tx('Blu Docs & Notes Studio')}
      subtitle={tx('Clean writing & note-taking workspace with instant local persistence, Markdown export, and Blu Cloud sync.')}
      actions={
        <>
          <CloudSaveButton
            kind="docs"
            title={active.title}
            payload={{ title: active.title, body: active.body }}
          />
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${active.title}\n\n${active.body}`)}`}
            target="_blank"
            rel="noreferrer"
            className="blu-btn-outline !py-1.5 !px-3 !text-xs"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            {tx('WhatsApp')}
          </a>
          <button
            type="button"
            onClick={() => exportFile('md')}
            className="blu-btn-outline !py-1.5 !px-3 !text-xs"
          >
            <Download className="h-3.5 w-3.5" />{' '}{tx('Export .md')}
          </button>
          <button
            onClick={() => window.print()}
            className="blu-btn-outline !py-1.5 !px-3 !text-xs"
          >
            <Printer className="h-3.5 w-3.5" />{' '}{tx('Print')}
          </button>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="blu-card p-4 lg:col-span-3 print:hidden">
          <button onClick={createDoc} className="blu-btn-dark w-full !py-2.5">
            <FilePlus className="h-4 w-4" />{' '}{tx('New Document')}
          </button>

          <div className="mt-4 space-y-1.5">
            {notes.map((n) => (
              <div
                key={n.id}
                className={`group flex items-center justify-between gap-1 rounded-xl transition-colors ${
                  n.id === active.id
                    ? 'bg-blu-electric/10 font-bold text-blu-electric'
                    : 'text-blu-inkSecondary hover:bg-blu-iceSubtle'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveId(n.id)}
                  className="min-w-0 flex-1 truncate px-3 py-2.5 text-left text-sm"
                >
                  {n.title || tx('Untitled')}
                </button>
                {notes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => deleteDoc(n.id)}
                    className="mr-2 rounded-lg p-1.5 text-rose-500 opacity-100 hover:bg-rose-50 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
                    aria-label={tx('Delete {0}', [n.title || tx('document')])}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </aside>

        {/* Editor */}
        <div className="blu-card p-6 sm:p-8 lg:col-span-9">
          <input
            value={active.title}
            onChange={(e) => updateActive({ title: e.target.value })}
            placeholder={tx('Document Title...')}
            className="w-full border-b border-blu-border pb-3 text-2xl font-extrabold text-blu-ink focus:border-blu-electric focus:outline-none"
          />

          {/* Quick formatting inserts */}
          <div className="mt-3 flex flex-wrap gap-1.5 print:hidden">
            {[
              { label: 'H1', insert: '\n# ' },
              { label: 'H2', insert: '\n## ' },
              { label: tx('Bold'), insert: '**bold text**' },
              { label: tx('Bullet'), insert: '\n- ' },
              { label: tx('Checklist'), insert: '\n- [ ] ' },
              { label: tx('Divider'), insert: '\n---\n' },
            ].map((btn) => (
              <button
                key={btn.label}
                type="button"
                onClick={() => updateActive({ body: active.body + btn.insert })}
                className="rounded-lg border border-blu-border bg-blu-canvas px-2.5 py-1 text-xs font-semibold text-blu-graphite hover:bg-blu-cloud"
              >
                {tx(btn.label)}
              </button>
            ))}
          </div>

          <textarea
            rows={18}
            value={active.body}
            onChange={(e) => updateActive({ body: e.target.value })}
            placeholder={tx('Start writing your notes, proposals, or checklists...')}
            className="mt-4 w-full resize-y rounded-2xl border border-blu-border bg-blu-canvas/40 p-5 font-sans text-sm leading-7 text-blu-ink focus:border-blu-electric focus:bg-white focus:outline-none"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between text-xs text-blu-muted">
            <span>
              {tx('{0} words • {1} characters • ~{2} min read', [words, chars, readMins])}
            </span>
            <span>{tx('Auto-saved locally')}</span>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
