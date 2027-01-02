'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  Eye,
  FileCode,
  History,
  LayoutTemplate,
  Loader2,
  Mail,
  Monitor,
  Palette,
  Plus,
  RefreshCw,
  Save,
  Send,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import {
  buildNewsletterPreviewHtml,
  renderVisualNewsletterHtml,
  STARTER_NEWSLETTER_TEMPLATES,
  type NewsletterHeaderTheme,
  type NewsletterHighlightBlock,
  type StarterNewsletterTemplate,
  type VisualNewsletterDesign,
} from '@/lib/newsletterTemplates';

type AudienceKey = 'subscribers' | 'professionals' | 'employers' | 'all';
type EditorMode = 'visual' | 'html';
type StudioView = 'compose' | 'templates' | 'history';

interface AudienceCounts {
  subscribers: number;
  professionals: number;
  employers: number;
  all: number;
  unsubscribed: number;
}

interface MailConfigSummary {
  mailer: string;
  host: string | null;
  port: string | number | null;
  from_address: string | null;
  from_name: string;
  ready_for_production: boolean;
}

interface SavedTemplateRow {
  id: number;
  name: string;
  slug: string;
  category: string;
  description: string | null;
  editor_mode: EditorMode;
  subject: string;
  preheader: string | null;
  design_json: VisualNewsletterDesign | null;
  html_content: string;
  updated_at?: string;
}

interface CampaignRow {
  id: number;
  title: string;
  subject: string;
  preheader: string | null;
  from_name: string | null;
  reply_to: string | null;
  audience: AudienceKey;
  editor_mode: EditorMode;
  template_id: number | null;
  design_json: VisualNewsletterDesign | null;
  html_content: string;
  status: 'draft' | 'sending' | 'sent' | 'partial' | 'failed';
  total_recipients: number;
  sent_count: number;
  failed_count: number;
  last_error: string | null;
  test_sent_to: string | null;
  test_sent_at: string | null;
  sent_at: string | null;
  updated_at?: string;
}

interface NewsletterOverviewResponse {
  status: boolean;
  audience_counts: AudienceCounts;
  mail_config: MailConfigSummary;
  templates: SavedTemplateRow[];
  campaigns: CampaignRow[];
}

const AUDIENCE_META: { id: AudienceKey; label: string; desc: string }[] = [
  { id: 'subscribers', label: 'Newsletter Subscribers', desc: 'Footer & manually imported signups' },
  { id: 'professionals', label: 'Registered Pros', desc: 'Active worker & technician accounts' },
  { id: 'employers', label: 'Registered Employers', desc: 'Company & recruiter accounts' },
  { id: 'all', label: 'All Opt-In Contacts', desc: 'Deduplicated union (excludes opt-outs)' },
];

const MERGE_TAGS = [
  { tag: '{{name}}', label: 'Recipient Name' },
  { tag: '{{email}}', label: 'Recipient Email' },
  { tag: '{{site_url}}', label: 'BLU Website URL' },
  { tag: '{{unsubscribe_url}}', label: '1-Click Unsubscribe' },
  { tag: '{{year}}', label: 'Current Year' },
];

function cloneDesign(d: VisualNewsletterDesign): VisualNewsletterDesign {
  return {
    ...d,
    blocks: d.blocks.map((b) => ({ ...b })),
  };
}

export function AdminNewsletterPanel({
  adminEmail,
  setFlash,
  setActionError,
}: {
  adminEmail?: string;
  setFlash: (msg: string) => void;
  setActionError: (msg: string) => void;
}) {
  const defaultStarter = STARTER_NEWSLETTER_TEMPLATES[0];

  const [studioView, setStudioView] = useState<StudioView>('compose');
  const [loading, setLoading] = useState(true);
  const [audienceCounts, setAudienceCounts] = useState<AudienceCounts>({
    subscribers: 0,
    professionals: 0,
    employers: 0,
    all: 0,
    unsubscribed: 0,
  });
  const [mailConfig, setMailConfig] = useState<MailConfigSummary | null>(null);
  const [savedTemplates, setSavedTemplates] = useState<SavedTemplateRow[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignRow[]>([]);

  // Composer State
  const [editingCampaignId, setEditingCampaignId] = useState<number | null>(null);
  const [title, setTitle] = useState(defaultStarter.name);
  const [subject, setSubject] = useState(defaultStarter.subject);
  const [preheader, setPreheader] = useState(defaultStarter.preheader);
  const [fromName, setFromName] = useState('BLU Sri Lanka');
  const [replyTo, setReplyTo] = useState('support@blu.lk');
  const [audience, setAudience] = useState<AudienceKey>('subscribers');
  const [editorMode, setEditorMode] = useState<EditorMode>('visual');
  const [design, setDesign] = useState<VisualNewsletterDesign>(() => cloneDesign(defaultStarter.design));
  const [customHtml, setCustomHtml] = useState<string>(() =>
    renderVisualNewsletterHtml(defaultStarter.design, defaultStarter.preheader)
  );
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [previewModalHtml, setPreviewModalHtml] = useState<{ title: string; html: string } | null>(null);

  // Actions & Delivery State
  const [savingDraft, setSavingDraft] = useState(false);
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [showSaveTemplateForm, setShowSaveTemplateForm] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [newTemplateCategory, setNewTemplateCategory] = useState('dispatch');
  const [testEmail, setTestEmail] = useState(adminEmail || '');
  const [sendingTest, setSendingTest] = useState(false);
  const [confirmSendOpen, setConfirmSendOpen] = useState(false);
  const [sendProgress, setSendProgress] = useState<{
    active: boolean;
    sent: number;
    failed: number;
    total: number;
    remaining: number;
  } | null>(null);

  // Quick Import Subscribers Drawer
  const [showImportBox, setShowImportBox] = useState(false);
  const [importEmails, setImportEmails] = useState('');
  const [importing, setImporting] = useState(false);

  const htmlFileInputRef = useRef<HTMLInputElement>(null);
  const htmlTextareaRef = useRef<HTMLTextAreaElement>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<NewsletterOverviewResponse>('/api/v1/admin/newsletter/overview');
      setAudienceCounts(res.audience_counts);
      setMailConfig(res.mail_config);
      setSavedTemplates(res.templates || []);
      setCampaigns(res.campaigns || []);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to load Newsletter Studio data.');
    } finally {
      setLoading(false);
    }
  }, [setActionError]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    if (adminEmail && !testEmail) {
      setTestEmail(adminEmail);
    }
  }, [adminEmail, testEmail]);

  const activeHtml = useMemo(() => {
    return editorMode === 'visual' ? renderVisualNewsletterHtml(design, preheader) : customHtml;
  }, [editorMode, design, preheader, customHtml]);

  const previewHtml = useMemo(() => {
    return buildNewsletterPreviewHtml(activeHtml, preheader);
  }, [activeHtml, preheader]);

  const selectedAudienceCount = audienceCounts[audience] ?? 0;

  // --- Visual Builder Helpers ---
  function applyStarterTemplate(tpl: StarterNewsletterTemplate) {
    setEditingCampaignId(null);
    setEditorMode('visual');
    setTitle(tpl.name);
    setSubject(tpl.subject);
    setPreheader(tpl.preheader);
    setDesign(cloneDesign(tpl.design));
    setCustomHtml(renderVisualNewsletterHtml(tpl.design, tpl.preheader));
    setStudioView('compose');
    setFlash(`Loaded "${tpl.name}" starter template.`);
  }

  function applySavedTemplate(tpl: SavedTemplateRow) {
    setEditingCampaignId(null);
    setTitle(tpl.name);
    setSubject(tpl.subject);
    setPreheader(tpl.preheader || '');
    if (tpl.editor_mode === 'visual' && tpl.design_json && Array.isArray(tpl.design_json.blocks)) {
      setEditorMode('visual');
      setDesign(cloneDesign(tpl.design_json));
    } else {
      setEditorMode('html');
      setCustomHtml(tpl.html_content);
    }
    setStudioView('compose');
    setFlash(`Loaded saved template "${tpl.name}".`);
  }

  function loadCampaignIntoComposer(c: CampaignRow, duplicate = false) {
    setEditingCampaignId(duplicate || c.status === 'sent' ? null : c.id);
    setTitle(duplicate ? `${c.title} (Copy)` : c.title);
    setSubject(c.subject);
    setPreheader(c.preheader || '');
    setFromName(c.from_name || 'BLU Sri Lanka');
    setReplyTo(c.reply_to || 'support@blu.lk');
    setAudience(c.audience);
    if (c.editor_mode === 'visual' && c.design_json && Array.isArray(c.design_json.blocks)) {
      setEditorMode('visual');
      setDesign(cloneDesign(c.design_json));
    } else {
      setEditorMode('html');
      setCustomHtml(c.html_content);
    }
    setStudioView('compose');
    setFlash(duplicate ? `Duplicated "${c.title}" into a new draft.` : `Loaded draft "${c.title}".`);
  }

  function switchToHtmlWithCurrentVisual() {
    setCustomHtml(renderVisualNewsletterHtml(design, preheader));
    setEditorMode('html');
    setFlash('Converted visual template to editable HTML code.');
  }

  function handleHtmlFileUpload(file: File | null) {
    if (!file) return;
    if (!/\.(html?|txt)$/i.test(file.name)) {
      setActionError('Please upload an .html or .htm email template file.');
      return;
    }
    if (file.size > 380_000) {
      setActionError('HTML file is too large (max 380 KB for email deliverability).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (!content.trim()) {
        setActionError('Uploaded HTML file was empty.');
        return;
      }
      setCustomHtml(content);
      setEditorMode('html');
      const titleMatch = content.match(/<title[^>]*>([^<]+)<\/title>/i);
      if (titleMatch?.[1]?.trim() && !editingCampaignId) {
        setSubject(titleMatch[1].trim().slice(0, 180));
      }
      setFlash(`Uploaded "${file.name}" (${Math.round(file.size / 1024)} KB) into Custom HTML editor.`);
    };
    reader.readAsText(file);
  }

  function insertMergeTag(tag: string) {
    const el = htmlTextareaRef.current;
    if (!el) {
      setCustomHtml((prev) => prev + tag);
      return;
    }
    const start = el.selectionStart ?? customHtml.length;
    const end = el.selectionEnd ?? customHtml.length;
    const next = customHtml.slice(0, start) + tag + customHtml.slice(end);
    setCustomHtml(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + tag.length, start + tag.length);
    }, 10);
  }

  function addBlock() {
    const newBlock: NewsletterHighlightBlock = {
      id: `blk-${Date.now()}`,
      tag: 'HIGHLIGHT',
      title: 'New Section Title',
      body: 'Describe the update, tool, or opportunity clearly in 2–3 concise sentences.',
      linkLabel: 'Learn more →',
      linkUrl: 'https://blu.lk',
    };
    setDesign((prev) => ({ ...prev, blocks: [...prev.blocks, newBlock] }));
  }

  function updateBlock(id: string, patch: Partial<NewsletterHighlightBlock>) {
    setDesign((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  }

  function moveBlock(index: number, dir: -1 | 1) {
    setDesign((prev) => {
      const next = [...prev.blocks];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, blocks: next };
    });
  }

  function removeBlock(id: string) {
    setDesign((prev) => ({ ...prev, blocks: prev.blocks.filter((b) => b.id !== id) }));
  }

  function downloadHtmlFile(filename: string, content: string) {
    const blob = new Blob([content], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename.endsWith('.html') ? filename : `${filename}.html`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // --- API Persistence & Sending ---
  async function persistDraft(): Promise<CampaignRow | null> {
    if (!title.trim() || !subject.trim() || !activeHtml.trim()) {
      setActionError('Campaign title, subject line, and HTML content are required.');
      return null;
    }
    setActionError('');
    setSavingDraft(true);
    try {
      const payload = {
        title: title.trim(),
        subject: subject.trim(),
        preheader: preheader.trim() || null,
        from_name: fromName.trim() || 'BLU Sri Lanka',
        reply_to: replyTo.trim() || null,
        audience,
        editor_mode: editorMode,
        design_json: editorMode === 'visual' ? design : null,
        html_content: activeHtml,
      };

      const res = editingCampaignId
        ? await apiFetch<{ status: boolean; data: CampaignRow; message: string }>(
            `/api/v1/admin/newsletter/campaigns/${editingCampaignId}`,
            { method: 'PATCH', body: JSON.stringify(payload) }
          )
        : await apiFetch<{ status: boolean; data: CampaignRow; message: string }>(
            '/api/v1/admin/newsletter/campaigns',
            { method: 'POST', body: JSON.stringify(payload) }
          );

      setEditingCampaignId(res.data.id);
      await loadOverview();
      return res.data;
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to save newsletter draft.');
      return null;
    } finally {
      setSavingDraft(false);
    }
  }

  async function handleSaveDraftClick() {
    const saved = await persistDraft();
    if (saved) {
      setFlash(`Saved newsletter draft "${saved.title}".`);
    }
  }

  async function handleSaveAsTemplate(e: React.FormEvent) {
    e.preventDefault();
    if (!newTemplateName.trim()) return;
    setSavingTemplate(true);
    setActionError('');
    try {
      await apiFetch('/api/v1/admin/newsletter/templates', {
        method: 'POST',
        body: JSON.stringify({
          name: newTemplateName.trim(),
          category: newTemplateCategory,
          description: `${editorMode === 'visual' ? 'Visual builder' : 'Custom HTML'} reusable template`,
          editor_mode: editorMode,
          subject: subject.trim() || newTemplateName.trim(),
          preheader: preheader.trim() || null,
          design_json: editorMode === 'visual' ? design : null,
          html_content: activeHtml,
        }),
      });
      setNewTemplateName('');
      setShowSaveTemplateForm(false);
      await loadOverview();
      setFlash('Saved reusable newsletter template.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to save template.');
    } finally {
      setSavingTemplate(false);
    }
  }

  async function handleDeleteTemplate(id: number, name: string) {
    if (typeof window !== 'undefined' && !window.confirm(`Delete saved template "${name}"?`)) return;
    try {
      await apiFetch(`/api/v1/admin/newsletter/templates/${id}`, { method: 'DELETE' });
      await loadOverview();
      setFlash(`Template "${name}" deleted.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to delete template.');
    }
  }

  async function handleDeleteCampaign(id: number, campTitle: string) {
    if (typeof window !== 'undefined' && !window.confirm(`Delete campaign "${campTitle}" permanently?`)) return;
    try {
      await apiFetch(`/api/v1/admin/newsletter/campaigns/${id}`, { method: 'DELETE' });
      if (editingCampaignId === id) setEditingCampaignId(null);
      await loadOverview();
      setFlash(`Campaign "${campTitle}" deleted.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to delete campaign.');
    }
  }

  async function handleSendTestEmail() {
    if (!testEmail.trim() || !testEmail.includes('@')) {
      setActionError('Enter a valid email address for the test send.');
      return;
    }
    setSendingTest(true);
    setActionError('');
    try {
      const saved = await persistDraft();
      if (!saved) return;
      const res = await apiFetch<{ status: boolean; message: string }>(
        `/api/v1/admin/newsletter/campaigns/${saved.id}/test`,
        {
          method: 'POST',
          body: JSON.stringify({ test_email: testEmail.trim() }),
        }
      );
      setFlash(res.message || `Test email sent to ${testEmail.trim()}.`);
      await loadOverview();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Test email failed.');
    } finally {
      setSendingTest(false);
    }
  }

  async function runChunkedCampaignSend(campaignId: number) {
    setConfirmSendOpen(false);
    setActionError('');
    setSendProgress({ active: true, sent: 0, failed: 0, total: selectedAudienceCount, remaining: selectedAudienceCount });

    try {
      let done = false;
      let guard = 0;
      let latestCampaign: CampaignRow | null = null;

      while (!done && guard < 200) {
        guard++;
        const res = await apiFetch<{
          status: boolean;
          message: string;
          data: CampaignRow;
          batch_sent: number;
          batch_failed: number;
          remaining: number;
          done: boolean;
        }>(`/api/v1/admin/newsletter/campaigns/${campaignId}/send-batch`, {
          method: 'POST',
          body: JSON.stringify({ batch_size: 25 }),
        });

        latestCampaign = res.data;
        done = res.done;
        setSendProgress({
          active: !done,
          sent: res.data.sent_count,
          failed: res.data.failed_count,
          total: res.data.total_recipients,
          remaining: res.remaining,
        });
      }

      await loadOverview();
      setEditingCampaignId(null);
      if (latestCampaign) {
        setFlash(
          `Campaign "${latestCampaign.title}" completed: ${latestCampaign.sent_count} sent, ${latestCampaign.failed_count} failed.`
        );
      }
      setStudioView('history');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Campaign batch sending interrupted. You can resume safely from History.');
      await loadOverview();
    } finally {
      setSendProgress((prev) => (prev ? { ...prev, active: false } : null));
    }
  }

  async function handleConfirmSendNow() {
    const saved = await persistDraft();
    if (!saved) return;
    await runChunkedCampaignSend(saved.id);
  }

  async function handleBulkImportSubscribers(e: React.FormEvent) {
    e.preventDefault();
    if (!importEmails.trim()) return;
    setImporting(true);
    setActionError('');
    try {
      const res = await apiFetch<{ status: boolean; message: string; audience_counts: AudienceCounts }>(
        '/api/v1/admin/newsletter/subscribers',
        {
          method: 'POST',
          body: JSON.stringify({ emails: importEmails, source: 'admin_import' }),
        }
      );
      setAudienceCounts(res.audience_counts);
      setImportEmails('');
      setShowImportBox(false);
      setFlash(res.message);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Subscriber import failed.');
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* 1. TOP MAIL TRANSPORT HEALTH & AUDIENCE STRIP */}
      <div className="blu-bento-card p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-lg font-extrabold text-blu-ink">
                BLU Newsletter Studio
              </h2>
              {mailConfig && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    mailConfig.ready_for_production
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-amber-200 bg-amber-50 text-amber-800'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      mailConfig.ready_for_production ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                  {mailConfig.ready_for_production
                    ? `SMTP Live · ${mailConfig.host || mailConfig.mailer}`
                    : `Mailer: ${mailConfig.mailer} (Configure Brevo / Resend SMTP in .env)`}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-blu-inkSecondary">
              Build BLU-branded newsletters visually or upload custom HTML templates, preview desktop &amp; mobile live, send test emails, and deliver safely in chunks with RFC 8058 1-click unsubscribe.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowImportBox((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-blu-border bg-white px-3.5 py-2 text-xs font-semibold text-blu-inkSecondary shadow-sm hover:border-blu-electric hover:text-blu-ink"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Import Emails
            </button>
            <button
              type="button"
              onClick={() => loadOverview()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-full border border-blu-border bg-white px-3.5 py-2 text-xs font-semibold text-blu-inkSecondary shadow-sm hover:border-blu-electric hover:text-blu-ink disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Inline Bulk Subscriber Importer */}
        {showImportBox && (
          <form
            onSubmit={handleBulkImportSubscribers}
            className="mt-4 rounded-2xl border border-blu-border bg-blu-warm/60 p-4"
          >
            <label className="block text-xs font-bold text-blu-ink">
              Paste subscriber email addresses (separated by commas, spaces, or new lines)
            </label>
            <textarea
              rows={3}
              value={importEmails}
              onChange={(e) => setImportEmails(e.target.value)}
              placeholder="kasun@example.com, nimal@workshop.lk&#10;contractor@colombo.lk"
              className="blu-input mt-2 text-xs font-mono"
            />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="submit"
                disabled={importing || !importEmails.trim()}
                className="inline-flex items-center gap-1.5 rounded-full bg-blu-charcoal px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electric disabled:opacity-50"
              >
                {importing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                Add to Newsletter List
              </button>
              <button
                type="button"
                onClick={() => setShowImportBox(false)}
                className="rounded-full px-3 py-2 text-xs font-semibold text-blu-inkSecondary hover:text-blu-ink"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Audience Segment Selector Cards */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {AUDIENCE_META.map((seg) => {
            const selected = audience === seg.id;
            const count = audienceCounts[seg.id] ?? 0;
            return (
              <button
                key={seg.id}
                type="button"
                onClick={() => setAudience(seg.id)}
                className={`rounded-2xl border p-4 text-left transition-[border-color,background-color,box-shadow] duration-150 ${
                  selected
                    ? 'border-blu-electric bg-blu-ice/75 shadow-sm'
                    : 'border-blu-border bg-white hover:border-blu-borderStrong'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blu-inkSecondary">
                    {seg.label}
                  </span>
                  <Users
                    className={`h-4 w-4 ${selected ? 'text-blu-electric' : 'text-blu-inkMuted'}`}
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1.5 font-display text-2xl font-extrabold tabular-nums text-blu-ink">
                  {loading ? '—' : count.toLocaleString()}
                </p>
                <p className="mt-0.5 text-[11px] text-blu-inkMuted">{seg.desc}</p>
              </button>
            );
          })}
        </div>

        {audienceCounts.unsubscribed > 0 && (
          <p className="mt-3 text-[11.5px] text-blu-inkMuted">
            Global opt-out protection active: <strong className="text-blu-ink">{audienceCounts.unsubscribed}</strong> unsubscribed address(es) are automatically excluded from all audiences.
          </p>
        )}
      </div>

      {/* Live Chunked Send Progress Banner */}
      {sendProgress && (
        <div className="blu-bento-card border-blu-electric/30 bg-blu-ice/80 p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm font-bold text-blu-ink">
              {sendProgress.active ? (
                <Loader2 className="h-4 w-4 animate-spin text-blu-electric" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              )}
              <span>
                {sendProgress.active
                  ? `Sending campaign in safe batches (${sendProgress.sent} sent · ${sendProgress.remaining} remaining)...`
                  : `Campaign finished (${sendProgress.sent} sent · ${sendProgress.failed} failed)`}
              </span>
            </div>
            <span className="font-mono text-xs font-bold tabular-nums text-blu-electric">
              {sendProgress.total > 0
                ? `${Math.min(100, Math.round(((sendProgress.sent + sendProgress.failed) / sendProgress.total) * 100))}%`
                : '100%'}
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white">
            <div
              className="h-full rounded-full bg-blu-electric transition-[width] duration-300"
              style={{
                width: `${
                  sendProgress.total > 0
                    ? Math.min(100, Math.round(((sendProgress.sent + sendProgress.failed) / sendProgress.total) * 100))
                    : 100
                }%`,
              }}
            />
          </div>
        </div>
      )}

      {/* 2. STUDIO NAVIGATION BAR */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-blu-border bg-white p-1 text-xs font-semibold shadow-sm">
          {[
            { id: 'compose' as StudioView, label: editingCampaignId ? `Edit Draft #${editingCampaignId}` : 'Compose & Preview', icon: Palette },
            { id: 'templates' as StudioView, label: `Templates (${STARTER_NEWSLETTER_TEMPLATES.length + savedTemplates.length})`, icon: LayoutTemplate },
            { id: 'history' as StudioView, label: `Campaign History (${campaigns.length})`, icon: History },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStudioView(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 transition-colors ${
                studioView === item.id
                  ? 'bg-blu-charcoal text-white'
                  : 'text-blu-inkSecondary hover:text-blu-ink'
              }`}
            >
              <item.icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          ))}
        </div>

        {studioView === 'compose' && editingCampaignId && (
          <button
            type="button"
            onClick={() => applyStarterTemplate(defaultStarter)}
            className="inline-flex items-center gap-1.5 rounded-full border border-blu-border bg-white px-3.5 py-2 text-xs font-semibold text-blu-inkSecondary hover:border-blu-electric hover:text-blu-ink"
          >
            <Plus className="h-3.5 w-3.5" />
            Start Fresh Campaign
          </button>
        )}
      </div>

      {/* 3A. COMPOSE & LIVE PREVIEW VIEW */}
      {studioView === 'compose' && (
        <div className="grid gap-6 xl:grid-cols-12">
          {/* LEFT 7 COLS: HYBRID COMPOSER */}
          <div className="space-y-5 xl:col-span-7">
            {/* Campaign Envelope Settings */}
            <div className="blu-bento-card p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-blu-ink">
                  1. Campaign Envelope &amp; Mode
                </h3>
                <div className="inline-flex rounded-full border border-blu-border bg-blu-warm p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setEditorMode('visual')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 ${
                      editorMode === 'visual' ? 'bg-blu-charcoal text-white' : 'text-blu-inkSecondary'
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Visual Builder
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (editorMode === 'visual' && !customHtml.trim()) {
                        setCustomHtml(renderVisualNewsletterHtml(design, preheader));
                      }
                      setEditorMode('html');
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 ${
                      editorMode === 'html' ? 'bg-blu-charcoal text-white' : 'text-blu-inkSecondary'
                    }`}
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    HTML Upload &amp; Code
                  </button>
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">Internal Campaign Title *</span>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. January Trade Dispatch"
                    className="blu-input mt-1 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">Target Audience</span>
                  <select
                    value={audience}
                    onChange={(e) => setAudience(e.target.value as AudienceKey)}
                    className="blu-input mt-1 text-sm"
                  >
                    {AUDIENCE_META.map((seg) => (
                      <option key={seg.id} value={seg.id}>
                        {seg.label} ({audienceCounts[seg.id] ?? 0})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block sm:col-span-2">
                  <span className="text-xs font-semibold text-blu-ink">Email Subject Line *</span>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="What subscribers see in their inbox"
                    className="blu-input mt-1 text-sm"
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="text-xs font-semibold text-blu-ink">
                    Inbox Preheader Text <span className="font-normal text-blu-inkMuted">(preview line beside subject)</span>
                  </span>
                  <input
                    type="text"
                    value={preheader}
                    onChange={(e) => setPreheader(e.target.value)}
                    placeholder="Short 8–15 word summary shown in Gmail & Apple Mail"
                    className="blu-input mt-1 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">Sender Display Name</span>
                  <input
                    type="text"
                    value={fromName}
                    onChange={(e) => setFromName(e.target.value)}
                    placeholder="BLU Sri Lanka"
                    className="blu-input mt-1 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-blu-ink">Reply-To Email</span>
                  <input
                    type="email"
                    value={replyTo}
                    onChange={(e) => setReplyTo(e.target.value)}
                    placeholder="support@blu.lk"
                    className="blu-input mt-1 text-sm"
                  />
                </label>
              </div>
            </div>

            {/* MODE 1: VISUAL TEMPLATE BUILDER */}
            {editorMode === 'visual' ? (
              <div className="blu-bento-card space-y-5 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-blu-ink">
                    2. Visual BLU Template Editor
                  </h3>
                  <button
                    type="button"
                    onClick={switchToHtmlWithCurrentVisual}
                    className="inline-flex items-center gap-1 rounded-full border border-blu-border bg-blu-warm px-3 py-1 text-[11px] font-semibold text-blu-inkSecondary hover:border-blu-electric hover:text-blu-electric"
                  >
                    <FileCode className="h-3.5 w-3.5" />
                    Convert to Raw HTML
                  </button>
                </div>

                {/* Quick Starter Preset Chips */}
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-blu-inkMuted">
                    Quick-Load Starter Preset
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {STARTER_NEWSLETTER_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => applyStarterTemplate(tpl)}
                        className="rounded-full border border-blu-border bg-white px-3 py-1.5 text-xs font-semibold text-blu-inkSecondary transition-colors hover:border-blu-electric hover:bg-blu-ice hover:text-blu-ink"
                      >
                        {tpl.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Header Theme Switcher */}
                <div>
                  <span className="block text-xs font-semibold text-blu-ink">Email Header Style</span>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'navy', label: 'Deep Navy', swatch: 'bg-blu-charcoal' },
                        { id: 'royal', label: 'Royal Blue', swatch: 'bg-blu-electric' },
                        { id: 'clean', label: 'Clean Letter', swatch: 'bg-white border border-blu-borderStrong' },
                      ] as { id: NewsletterHeaderTheme; label: string; swatch: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDesign((prev) => ({ ...prev, theme: opt.id }))}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
                          design.theme === opt.id
                            ? 'border-blu-electric bg-blu-ice/75 text-blu-ink'
                            : 'border-blu-border bg-white text-blu-inkSecondary hover:border-blu-borderStrong'
                        }`}
                      >
                        <span className={`h-3.5 w-3.5 rounded-full ${opt.swatch}`} />
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-semibold text-blu-ink">Eyebrow Tag</span>
                    <input
                      type="text"
                      value={design.eyebrow}
                      onChange={(e) => setDesign((p) => ({ ...p, eyebrow: e.target.value }))}
                      className="blu-input mt-1 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-blu-ink">Hero Banner Image URL (optional)</span>
                    <input
                      type="url"
                      value={design.heroImageUrl}
                      onChange={(e) => setDesign((p) => ({ ...p, heroImageUrl: e.target.value }))}
                      placeholder="https://blu.lk/images/..."
                      className="blu-input mt-1 text-sm"
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="text-xs font-semibold text-blu-ink">Main Headline</span>
                    <input
                      type="text"
                      value={design.headline}
                      onChange={(e) => setDesign((p) => ({ ...p, headline: e.target.value }))}
                      className="blu-input mt-1 text-sm"
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="text-xs font-semibold text-blu-ink">
                      Opening Paragraph <span className="font-normal text-blu-inkMuted">(supports {'{{name}}'})</span>
                    </span>
                    <textarea
                      rows={3}
                      value={design.intro}
                      onChange={(e) => setDesign((p) => ({ ...p, intro: e.target.value }))}
                      className="blu-input mt-1 text-sm"
                    />
                  </label>
                </div>

                {/* Dynamic Highlight Cards / Sections */}
                <div className="space-y-3 border-t border-blu-border pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-blu-ink">
                      Featured Content Blocks ({design.blocks.length})
                    </span>
                    <button
                      type="button"
                      onClick={addBlock}
                      className="inline-flex items-center gap-1 rounded-full bg-blu-ice px-3 py-1.5 text-xs font-semibold text-blu-electric hover:bg-blu-border"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Block
                    </button>
                  </div>

                  {design.blocks.map((blk, idx) => (
                    <div
                      key={blk.id}
                      className="space-y-2.5 rounded-2xl border border-blu-border bg-blu-warm/45 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-blu-electric">
                          BLOCK {idx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveBlock(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Move block up"
                            className="rounded-lg border border-blu-border bg-white p-1 text-blu-inkSecondary hover:text-blu-ink disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveBlock(idx, 1)}
                            disabled={idx === design.blocks.length - 1}
                            aria-label="Move block down"
                            className="rounded-lg border border-blu-border bg-white p-1 text-blu-inkSecondary hover:text-blu-ink disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeBlock(blk.id)}
                            aria-label="Remove block"
                            className="rounded-lg border border-rose-200 bg-rose-50 p-1 text-rose-700 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <input
                          type="text"
                          value={blk.tag}
                          onChange={(e) => updateBlock(blk.id, { tag: e.target.value })}
                          placeholder="Small eyebrow tag (e.g. FREE TOOL)"
                          className="blu-input !min-h-[40px] !py-2 text-xs"
                        />
                        <input
                          type="text"
                          value={blk.title}
                          onChange={(e) => updateBlock(blk.id, { title: e.target.value })}
                          placeholder="Block headline"
                          className="blu-input !min-h-[40px] !py-2 text-xs font-semibold"
                        />
                        <textarea
                          rows={2}
                          value={blk.body}
                          onChange={(e) => updateBlock(blk.id, { body: e.target.value })}
                          placeholder="Short description..."
                          className="blu-input !min-h-[60px] !py-2 text-xs sm:col-span-2"
                        />
                        <input
                          type="text"
                          value={blk.linkLabel}
                          onChange={(e) => updateBlock(blk.id, { linkLabel: e.target.value })}
                          placeholder="Link label (optional)"
                          className="blu-input !min-h-[40px] !py-2 text-xs"
                        />
                        <input
                          type="url"
                          value={blk.linkUrl}
                          onChange={(e) => updateBlock(blk.id, { linkUrl: e.target.value })}
                          placeholder="https://blu.lk/..."
                          className="blu-input !min-h-[40px] !py-2 text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Primary CTA & Closing */}
                <div className="grid gap-3.5 border-t border-blu-border pt-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-semibold text-blu-ink">Primary CTA Button Label</span>
                    <input
                      type="text"
                      value={design.ctaLabel}
                      onChange={(e) => setDesign((p) => ({ ...p, ctaLabel: e.target.value }))}
                      className="blu-input mt-1 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-blu-ink">Primary CTA URL</span>
                    <input
                      type="url"
                      value={design.ctaUrl}
                      onChange={(e) => setDesign((p) => ({ ...p, ctaUrl: e.target.value }))}
                      className="blu-input mt-1 text-sm"
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="text-xs font-semibold text-blu-ink">Closing Note / Signature (optional)</span>
                    <textarea
                      rows={2}
                      value={design.secondaryNote}
                      onChange={(e) => setDesign((p) => ({ ...p, secondaryNote: e.target.value }))}
                      className="blu-input mt-1 text-sm"
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="text-xs font-semibold text-blu-ink">Footer Brand Line</span>
                    <input
                      type="text"
                      value={design.footerNote}
                      onChange={(e) => setDesign((p) => ({ ...p, footerNote: e.target.value }))}
                      className="blu-input mt-1 text-sm"
                    />
                  </label>
                </div>
              </div>
            ) : (
              /* MODE 2: CUSTOM HTML UPLOAD & CODE EDITOR */
              <div className="blu-bento-card space-y-4 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-blu-ink">
                      2. Custom HTML Upload &amp; Code Editor
                    </h3>
                    <p className="mt-0.5 text-xs text-blu-inkSecondary">
                      Upload any exported HTML template (Stripo, Beefree, Canva, Mailchimp, or custom HTML) or edit markup directly.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => htmlFileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-blu-electric px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electricHover"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Upload .html File
                  </button>
                  <input
                    ref={htmlFileInputRef}
                    type="file"
                    accept=".html,.htm,text/html"
                    className="hidden"
                    onChange={(e) => {
                      handleHtmlFileUpload(e.target.files?.[0] || null);
                      e.target.value = '';
                    }}
                  />
                </div>

                {/* Drag & Drop Upload Area */}
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleHtmlFileUpload(e.dataTransfer.files?.[0] || null);
                  }}
                  className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-blu-borderStrong bg-blu-warm/50 px-4 py-5 text-center"
                >
                  <Upload className="h-5 w-5 text-blu-electric" />
                  <p className="mt-1.5 text-xs font-semibold text-blu-ink">
                    Drag &amp; drop an <code className="rounded bg-white px-1.5 py-0.5 text-[11px]">.html</code> newsletter template here, or paste HTML below
                  </p>
                  <p className="mt-0.5 text-[11px] text-blu-inkMuted">
                    Scripts &amp; unsafe handlers are stripped automatically. If <code className="font-mono">{'{{unsubscribe_url}}'}</code> is omitted, BLU automatically appends a compliant 1-click unsubscribe footer on send.
                  </p>
                </div>

                {/* Merge Tag Quick-Insert Chips */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blu-inkMuted">
                    Insert variable:
                  </span>
                  {MERGE_TAGS.map((m) => (
                    <button
                      key={m.tag}
                      type="button"
                      onClick={() => insertMergeTag(m.tag)}
                      title={m.label}
                      className="rounded-lg border border-blu-border bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-blu-electric hover:border-blu-electric hover:bg-blu-ice"
                    >
                      {m.tag}
                    </button>
                  ))}
                </div>

                <textarea
                  ref={htmlTextareaRef}
                  rows={16}
                  value={customHtml}
                  onChange={(e) => setCustomHtml(e.target.value)}
                  spellCheck={false}
                  placeholder="<!doctype html><html><body>...</body></html>"
                  className="w-full rounded-2xl border border-blu-borderStrong bg-blu-charcoal p-4 font-mono text-xs leading-relaxed text-blu-iceInk focus:border-blu-electric focus:outline-none focus:ring-2 focus:ring-blu-electric/30"
                />
              </div>
            )}

            {/* SAVE, TEST & SEND CONTROLS */}
            <div className="blu-bento-card space-y-4 p-5 sm:p-6">
              <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-blu-ink">
                3. Save, Test &amp; Send Campaign
              </h3>

              {/* Save / Export / Save-as-Template Row */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={savingDraft}
                  onClick={handleSaveDraftClick}
                  className="inline-flex items-center gap-1.5 rounded-full bg-blu-charcoal px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electric disabled:opacity-50"
                >
                  {savingDraft ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                  {editingCampaignId ? 'Update Draft' : 'Save Draft'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNewTemplateName(title || 'Custom BLU Template');
                    setShowSaveTemplateForm((v) => !v);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-blu-border bg-white px-4 py-2 text-xs font-semibold text-blu-ink hover:border-blu-electric"
                >
                  <LayoutTemplate className="h-3.5 w-3.5 text-blu-electric" />
                  Save as Reusable Template
                </button>
                <button
                  type="button"
                  onClick={() => downloadHtmlFile(title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'blu-newsletter', activeHtml)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-blu-border bg-white px-4 py-2 text-xs font-semibold text-blu-inkSecondary hover:border-blu-electric hover:text-blu-ink"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export .html
                </button>
              </div>

              {/* Inline Save Reusable Template Form */}
              {showSaveTemplateForm && (
                <form
                  onSubmit={handleSaveAsTemplate}
                  className="grid gap-2.5 rounded-2xl border border-blu-border bg-blu-warm/60 p-4 sm:grid-cols-12"
                >
                  <input
                    type="text"
                    required
                    value={newTemplateName}
                    onChange={(e) => setNewTemplateName(e.target.value)}
                    placeholder="Template name (e.g. Monthly Solar Promo)"
                    className="blu-input !min-h-[40px] !py-2 text-xs sm:col-span-6"
                  />
                  <select
                    value={newTemplateCategory}
                    onChange={(e) => setNewTemplateCategory(e.target.value)}
                    className="blu-input !min-h-[40px] !py-2 text-xs sm:col-span-3"
                  >
                    <option value="dispatch">Trade Dispatch</option>
                    <option value="jobs">Careers / Jobs</option>
                    <option value="tool_launch">Tool Launch</option>
                    <option value="announcement">Announcement</option>
                    <option value="custom_html">Custom HTML</option>
                  </select>
                  <button
                    type="submit"
                    disabled={savingTemplate}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-blu-electric px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electricHover disabled:opacity-50 sm:col-span-3"
                  >
                    {savingTemplate ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                    Save Template
                  </button>
                </form>
              )}

              {/* Test Send & Live Broadcast Row */}
              <div className="grid gap-4 border-t border-blu-border pt-4 sm:grid-cols-12 sm:items-end">
                <div className="sm:col-span-7">
                  <label className="block text-xs font-semibold text-blu-ink">
                    Send Test Email First (recommended)
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <input
                      type="email"
                      value={testEmail}
                      onChange={(e) => setTestEmail(e.target.value)}
                      placeholder="your-email@blu.lk"
                      className="blu-input !min-h-[42px] flex-1 !py-2 text-xs"
                    />
                    <button
                      type="button"
                      disabled={sendingTest || !testEmail.trim()}
                      onClick={handleSendTestEmail}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-blu-borderStrong bg-white px-4 py-2 text-xs font-semibold text-blu-ink hover:border-blu-electric hover:text-blu-electric disabled:opacity-50"
                    >
                      {sendingTest ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mail className="h-3.5 w-3.5" />}
                      Send Test
                    </button>
                  </div>
                </div>

                <div className="sm:col-span-5 sm:text-right">
                  <button
                    type="button"
                    disabled={sendProgress?.active || selectedAudienceCount === 0}
                    onClick={() => setConfirmSendOpen(true)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-blu-electric px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-blu-electricHover disabled:opacity-45 sm:w-auto"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send to {selectedAudienceCount.toLocaleString()} Recipient{selectedAudienceCount === 1 ? '' : 's'}
                  </button>
                </div>
              </div>

              {/* Double-Confirm Broadcast Drawer */}
              {confirmSendOpen && (
                <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    <div className="flex-1">
                      <p className="font-bold">Confirm Newsletter Broadcast</p>
                      <p className="mt-1 leading-relaxed">
                        You are about to send <strong>&ldquo;{subject}&rdquo;</strong> to{' '}
                        <strong>{selectedAudienceCount.toLocaleString()}</strong> recipient(s) in the{' '}
                        <strong>{AUDIENCE_META.find((a) => a.id === audience)?.label}</strong> segment. Emails deliver in safe batches of 25 with automatic 1-click unsubscribe headers.
                      </p>
                      {mailConfig && !mailConfig.ready_for_production && (
                        <p className="mt-2 font-semibold text-amber-800">
                          Heads up: Your backend mailer is currently <code>{mailConfig.mailer}</code> ({mailConfig.host || 'local'}). Configure Brevo or Resend SMTP in cPanel <code>.env</code> before sending to live subscribers.
                        </p>
                      )}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={handleConfirmSendNow}
                          className="inline-flex items-center gap-1.5 rounded-full bg-blu-charcoal px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electric"
                        >
                          <Send className="h-3.5 w-3.5" />
                          Yes, Start Sending Now
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmSendOpen(false)}
                          className="rounded-full border border-amber-300 bg-white px-4 py-2 text-xs font-semibold text-amber-950 hover:bg-amber-100"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT 5 COLS: STICKY LIVE EMAIL PREVIEW */}
          <div className="xl:col-span-5">
            <div className="blu-bento-card sticky top-6 overflow-hidden">
              <div className="flex items-center justify-between gap-2 border-b border-blu-border bg-white px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-blu-electric" />
                  <span className="font-display text-sm font-bold text-blu-ink">Live Email Preview</span>
                </div>
                <div className="inline-flex rounded-full border border-blu-border bg-blu-warm p-0.5 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('desktop')}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${
                      previewDevice === 'desktop' ? 'bg-blu-charcoal text-white' : 'text-blu-inkSecondary'
                    }`}
                  >
                    <Monitor className="h-3 w-3" />
                    Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('mobile')}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${
                      previewDevice === 'mobile' ? 'bg-blu-charcoal text-white' : 'text-blu-inkSecondary'
                    }`}
                  >
                    <Smartphone className="h-3 w-3" />
                    Mobile
                  </button>
                </div>
              </div>

              {/* Simulated Inbox Envelope */}
              <div className="border-b border-blu-border bg-blu-warm/50 px-5 py-3 text-xs">
                <p className="truncate font-semibold text-blu-ink">
                  <span className="text-blu-inkMuted">Subject:</span> {subject || '(No subject)'}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-blu-inkSecondary">
                  <span className="text-blu-inkMuted">From:</span> {fromName || 'BLU Sri Lanka'}{' '}
                  {mailConfig?.from_address ? `<${mailConfig.from_address}>` : ''}
                  {preheader ? ` · ${preheader}` : ''}
                </p>
              </div>

              {/* Sandboxed Live Render Frame */}
              <div className="flex justify-center bg-[#E8EEF8] p-4">
                <div
                  className={`overflow-hidden rounded-2xl border border-blu-border bg-white shadow-sm transition-[width] duration-200 ${
                    previewDevice === 'mobile' ? 'w-[375px] max-w-full' : 'w-full'
                  }`}
                >
                  <iframe
                    title="BLU Newsletter Live Preview"
                    srcDoc={previewHtml}
                    sandbox=""
                    className="h-[680px] w-full bg-white"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3B. TEMPLATES LIBRARY VIEW */}
      {studioView === 'templates' && (
        <div className="space-y-6">
          {/* Built-In BLU Starter Templates */}
          <div className="blu-bento-card p-6">
            <h3 className="font-display text-base font-extrabold text-blu-ink">
              Built-In BLU Branded Templates ({STARTER_NEWSLETTER_TEMPLATES.length})
            </h3>
            <p className="mt-1 text-xs text-blu-inkSecondary">
              Email-client tested templates using BLU&apos;s official Deep Navy &amp; Royal Blue palette. Load any template to customize visually or export as HTML.
            </p>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {STARTER_NEWSLETTER_TEMPLATES.map((tpl) => {
                const html = renderVisualNewsletterHtml(tpl.design, tpl.preheader);
                return (
                  <div
                    key={tpl.id}
                    className="flex flex-col justify-between rounded-2xl border border-blu-border bg-blu-warm/40 p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-blu-ice px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-blu-electric">
                          {tpl.category.replace('_', ' ')}
                        </span>
                        <span className="text-[11px] font-semibold text-blu-inkMuted">Visual + HTML</span>
                      </div>
                      <h4 className="mt-3 font-display text-base font-bold text-blu-ink">{tpl.name}</h4>
                      <p className="mt-1 text-xs leading-relaxed text-blu-inkSecondary">{tpl.description}</p>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-blu-border/70 pt-3.5">
                      <button
                        type="button"
                        onClick={() => applyStarterTemplate(tpl)}
                        className="rounded-full bg-blu-charcoal px-4 py-1.5 text-xs font-semibold text-white hover:bg-blu-electric"
                      >
                        Use Template
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewModalHtml({ title: tpl.name, html: buildNewsletterPreviewHtml(html, tpl.preheader) })}
                        className="inline-flex items-center gap-1 rounded-full border border-blu-border bg-white px-3.5 py-1.5 text-xs font-semibold text-blu-inkSecondary hover:border-blu-electric hover:text-blu-ink"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadHtmlFile(tpl.id, html)}
                        className="inline-flex items-center gap-1 rounded-full border border-blu-border bg-white px-3.5 py-1.5 text-xs font-semibold text-blu-inkSecondary hover:border-blu-electric hover:text-blu-ink"
                      >
                        <Download className="h-3.5 w-3.5" />
                        .html
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Saved Custom Templates */}
          <div className="blu-bento-card p-6">
            <h3 className="font-display text-base font-extrabold text-blu-ink">
              Your Saved Custom Templates ({savedTemplates.length})
            </h3>
            {savedTemplates.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-dashed border-blu-border p-8 text-center text-xs text-blu-inkMuted">
                No custom templates saved yet. Build a newsletter or upload an HTML file in <strong>Compose &amp; Preview</strong> and click <strong>Save as Reusable Template</strong>.
              </p>
            ) : (
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {savedTemplates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="flex flex-col justify-between rounded-2xl border border-blu-border bg-white p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-blu-ice px-2.5 py-0.5 text-[10.5px] font-bold uppercase text-blu-electric">
                          {tpl.category.replace('_', ' ')}
                        </span>
                        <span className="rounded-full bg-blu-warm px-2 py-0.5 text-[10.5px] font-semibold uppercase text-blu-inkSecondary">
                          {tpl.editor_mode}
                        </span>
                      </div>
                      <h4 className="mt-2.5 font-display text-base font-bold text-blu-ink">{tpl.name}</h4>
                      <p className="mt-1 text-xs text-blu-inkSecondary">Subject: {tpl.subject}</p>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-blu-border/70 pt-3.5">
                      <button
                        type="button"
                        onClick={() => applySavedTemplate(tpl)}
                        className="rounded-full bg-blu-charcoal px-4 py-1.5 text-xs font-semibold text-white hover:bg-blu-electric"
                      >
                        Load in Studio
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewModalHtml({
                            title: tpl.name,
                            html: buildNewsletterPreviewHtml(tpl.html_content, tpl.preheader || ''),
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-full border border-blu-border bg-white px-3.5 py-1.5 text-xs font-semibold text-blu-inkSecondary hover:border-blu-electric hover:text-blu-ink"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTemplate(tpl.id, tpl.name)}
                        className="ml-auto inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3C. CAMPAIGN HISTORY & DELIVERY LOG */}
      {studioView === 'history' && (
        <div className="blu-bento-card p-6">
          <h3 className="font-display text-base font-extrabold text-blu-ink">
            Campaign History &amp; Delivery Log ({campaigns.length})
          </h3>
          {campaigns.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-blu-border p-10 text-center text-xs text-blu-inkMuted">
              No newsletter campaigns saved or sent yet. Create your first draft in <strong>Compose &amp; Preview</strong>.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-blu-border/70">
              {campaigns.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-col justify-between gap-4 py-4 lg:flex-row lg:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-sm font-bold text-blu-ink">{c.title}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase ${
                          c.status === 'sent'
                            ? 'bg-emerald-100 text-emerald-800'
                            : c.status === 'sending'
                              ? 'bg-blu-ice text-blu-electric'
                              : c.status === 'partial' || c.status === 'failed'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-blu-warm text-blu-inkSecondary'
                        }`}
                      >
                        {c.status}
                      </span>
                      <span className="rounded-full bg-blu-warm px-2 py-0.5 text-[10.5px] font-semibold text-blu-inkSecondary">
                        {AUDIENCE_META.find((a) => a.id === c.audience)?.label || c.audience}
                      </span>
                    </div>
                    <p className="text-xs text-blu-inkSecondary">Subject: {c.subject}</p>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] tabular-nums text-blu-inkMuted">
                      <span>Recipients: <strong className="text-blu-ink">{c.total_recipients}</strong></span>
                      <span>Sent: <strong className="text-emerald-700">{c.sent_count}</strong></span>
                      {c.failed_count > 0 && (
                        <span>Failed: <strong className="text-rose-700">{c.failed_count}</strong></span>
                      )}
                      {c.test_sent_to && <span>Last test: {c.test_sent_to}</span>}
                      {c.sent_at && <span>Delivered: {new Date(c.sent_at).toLocaleString()}</span>}
                    </div>
                    {c.last_error && (
                      <p className="text-[11px] font-semibold text-rose-700">
                        Last transport error: {c.last_error}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {c.status === 'draft' && (
                      <button
                        type="button"
                        onClick={() => loadCampaignIntoComposer(c, false)}
                        className="rounded-full bg-blu-charcoal px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blu-electric"
                      >
                        Edit Draft
                      </button>
                    )}
                    {c.status === 'sending' && (
                      <button
                        type="button"
                        onClick={() => runChunkedCampaignSend(c.id)}
                        className="inline-flex items-center gap-1 rounded-full bg-blu-electric px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blu-electricHover"
                      >
                        <Send className="h-3 w-3" />
                        Resume Send
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewModalHtml({
                          title: c.title,
                          html: buildNewsletterPreviewHtml(c.html_content, c.preheader || ''),
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-blu-border bg-white px-3 py-1.5 text-xs font-semibold text-blu-inkSecondary hover:border-blu-electric hover:text-blu-ink"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => loadCampaignIntoComposer(c, true)}
                      className="inline-flex items-center gap-1 rounded-full border border-blu-border bg-white px-3 py-1.5 text-xs font-semibold text-blu-inkSecondary hover:border-blu-electric hover:text-blu-ink"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Duplicate
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCampaign(c.id, c.title)}
                      className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PREVIEW MODAL */}
      {previewModalHtml && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-blu-charcoal/55 p-4 backdrop-blur-sm"
          onClick={() => setPreviewModalHtml(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-blu-border bg-white shadow-blu-elevated"
          >
            <div className="flex items-center justify-between border-b border-blu-border px-5 py-3.5">
              <p className="font-display text-sm font-bold text-blu-ink">{previewModalHtml.title}</p>
              <button
                type="button"
                onClick={() => setPreviewModalHtml(null)}
                className="rounded-full border border-blu-border px-3 py-1 text-xs font-semibold text-blu-inkSecondary hover:text-blu-ink"
              >
                Close
              </button>
            </div>
            <iframe
              title={previewModalHtml.title}
              srcDoc={previewModalHtml.html}
              sandbox=""
              className="h-[72vh] w-full bg-[#EDF3FF]"
            />
          </div>
        </div>
      )}
    </div>
  );
}
