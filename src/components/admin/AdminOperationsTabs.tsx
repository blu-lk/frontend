'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Download,
  Edit3,
  ExternalLink,
  Image as ImageIcon,
  LogOut,
  Mail,
  Plus,
  Search,
  Star,
  Trash2,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { fitUploadLimit } from '@/lib/cv-pdf';
import { SRI_LANKA_DISTRICTS_GEO } from '@/lib/hardware-data';
import type { ClientMatchJob } from '@/types/match';

export interface AdminBlogRow {
  id: number;
  title: string;
  description: string;
  excerpt?: string;
  reading_minutes?: number;
  tags?: string | null;
  status: number;
  is_featured: number;
  total_views: number;
  author_name?: string;
  cover_url?: string | null;
  created_at?: string | null;
}

export interface AdminUserRow {
  id: number;
  first_name?: string;
  last_name?: string;
  name: string;
  email: string;
  phone?: string | null;
  user_type: string;
  account_intent?: string | null;
  status: number;
  is_admin?: boolean;
  is_email_verified: boolean;
  is_identity_verified: boolean;
  profile_slug?: string | null;
  profile_published: boolean;
  district?: string | null;
  active_sessions: number;
  created_at?: string | null;
}

export interface AdminProjectRow {
  id: number;
  slug: string;
  title: string;
  description?: string | null;
  summary?: string | null;
  district?: string | null;
  trade_category_id?: number | null;
  trade?: string | null;
  completed_year?: number | null;
  is_published: boolean;
  moderation_status: string;
  media_count: number;
  cover_url?: string | null;
  profile?: { id: number; name: string; slug: string } | null;
}

export interface AdminToolRow {
  slug: string;
  name: string;
  group: string;
  is_published: boolean;
  saved_items_count: number;
  url: string;
}

export interface AdminSubscriberRow {
  id: number;
  email: string;
  source?: string | null;
  status: string;
  created_at?: string | null;
}

export interface AdminContactRow {
  id: number;
  first_name: string;
  last_name?: string | null;
  email: string;
  phone_no?: string | null;
  subject?: string | null;
  user_message: string;
  status: 'new' | 'read' | 'resolved' | string;
  admin_note?: string | null;
  created_at?: string | null;
}

export interface AdminTradeCategoryRow {
  id: number;
  slug: string;
  name_en: string;
  description_en?: string | null;
  tier: number;
  is_active: boolean | number;
}

export interface AdminSkillRow {
  id: number;
  trade_category_id?: number | null;
  slug: string;
  name_en: string;
  is_active: boolean | number;
}

// ---------------------------------------------------------------------------
// 1. BLU JOURNAL / BLOG MANAGEMENT
// ---------------------------------------------------------------------------

export function AdminBlogsPanel({
  blogs,
  mutatingKey,
  runMutation,
  setFlash,
}: {
  blogs: AdminBlogRow[];
  mutatingKey: string | null;
  runMutation: (key: string, fn: () => Promise<void>) => Promise<void>;
  setFlash: (msg: string) => void;
}) {
  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [status, setStatus] = useState<'1' | '0'>('1');
  const [isFeatured, setIsFeatured] = useState(false);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [search, setSearch] = useState('');

  function openNew() {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setTags('');
    setStatus('1');
    setIsFeatured(false);
    setCoverFile(null);
    setShowEditor(true);
  }

  function openEdit(b: AdminBlogRow) {
    setEditingId(b.id);
    setTitle(b.title);
    setDescription(b.description || '');
    setTags(b.tags || '');
    setStatus(b.status === 1 ? '1' : '0');
    setIsFeatured(Boolean(b.is_featured));
    setCoverFile(null);
    setShowEditor(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('description', description);
    formData.append('tags', tags.trim());
    formData.append('status', status);
    formData.append('is_featured', isFeatured ? '1' : '0');

    const path = editingId ? `/api/v1/admin/blogs/${editingId}` : '/api/v1/admin/blogs';
    await runMutation('blog-save', async () => {
      if (coverFile) {
        const prepared = await fitUploadLimit(coverFile);
        if (!prepared) throw new Error('This image is too large. Please use one smaller than 4 MB.');
        formData.append('cover_image', prepared);
      }
      await apiFetch(path, { method: 'POST', body: formData });
      setFlash(editingId ? `Journal article #${editingId} updated.` : 'New Journal article published.');
      setShowEditor(false);
      setEditingId(null);
      setCoverFile(null);
    });
  }

  async function togglePublish(b: AdminBlogRow) {
    const next = b.status === 1 ? 0 : 1;
    await runMutation(`blog-${b.id}`, async () => {
      await apiFetch(`/api/v1/admin/blogs/${b.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: next }),
      });
      setFlash(`Article #${b.id} ${next === 1 ? 'published' : 'moved to draft'}.`);
    });
  }

  async function deleteBlog(b: AdminBlogRow) {
    if (typeof window !== 'undefined' && !window.confirm(`Delete article "${b.title}"?`)) return;
    await runMutation(`blog-del-${b.id}`, async () => {
      await apiFetch(`/api/v1/admin/blogs/${b.id}`, { method: 'DELETE' });
      setFlash(`Article "${b.title}" deleted.`);
    });
  }

  const filtered = blogs.filter((b) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return b.title.toLowerCase().includes(q) || (b.tags || '').toLowerCase().includes(q);
  });

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-blu-border bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-blu-ink">
              Blu Journal &amp; SEO Blog Management ({blogs.length})
            </h2>
            <p className="mt-0.5 text-xs text-blu-inkSecondary">
              Publish guides, NVQ career playbooks, and trade articles directly to blu.lk/blog with
              instant cache refresh.
            </p>
          </div>
          <button
            type="button"
            onClick={showEditor ? () => setShowEditor(false) : openNew}
            className="inline-flex items-center gap-1.5 rounded-full bg-blu-electric px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electricHover"
          >
            <Plus className="h-3.5 w-3.5" />
            {showEditor ? 'Close Editor' : 'Write New Article'}
          </button>
        </div>

        {showEditor && (
          <form
            onSubmit={handleSave}
            className="mt-5 space-y-4 rounded-2xl border border-blu-border bg-blu-warm p-5 text-xs"
          >
            <div className="flex items-center justify-between">
              <p className="font-display text-sm font-bold text-blu-ink">
                {editingId ? `Edit Journal Article #${editingId}` : 'Create New Journal Article'}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="font-semibold text-blu-ink">Article Headline (SEO Title) *</span>
                <input
                  type="text"
                  required
                  minLength={4}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Complete NVQ Level 4 Electrician Career & Salary Guide in Sri Lanka"
                  className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3.5 py-2.5 text-xs"
                />
              </label>
              <label className="block">
                <span className="font-semibold text-blu-ink">Tags (comma-separated)</span>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="electrical, nvq, colombo, careers"
                  className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3.5 py-2 text-xs"
                />
              </label>
              <label className="block">
                <span className="font-semibold text-blu-ink">Publication Status</span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as '1' | '0')}
                  className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3.5 py-2 text-xs"
                >
                  <option value="1">Published (Live on /blog)</option>
                  <option value="0">Draft (Hidden)</option>
                </select>
              </label>
              <label className="block sm:col-span-2">
                <span className="font-semibold text-blu-ink">
                  Cover Photograph (optional JPG/PNG/WebP, max 5MB)
                </span>
                <div className="mt-1 flex items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-blu-borderStrong bg-white px-3.5 py-2 font-semibold text-blu-ink hover:border-blu-electric">
                    <ImageIcon className="h-3.5 w-3.5 text-blu-electric" />
                    <span>{coverFile ? coverFile.name : 'Choose Cover Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>
                  {coverFile && (
                    <button
                      type="button"
                      onClick={() => setCoverFile(null)}
                      className="text-rose-600 hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </label>
              <label className="block sm:col-span-2">
                <span className="font-semibold text-blu-ink">
                  Article Content (Plain text or clean HTML) *
                </span>
                <textarea
                  required
                  minLength={20}
                  rows={10}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Start with a clear quick answer for Google & AI Search, followed by structured sections..."
                  className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white p-3.5 font-mono text-xs leading-relaxed"
                />
              </label>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 font-semibold text-blu-ink">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                Mark as Featured Cover Story
              </label>
              <button
                type="submit"
                disabled={mutatingKey === 'blog-save'}
                className="rounded-full bg-blu-charcoal px-5 py-2 font-semibold text-white hover:bg-blu-electric disabled:opacity-60"
              >
                {mutatingKey === 'blog-save'
                  ? 'Saving...'
                  : editingId
                    ? 'Save Changes'
                    : 'Publish Article'}
              </button>
            </div>
          </form>
        )}

        <div className="relative mt-5 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-blu-inkMuted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter articles by title or tag..."
            className="w-full rounded-full border border-blu-border bg-blu-warm py-2 pl-9 pr-4 text-xs focus:border-blu-electric focus:bg-white focus:outline-none"
          />
        </div>

        <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-blu-inkMuted">No Journal articles found.</p>
          ) : (
            filtered.map((b) => (
              <div
                key={b.id}
                className="flex flex-col justify-between gap-4 py-4 lg:flex-row lg:items-center"
              >
                <div className="flex min-w-0 items-start gap-3.5">
                  {b.cover_url ? (
                    <img
                      src={b.cover_url}
                      alt={b.title}
                      className="h-14 w-20 shrink-0 rounded-xl border border-blu-border object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-xl bg-blu-charcoal text-[10px] font-bold text-blu-sky">
                      AUTO PHOTO
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-blu-ink">{b.title}</p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          b.status === 1
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {b.status === 1 ? 'Published' : 'Draft'}
                      </span>
                      {Boolean(b.is_featured) && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-blu-electric/10 px-2 py-0.5 text-[10px] font-bold text-blu-electric">
                          <Star className="h-2.5 w-2.5 fill-blu-electric" /> Featured
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-blu-inkSecondary">{b.excerpt}</p>
                    <p className="mt-0.5 text-[11px] text-blu-inkMuted">
                      {b.author_name || 'Blu Editorial'} · {b.reading_minutes || 2} min read ·{' '}
                      {b.total_views} views
                      {b.tags ? ` · Tags: ${b.tags}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    href={`/blog/${b.id}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded-full border border-blu-borderStrong bg-white px-3 py-1.5 font-semibold text-blu-electric hover:border-blu-electric"
                  >
                    Preview <ExternalLink className="h-3 w-3" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => openEdit(b)}
                    className="inline-flex items-center gap-1 rounded-full border border-blu-borderStrong bg-white px-3 py-1.5 font-semibold text-blu-ink hover:border-blu-ink"
                  >
                    <Edit3 className="h-3 w-3" /> Edit
                  </button>
                  <button
                    type="button"
                    disabled={mutatingKey === `blog-${b.id}`}
                    onClick={() => togglePublish(b)}
                    className="rounded-full bg-blu-charcoal px-3 py-1.5 font-semibold text-white hover:bg-blu-electric"
                  >
                    {b.status === 1 ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    disabled={mutatingKey === `blog-del-${b.id}`}
                    onClick={() => deleteBlog(b)}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. FULL USER MANAGEMENT
// ---------------------------------------------------------------------------

export function AdminUsersPanel({
  users,
  currentAdminId,
  mutatingKey,
  runMutation,
  setFlash,
  reviewNote,
}: {
  users: AdminUserRow[];
  currentAdminId?: number;
  mutatingKey: string | null;
  runMutation: (key: string, fn: () => Promise<void>) => Promise<void>;
  setFlash: (msg: string) => void;
  reviewNote: string;
}) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'worker' | 'user' | 'admin'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [showCreate, setShowCreate] = useState(false);
  const [newUser, setNewUser] = useState({
    first_name: '',
    last_name: '',
    email: '',
    contact_number: '',
    user_type: 'worker' as 'worker' | 'user',
    password: '',
    verify_email: true,
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editUser, setEditUser] = useState({
    first_name: '',
    last_name: '',
    email: '',
    contact_number: '',
    user_type: 'worker' as 'worker' | 'user',
    password: '',
  });

  function startEdit(u: AdminUserRow) {
    const parts = u.name.trim().split(/\s+/);
    setEditingId(u.id);
    setEditUser({
      first_name: u.first_name || parts[0] || '',
      last_name: u.last_name || parts.slice(1).join(' ') || '',
      email: u.email,
      contact_number: u.phone || '',
      user_type: u.user_type === 'user' ? 'user' : 'worker',
      password: '',
    });
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    await runMutation('usr-create', async () => {
      await apiFetch('/api/v1/admin/users', {
        method: 'POST',
        body: JSON.stringify({
          first_name: newUser.first_name.trim(),
          last_name: newUser.last_name.trim(),
          email: newUser.email.trim(),
          contact_number: newUser.contact_number.trim() || null,
          user_type: newUser.user_type,
          password: newUser.password,
          verify_email: newUser.verify_email,
        }),
      });
      setFlash(`Account ${newUser.email.trim()} created.`);
      setNewUser({
        first_name: '',
        last_name: '',
        email: '',
        contact_number: '',
        user_type: 'worker',
        password: '',
        verify_email: true,
      });
      setShowCreate(false);
    });
  }

  async function handleSaveEdit(e: React.FormEvent, u: AdminUserRow) {
    e.preventDefault();
    await runMutation(`usr-edit-${u.id}`, async () => {
      const payload: Record<string, unknown> = {
        first_name: editUser.first_name.trim(),
        last_name: editUser.last_name.trim(),
        email: editUser.email.trim(),
        contact_number: editUser.contact_number.trim() || null,
        reason: reviewNote.trim() || undefined,
      };
      if (!u.is_admin && u.user_type !== 'admin') {
        payload.user_type = editUser.user_type;
      }
      if (editUser.password.trim()) {
        payload.password = editUser.password.trim();
      }
      await apiFetch(`/api/v1/admin/users/${u.id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setFlash(`Updated account ${editUser.email.trim()}.`);
      setEditingId(null);
    });
  }

  async function actOnUser(
    u: AdminUserRow,
    action: 'suspend' | 'reinstate' | 'verify_email' | 'revoke_sessions'
  ) {
    if (
      action === 'suspend' &&
      typeof window !== 'undefined' &&
      !window.confirm(`Suspend ${u.email}? This revokes active sessions and hides their profile.`)
    ) {
      return;
    }
    await runMutation(`usr-${u.id}-${action}`, async () => {
      await apiFetch(`/api/v1/admin/users/${u.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ action, reason: reviewNote.trim() || undefined }),
      });
      setFlash(`Account ${u.email}: ${action.replace('_', ' ')} completed.`);
    });
  }

  async function deleteUser(u: AdminUserRow) {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(
        `Permanently delete user "${u.name}" (${u.email})? This deletes their Blu Profile, KYC scans, posts, and closes any sole-owned company.`
      )
    ) {
      return;
    }
    await runMutation(`usr-del-${u.id}`, async () => {
      await apiFetch(`/api/v1/admin/users/${u.id}`, {
        method: 'DELETE',
        body: JSON.stringify({ reason: reviewNote.trim() || undefined }),
      });
      setFlash(`User ${u.email} permanently deleted.`);
      if (editingId === u.id) setEditingId(null);
    });
  }

  const filtered = users.filter((u) => {
    if (roleFilter !== 'all' && u.user_type !== roleFilter) return false;
    if (statusFilter === 'active' && u.status !== 1) return false;
    if (statusFilter === 'suspended' && u.status === 1) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.phone || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="rounded-2xl border border-blu-border bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-bold text-blu-ink">
            User Accounts Directory ({filtered.length} of {users.length})
          </h2>
          <p className="mt-0.5 text-xs text-blu-inkSecondary">
            Create, edit, verify, suspend, force sign-out, or permanently delete registered user
            accounts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full bg-blu-electric px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electricHover"
        >
          <Plus className="h-3.5 w-3.5" />
          {showCreate ? 'Close Form' : 'Create User'}
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="mt-4 grid gap-3 rounded-2xl border border-blu-border bg-blu-warm p-5 text-xs sm:grid-cols-2"
        >
          <label className="block">
            <span className="font-semibold text-blu-ink">First Name *</span>
            <input
              type="text"
              required
              value={newUser.first_name}
              onChange={(e) => setNewUser((p) => ({ ...p, first_name: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-blu-ink">Last Name *</span>
            <input
              type="text"
              required
              value={newUser.last_name}
              onChange={(e) => setNewUser((p) => ({ ...p, last_name: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-blu-ink">Email *</span>
            <input
              type="email"
              required
              value={newUser.email}
              onChange={(e) => setNewUser((p) => ({ ...p, email: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-blu-ink">Phone / WhatsApp</span>
            <input
              type="text"
              value={newUser.contact_number}
              onChange={(e) => setNewUser((p) => ({ ...p, contact_number: e.target.value }))}
              placeholder="077 123 4567"
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-blu-ink">Account Role *</span>
            <select
              value={newUser.user_type}
              onChange={(e) => setNewUser((p) => ({ ...p, user_type: e.target.value as 'worker' | 'user' }))}
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            >
              <option value="worker">Skilled Professional (worker)</option>
              <option value="user">Employer / Client (user)</option>
            </select>
          </label>
          <label className="block">
            <span className="font-semibold text-blu-ink">Initial Password (min 8 chars) *</span>
            <input
              type="password"
              required
              minLength={8}
              value={newUser.password}
              onChange={(e) => setNewUser((p) => ({ ...p, password: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-blu-borderStrong bg-white px-3 py-2 text-xs"
            />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
            <label className="inline-flex items-center gap-2 font-semibold text-blu-ink">
              <input
                type="checkbox"
                checked={newUser.verify_email}
                onChange={(e) => setNewUser((p) => ({ ...p, verify_email: e.target.checked }))}
              />
              Mark email verified immediately
            </label>
            <button
              type="submit"
              disabled={mutatingKey === 'usr-create'}
              className="rounded-full bg-blu-charcoal px-5 py-2 font-semibold text-white hover:bg-blu-electric disabled:opacity-60"
            >
              {mutatingKey === 'usr-create' ? 'Creating...' : 'Create Account'}
            </button>
          </div>
        </form>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-blu-inkMuted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or phone..."
            className="w-full rounded-full border border-blu-border bg-blu-warm py-2 pl-9 pr-4 text-xs focus:border-blu-electric focus:bg-white focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 font-semibold">
          {(['all', 'worker', 'user', 'admin'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`rounded-full px-3 py-1.5 capitalize ${
                roleFilter === r
                  ? 'bg-blu-charcoal text-white'
                  : 'border border-blu-border bg-blu-warm text-blu-inkSecondary'
              }`}
            >
              {r === 'worker' ? 'Professionals' : r === 'user' ? 'Employers/Users' : r}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5 font-semibold">
          {(['all', 'active', 'suspended'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-full px-3 py-1.5 capitalize ${
                statusFilter === s
                  ? 'bg-blu-electric text-white'
                  : 'border border-blu-border bg-white text-blu-inkSecondary'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-blu-inkMuted">No user accounts match this filter.</p>
        ) : (
          filtered.map((u) => {
            const isSelf = u.id === currentAdminId;
            const isProtectedAdmin = Boolean(u.is_admin || u.user_type === 'admin');
            return (
              <div key={u.id} className="py-3.5">
                <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-blu-ink">{u.name}</p>
                      <span className="rounded-full bg-blu-warm px-2 py-0.5 text-[10px] font-bold uppercase text-blu-inkSecondary">
                        {u.user_type}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          u.status === 1
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {u.status === 1 ? 'Active' : 'Suspended'}
                      </span>
                      {u.is_identity_verified && (
                        <span className="rounded-full bg-blu-electric/10 px-2 py-0.5 text-[10px] font-bold text-blu-electric">
                          KYC Verified
                        </span>
                      )}
                      {!u.is_email_verified && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          Unverified Email
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-blu-inkSecondary">
                      {u.email}
                      {u.phone ? ` · ${u.phone}` : ''}
                      {u.district ? ` · ${u.district}` : ''} · {u.active_sessions} active session
                      {u.active_sessions === 1 ? '' : 's'}
                    </p>
                    {u.profile_slug && (
                      <Link
                        href={`/in/${u.profile_slug}`}
                        target="_blank"
                        className="mt-0.5 inline-flex items-center gap-1 font-semibold text-blu-electric hover:underline"
                      >
                        blu.lk/in/{u.profile_slug} ({u.profile_published ? 'Published' : 'Draft'})
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {(!isProtectedAdmin || isSelf) && (
                      <button
                        type="button"
                        onClick={() => (editingId === u.id ? setEditingId(null) : startEdit(u))}
                        className="inline-flex items-center gap-1 rounded-full border border-blu-borderStrong bg-white px-3 py-1.5 font-semibold text-blu-ink hover:border-blu-ink"
                      >
                        <Edit3 className="h-3 w-3" /> Edit
                      </button>
                    )}
                    {!u.is_email_verified && (
                      <button
                        type="button"
                        disabled={mutatingKey === `usr-${u.id}-verify_email`}
                        onClick={() => actOnUser(u, 'verify_email')}
                        className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-800 hover:bg-emerald-100"
                      >
                        <UserCheck className="h-3 w-3" /> Verify Email
                      </button>
                    )}
                    {!isSelf && u.active_sessions > 0 && (
                      <button
                        type="button"
                        disabled={mutatingKey === `usr-${u.id}-revoke_sessions`}
                        onClick={() => actOnUser(u, 'revoke_sessions')}
                        className="inline-flex items-center gap-1 rounded-full border border-blu-borderStrong bg-white px-3 py-1.5 font-semibold text-blu-ink hover:border-blu-ink"
                      >
                        <LogOut className="h-3 w-3" /> Force Sign-Out
                      </button>
                    )}
                    {!isSelf &&
                      !isProtectedAdmin &&
                      (u.status === 1 ? (
                        <button
                          type="button"
                          disabled={mutatingKey === `usr-${u.id}-suspend`}
                          onClick={() => actOnUser(u, 'suspend')}
                          className="rounded-full bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-700"
                        >
                          Suspend
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={mutatingKey === `usr-${u.id}-reinstate`}
                          onClick={() => actOnUser(u, 'reinstate')}
                          className="rounded-full bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
                        >
                          Reinstate
                        </button>
                      ))}
                    {!isSelf && !isProtectedAdmin && (
                      <button
                        type="button"
                        disabled={mutatingKey === `usr-del-${u.id}`}
                        onClick={() => deleteUser(u)}
                        className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    )}
                  </div>
                </div>

                {editingId === u.id && (
                  <form
                    onSubmit={(e) => handleSaveEdit(e, u)}
                    className="mt-3 grid gap-3 rounded-xl border border-blu-border bg-blu-warm p-4 sm:grid-cols-3"
                  >
                    <label className="block">
                      <span className="font-semibold text-blu-ink">First Name</span>
                      <input
                        type="text"
                        required
                        value={editUser.first_name}
                        onChange={(e) => setEditUser((p) => ({ ...p, first_name: e.target.value }))}
                        className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                      />
                    </label>
                    <label className="block">
                      <span className="font-semibold text-blu-ink">Last Name</span>
                      <input
                        type="text"
                        required
                        value={editUser.last_name}
                        onChange={(e) => setEditUser((p) => ({ ...p, last_name: e.target.value }))}
                        className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                      />
                    </label>
                    <label className="block">
                      <span className="font-semibold text-blu-ink">Email</span>
                      <input
                        type="email"
                        required
                        value={editUser.email}
                        onChange={(e) => setEditUser((p) => ({ ...p, email: e.target.value }))}
                        className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                      />
                    </label>
                    <label className="block">
                      <span className="font-semibold text-blu-ink">Phone</span>
                      <input
                        type="text"
                        value={editUser.contact_number}
                        onChange={(e) => setEditUser((p) => ({ ...p, contact_number: e.target.value }))}
                        className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                      />
                    </label>
                    {!isProtectedAdmin && (
                      <label className="block">
                        <span className="font-semibold text-blu-ink">Role</span>
                        <select
                          value={editUser.user_type}
                          onChange={(e) =>
                            setEditUser((p) => ({ ...p, user_type: e.target.value as 'worker' | 'user' }))
                          }
                          className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                        >
                          <option value="worker">Professional (worker)</option>
                          <option value="user">Employer / Client (user)</option>
                        </select>
                      </label>
                    )}
                    <label className="block">
                      <span className="font-semibold text-blu-ink">Reset Password (optional)</span>
                      <input
                        type="password"
                        minLength={8}
                        placeholder="Leave blank to keep current"
                        value={editUser.password}
                        onChange={(e) => setEditUser((p) => ({ ...p, password: e.target.value }))}
                        className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                      />
                    </label>
                    <div className="flex items-center gap-2 sm:col-span-3">
                      <button
                        type="submit"
                        disabled={mutatingKey === `usr-edit-${u.id}`}
                        className="rounded-full bg-blu-electric px-4 py-1.5 font-semibold text-white disabled:opacity-50"
                      >
                        Save User
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-full border border-blu-borderStrong bg-white px-3.5 py-1.5 font-semibold text-blu-ink"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. PORTFOLIO PROJECTS MODERATION & CRUD
// ---------------------------------------------------------------------------

export function AdminProjectsPanel({
  projects,
  mutatingKey,
  runMutation,
  setFlash,
  reviewNote,
}: {
  projects: AdminProjectRow[];
  mutatingKey: string | null;
  runMutation: (key: string, fn: () => Promise<void>) => Promise<void>;
  setFlash: (msg: string) => void;
  reviewNote: string;
}) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editProj, setEditProj] = useState({
    title: '',
    description: '',
    district: '',
    completed_year: '',
    is_published: true,
  });

  function startEdit(p: AdminProjectRow) {
    setEditingId(p.id);
    setEditProj({
      title: p.title,
      description: p.description ?? p.summary ?? '',
      district: p.district || '',
      completed_year: p.completed_year ? String(p.completed_year) : '',
      is_published: p.is_published,
    });
  }

  async function saveEdit(e: React.FormEvent, id: number) {
    e.preventDefault();
    await runMutation(`proj-edit-${id}`, async () => {
      await apiFetch(`/api/v1/admin/projects/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: editProj.title.trim(),
          description: editProj.description.trim() || null,
          district: editProj.district.trim() || null,
          completed_year: editProj.completed_year ? Number(editProj.completed_year) : null,
          is_published: editProj.is_published,
        }),
      });
      setFlash(`Portfolio project #${id} updated.`);
      setEditingId(null);
    });
  }

  async function moderateProject(id: number, action: 'hide' | 'restore') {
    await runMutation(`proj-${id}`, async () => {
      await apiFetch(`/api/v1/admin/projects/${id}/moderate`, {
        method: 'POST',
        body: JSON.stringify({
          action,
          reason:
            reviewNote.trim() ||
            (action === 'hide'
              ? 'Hidden by administrator pending review.'
              : 'Restored by administrator.'),
        }),
      });
      setFlash(`Portfolio project #${id} ${action === 'hide' ? 'hidden' : 'restored'}.`);
    });
  }

  async function deleteProject(p: AdminProjectRow) {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(`Permanently delete portfolio project "${p.title}" and its media?`)
    ) {
      return;
    }
    await runMutation(`proj-del-${p.id}`, async () => {
      await apiFetch(`/api/v1/admin/projects/${p.id}`, {
        method: 'DELETE',
        body: JSON.stringify({ reason: reviewNote.trim() || undefined }),
      });
      setFlash(`Portfolio project "${p.title}" deleted.`);
      if (editingId === p.id) setEditingId(null);
    });
  }

  return (
    <div className="rounded-2xl border border-blu-border bg-white p-6">
      <h2 className="font-display text-base font-bold text-blu-ink">
        Portfolio Projects Moderation ({projects.length})
      </h2>
      <p className="mt-0.5 text-xs text-blu-inkSecondary">
        Inspect, edit, hide/restore, or permanently delete proof-of-work showcases uploaded by
        professionals.
      </p>
      <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
        {projects.length === 0 ? (
          <p className="py-8 text-center text-blu-inkMuted">No portfolio projects uploaded yet.</p>
        ) : (
          projects.map((p) => (
            <div key={p.id} className="py-3.5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  {p.cover_url ? (
                    <img
                      src={p.cover_url}
                      alt={p.title}
                      className="h-14 w-20 shrink-0 rounded-xl border border-blu-border object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-xl bg-blu-warm text-[10px] font-bold text-blu-inkMuted">
                      {p.media_count} photos
                    </div>
                  )}
                  <div>
                    <p className="font-bold text-blu-ink">{p.title}</p>
                    <p className="text-blu-inkSecondary">
                      By {p.profile?.name || 'Professional'} · {p.trade || 'Skilled Trade'} ·{' '}
                      {p.district || 'Sri Lanka'} · Moderation: <strong>{p.moderation_status}</strong>
                    </p>
                    {p.summary && <p className="mt-0.5 line-clamp-1 text-blu-inkMuted">{p.summary}</p>}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/projects/${p.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded-full border border-blu-borderStrong bg-white px-3 py-1.5 font-semibold text-blu-electric"
                  >
                    View <ExternalLink className="h-3 w-3" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => (editingId === p.id ? setEditingId(null) : startEdit(p))}
                    className="inline-flex items-center gap-1 rounded-full border border-blu-borderStrong bg-white px-3 py-1.5 font-semibold text-blu-ink hover:border-blu-ink"
                  >
                    <Edit3 className="h-3 w-3" /> Edit
                  </button>
                  {p.moderation_status !== 'hidden' ? (
                    <button
                      type="button"
                      disabled={mutatingKey === `proj-${p.id}`}
                      onClick={() => moderateProject(p.id, 'hide')}
                      className="rounded-full bg-amber-600 px-3 py-1.5 font-semibold text-white"
                    >
                      Hide
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={mutatingKey === `proj-${p.id}`}
                      onClick={() => moderateProject(p.id, 'restore')}
                      className="rounded-full bg-emerald-600 px-3 py-1.5 font-semibold text-white"
                    >
                      Restore
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={mutatingKey === `proj-del-${p.id}`}
                    onClick={() => deleteProject(p)}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>

              {editingId === p.id && (
                <form
                  onSubmit={(e) => saveEdit(e, p.id)}
                  className="mt-3 grid gap-3 rounded-xl border border-blu-border bg-blu-warm p-4 sm:grid-cols-3"
                >
                  <label className="block sm:col-span-2">
                    <span className="font-semibold text-blu-ink">Project Title</span>
                    <input
                      type="text"
                      required
                      value={editProj.title}
                      onChange={(e) => setEditProj((prev) => ({ ...prev, title: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">District</span>
                    <input
                      type="text"
                      value={editProj.district}
                      onChange={(e) => setEditProj((prev) => ({ ...prev, district: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="font-semibold text-blu-ink">Description</span>
                    <textarea
                      rows={2}
                      value={editProj.description}
                      onChange={(e) => setEditProj((prev) => ({ ...prev, description: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Completed Year</span>
                    <input
                      type="number"
                      min={1970}
                      max={2035}
                      value={editProj.completed_year}
                      onChange={(e) => setEditProj((prev) => ({ ...prev, completed_year: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-3">
                    <label className="inline-flex items-center gap-2 font-semibold text-blu-ink">
                      <input
                        type="checkbox"
                        checked={editProj.is_published}
                        onChange={(e) => setEditProj((prev) => ({ ...prev, is_published: e.target.checked }))}
                      />
                      Published
                    </label>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={mutatingKey === `proj-edit-${p.id}`}
                        className="rounded-full bg-blu-electric px-4 py-1.5 font-semibold text-white"
                      >
                        Save Project
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-full border border-blu-borderStrong bg-white px-3.5 py-1.5 font-semibold text-blu-ink"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. TRADE TOOLKIT PUBLISHING & USAGE
// ---------------------------------------------------------------------------

export function AdminToolsPanel({
  tools,
  mutatingKey,
  runMutation,
  setFlash,
}: {
  tools: AdminToolRow[];
  mutatingKey: string | null;
  runMutation: (key: string, fn: () => Promise<void>) => Promise<void>;
  setFlash: (msg: string) => void;
}) {
  async function toggleTool(tool: AdminToolRow) {
    const next = !tool.is_published;
    await runMutation(`tool-${tool.slug}`, async () => {
      await apiFetch(`/api/v1/admin/tools/${tool.slug}`, {
        method: 'PATCH',
        body: JSON.stringify({ is_published: next }),
      });
      setFlash(`${tool.name} is now ${next ? 'Published on /tools' : 'Hidden from /tools'}.`);
    });
  }

  return (
    <div className="rounded-2xl border border-blu-border bg-white p-6">
      <h2 className="font-display text-base font-bold text-blu-ink">
        Blu Trade Toolkit Publishing &amp; Saved Usage ({tools.length} Tools)
      </h2>
      <p className="mt-0.5 text-xs text-blu-inkSecondary">
        Publish or hide individual Trade Toolkit utilities live on blu.lk/tools and monitor real
        saved-document counts.
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <div
            key={tool.slug}
            className="flex flex-col justify-between rounded-2xl border border-blu-border bg-blu-warm/50 p-4 text-xs"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase text-blu-inkSecondary">
                  {tool.group}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                    tool.is_published
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {tool.is_published ? 'Published' : 'Hidden'}
                </span>
              </div>
              <p className="mt-2.5 font-display text-sm font-bold text-blu-ink">{tool.name}</p>
              <p className="mt-1 text-[11px] text-blu-inkSecondary">
                {tool.saved_items_count} saved cloud{' '}
                {tool.saved_items_count === 1 ? 'record' : 'records'}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-blu-border pt-3">
              <Link
                href={tool.url}
                target="_blank"
                className="inline-flex items-center gap-1 font-semibold text-blu-electric hover:underline"
              >
                Open <ExternalLink className="h-3 w-3" />
              </Link>
              <button
                type="button"
                disabled={mutatingKey === `tool-${tool.slug}`}
                onClick={() => toggleTool(tool)}
                className={`rounded-full px-3.5 py-1.5 font-semibold transition ${
                  tool.is_published
                    ? 'border border-blu-borderStrong bg-white text-blu-ink hover:border-rose-500 hover:text-rose-600'
                    : 'bg-blu-electric text-white hover:bg-blu-electricHover'
                }`}
              >
                {tool.is_published ? 'Hide Tool' : 'Publish Tool'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 5. NEWSLETTER SUBSCRIBERS & CONTACT INBOX
// ---------------------------------------------------------------------------

export function AdminAudiencePanel({
  subscribers,
  contacts,
  mutatingKey,
  runMutation,
  setFlash,
  onOpenNewsletter,
}: {
  subscribers: AdminSubscriberRow[];
  contacts: AdminContactRow[];
  mutatingKey: string | null;
  runMutation: (key: string, fn: () => Promise<void>) => Promise<void>;
  setFlash: (msg: string) => void;
  onOpenNewsletter?: () => void;
}) {
  const [subTab, setSubTab] = useState<'contacts' | 'subscribers'>('contacts');

  function exportSubscribersCsv() {
    const lines = [
      'Email,Source,Status,Subscribed At',
      ...subscribers.map(
        (s) =>
          `"${s.email.replace(/"/g, '""')}","${s.source || 'footer'}","${s.status}","${s.created_at || ''}"`
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'blu-newsletter-subscribers.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function updateContactStatus(id: number, status: 'read' | 'resolved') {
    await runMutation(`contact-${id}`, async () => {
      await apiFetch(`/api/v1/admin/contact-messages/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setFlash(`Contact message #${id} marked ${status}.`);
    });
  }

  async function removeSubscriber(id: number) {
    await runMutation(`sub-${id}`, async () => {
      await apiFetch(`/api/v1/admin/subscribers/${id}`, { method: 'DELETE' });
      setFlash('Subscriber removed.');
    });
  }

  async function deleteContactMessage(id: number) {
    if (typeof window !== 'undefined' && !window.confirm(`Delete contact message #${id}?`)) return;
    await runMutation(`contact-del-${id}`, async () => {
      await apiFetch(`/api/v1/admin/contact-messages/${id}`, { method: 'DELETE' });
      setFlash(`Contact message #${id} deleted.`);
    });
  }

  return (
    <div className="rounded-2xl border border-blu-border bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-blu-border bg-blu-warm p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setSubTab('contacts')}
            className={`rounded-full px-4 py-1.5 ${
              subTab === 'contacts' ? 'bg-blu-charcoal text-white' : 'text-blu-inkSecondary'
            }`}
          >
            Contact Inbox ({contacts.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('subscribers')}
            className={`rounded-full px-4 py-1.5 ${
              subTab === 'subscribers' ? 'bg-blu-charcoal text-white' : 'text-blu-inkSecondary'
            }`}
          >
            Newsletter Subscribers ({subscribers.length})
          </button>
        </div>

        {subTab === 'subscribers' && (
          <div className="flex flex-wrap items-center gap-2">
            {onOpenNewsletter && (
              <button
                type="button"
                onClick={onOpenNewsletter}
                className="inline-flex items-center gap-1.5 rounded-full bg-blu-electric px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electricHover"
              >
                Open Newsletter Studio →
              </button>
            )}
            {subscribers.length > 0 && (
              <button
                type="button"
                onClick={exportSubscribersCsv}
                className="inline-flex items-center gap-1.5 rounded-full bg-blu-charcoal px-4 py-2 text-xs font-semibold text-white hover:bg-blu-electric"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
            )}
          </div>
        )}
      </div>

      {subTab === 'contacts' ? (
        <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
          {contacts.length === 0 ? (
            <p className="py-8 text-center text-blu-inkMuted">
              No inbound /contact messages recorded yet.
            </p>
          ) : (
            contacts.map((c) => (
              <div key={c.id} className="flex flex-col justify-between gap-3 py-4 lg:flex-row">
                <div className="max-w-2xl space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-blu-ink">
                      {c.subject || 'General Inquiry'}
                    </p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        c.status === 'resolved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : c.status === 'read'
                            ? 'bg-sky-100 text-sky-800'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                  <p className="text-blu-inkSecondary">
                    From <strong>{[c.first_name, c.last_name].filter(Boolean).join(' ')}</strong> ·{' '}
                    <a href={`mailto:${c.email}`} className="text-blu-electric hover:underline">
                      {c.email}
                    </a>
                    {c.phone_no ? ` · ${c.phone_no}` : ''}
                  </p>
                  <p className="whitespace-pre-line text-blu-charcoal3">{c.user_message}</p>
                </div>
                <div className="flex flex-wrap items-start gap-2">
                  <a
                    href={`mailto:${c.email}?subject=${encodeURIComponent(`Re: ${c.subject || 'Blu Sri Lanka Support'}`)}`}
                    className="inline-flex items-center gap-1 rounded-full border border-blu-borderStrong bg-white px-3 py-1.5 font-semibold text-blu-electric"
                  >
                    <Mail className="h-3 w-3" /> Reply
                  </a>
                  {c.status === 'new' && (
                    <button
                      type="button"
                      disabled={mutatingKey === `contact-${c.id}`}
                      onClick={() => updateContactStatus(c.id, 'read')}
                      className="rounded-full border border-blu-borderStrong bg-white px-3 py-1.5 font-semibold text-blu-ink"
                    >
                      Mark Read
                    </button>
                  )}
                  {c.status !== 'resolved' && (
                    <button
                      type="button"
                      disabled={mutatingKey === `contact-${c.id}`}
                      onClick={() => updateContactStatus(c.id, 'resolved')}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 font-semibold text-white"
                    >
                      <CheckCircle2 className="h-3 w-3" /> Resolve
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={mutatingKey === `contact-del-${c.id}`}
                    onClick={() => deleteContactMessage(c.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
          {subscribers.length === 0 ? (
            <p className="py-8 text-center text-blu-inkMuted">
              No newsletter subscribers captured yet.
            </p>
          ) : (
            subscribers.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-bold text-blu-ink">{s.email}</p>
                  <p className="text-[11px] text-blu-inkSecondary">
                    Source: {s.source || 'footer'} · Status: {s.status}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={mutatingKey === `sub-${s.id}`}
                  onClick={() => removeSubscriber(s.id)}
                  className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 font-semibold text-rose-700"
                >
                  <Trash2 className="h-3 w-3" /> Remove
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 6. TRADE CATEGORIES & SKILLS TAXONOMY MANAGER
// ---------------------------------------------------------------------------

export function AdminTaxonomyPanel({
  categories,
  skills,
  mutatingKey,
  runMutation,
  setFlash,
}: {
  categories: AdminTradeCategoryRow[];
  skills: AdminSkillRow[];
  mutatingKey: string | null;
  runMutation: (key: string, fn: () => Promise<void>) => Promise<void>;
  setFlash: (msg: string) => void;
}) {
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catTier, setCatTier] = useState('2');
  const [editingCatId, setEditingCatId] = useState<number | null>(null);
  const [editCat, setEditCat] = useState({ name_en: '', description_en: '', tier: '2' });
  const [skillName, setSkillName] = useState('');
  const [skillCatId, setSkillCatId] = useState('');
  const [editingSkillId, setEditingSkillId] = useState<number | null>(null);
  const [editSkillName, setEditSkillName] = useState('');

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    await runMutation('tax-cat-add', async () => {
      await apiFetch('/api/v1/admin/trade-categories', {
        method: 'POST',
        body: JSON.stringify({
          name_en: catName.trim(),
          description_en: catDesc.trim() || null,
          tier: Number(catTier),
        }),
      });
      setFlash(`Trade category "${catName.trim()}" created.`);
      setCatName('');
      setCatDesc('');
    });
  }

  async function saveCategoryEdit(e: React.FormEvent, id: number) {
    e.preventDefault();
    await runMutation(`tax-cat-edit-${id}`, async () => {
      await apiFetch(`/api/v1/admin/trade-categories/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name_en: editCat.name_en.trim(),
          description_en: editCat.description_en.trim() || null,
          tier: Number(editCat.tier),
        }),
      });
      setFlash(`Trade category #${id} updated.`);
      setEditingCatId(null);
    });
  }

  async function toggleCategory(c: AdminTradeCategoryRow) {
    const next = !Boolean(c.is_active);
    await runMutation(`tax-cat-${c.id}`, async () => {
      await apiFetch(`/api/v1/admin/trade-categories/${c.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ is_active: next }),
      });
      setFlash(`Category "${c.name_en}" ${next ? 'activated' : 'hidden'}.`);
    });
  }

  async function deleteCategory(c: AdminTradeCategoryRow) {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(`Delete trade category "${c.name_en}"? (Categories in use by profiles or jobs must be hidden instead.)`)
    ) {
      return;
    }
    await runMutation(`tax-cat-del-${c.id}`, async () => {
      await apiFetch(`/api/v1/admin/trade-categories/${c.id}`, { method: 'DELETE' });
      setFlash(`Trade category "${c.name_en}" deleted.`);
    });
  }

  async function addSkill(e: React.FormEvent) {
    e.preventDefault();
    await runMutation('tax-skill-add', async () => {
      await apiFetch('/api/v1/admin/skills', {
        method: 'POST',
        body: JSON.stringify({
          name_en: skillName.trim(),
          trade_category_id: skillCatId ? Number(skillCatId) : null,
        }),
      });
      setFlash(`Skill "${skillName.trim()}" added.`);
      setSkillName('');
    });
  }

  async function saveSkillEdit(id: number) {
    if (!editSkillName.trim()) return;
    await runMutation(`tax-skill-edit-${id}`, async () => {
      await apiFetch(`/api/v1/admin/skills/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ name_en: editSkillName.trim() }),
      });
      setFlash(`Skill #${id} renamed.`);
      setEditingSkillId(null);
    });
  }

  async function toggleSkill(s: AdminSkillRow) {
    const next = !Boolean(s.is_active);
    await runMutation(`tax-skill-${s.id}`, async () => {
      await apiFetch(`/api/v1/admin/skills/${s.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ is_active: next }),
      });
      setFlash(`Skill "${s.name_en}" ${next ? 'enabled' : 'disabled'}.`);
    });
  }

  async function deleteSkill(s: AdminSkillRow) {
    if (typeof window !== 'undefined' && !window.confirm(`Delete skill "${s.name_en}" permanently?`)) {
      return;
    }
    await runMutation(`tax-skill-del-${s.id}`, async () => {
      await apiFetch(`/api/v1/admin/skills/${s.id}`, { method: 'DELETE' });
      setFlash(`Skill "${s.name_en}" deleted.`);
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Trade Categories */}
      <div className="rounded-2xl border border-blu-border bg-white p-6 text-xs lg:col-span-7">
        <h2 className="font-display text-base font-bold text-blu-ink">
          Trade Categories ({categories.length})
        </h2>
        <form onSubmit={addCategory} className="mt-4 grid gap-2.5 rounded-xl bg-blu-warm p-4 sm:grid-cols-12">
          <input
            type="text"
            required
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            placeholder="New trade category name..."
            className="rounded-lg border border-blu-borderStrong bg-white px-3 py-2 sm:col-span-5"
          />
          <input
            type="text"
            value={catDesc}
            onChange={(e) => setCatDesc(e.target.value)}
            placeholder="Short description..."
            className="rounded-lg border border-blu-borderStrong bg-white px-3 py-2 sm:col-span-4"
          />
          <select
            value={catTier}
            onChange={(e) => setCatTier(e.target.value)}
            className="rounded-lg border border-blu-borderStrong bg-white px-2.5 py-2 sm:col-span-3"
          >
            <option value="1">Tier 1 (Priority)</option>
            <option value="2">Tier 2</option>
            <option value="3">Tier 3</option>
          </select>
          <button
            type="submit"
            disabled={mutatingKey === 'tax-cat-add'}
            className="rounded-full bg-blu-electric px-4 py-2 font-semibold text-white sm:col-span-4"
          >
            + Add Category
          </button>
        </form>

        <div className="mt-4 divide-y divide-blu-iceSubtle">
          {categories.map((c) => {
            const active = Boolean(c.is_active);
            return (
              <div key={c.id} className="py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-blu-ink">
                      {c.name_en}{' '}
                      <span className="font-normal text-blu-inkSecondary">(Tier {c.tier})</span>
                    </p>
                    {c.description_en && (
                      <p className="line-clamp-1 text-[11px] text-blu-inkMuted">{c.description_en}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (editingCatId === c.id) {
                          setEditingCatId(null);
                        } else {
                          setEditingCatId(c.id);
                          setEditCat({
                            name_en: c.name_en,
                            description_en: c.description_en || '',
                            tier: String(c.tier),
                          });
                        }
                      }}
                      className="rounded-full border border-blu-borderStrong bg-white px-2.5 py-1 font-semibold text-blu-ink"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={mutatingKey === `tax-cat-${c.id}`}
                      onClick={() => toggleCategory(c)}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-semibold ${
                        active
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-rose-50 hover:text-rose-700'
                          : 'bg-rose-50 text-rose-700 hover:bg-emerald-50 hover:text-emerald-700'
                      }`}
                    >
                      {active ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                      {active ? 'Active' : 'Hidden'}
                    </button>
                    <button
                      type="button"
                      disabled={mutatingKey === `tax-cat-del-${c.id}`}
                      onClick={() => deleteCategory(c)}
                      className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 font-semibold text-rose-700 hover:bg-rose-100"
                      aria-label={`Delete ${c.name_en}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                {editingCatId === c.id && (
                  <form
                    onSubmit={(e) => saveCategoryEdit(e, c.id)}
                    className="mt-2 grid gap-2 rounded-xl bg-blu-warm p-3 sm:grid-cols-12"
                  >
                    <input
                      type="text"
                      required
                      value={editCat.name_en}
                      onChange={(e) => setEditCat((p) => ({ ...p, name_en: e.target.value }))}
                      className="rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5 sm:col-span-5"
                    />
                    <input
                      type="text"
                      value={editCat.description_en}
                      onChange={(e) => setEditCat((p) => ({ ...p, description_en: e.target.value }))}
                      placeholder="Description"
                      className="rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5 sm:col-span-5"
                    />
                    <select
                      value={editCat.tier}
                      onChange={(e) => setEditCat((p) => ({ ...p, tier: e.target.value }))}
                      className="rounded-lg border border-blu-borderStrong bg-white px-2 py-1.5 sm:col-span-2"
                    >
                      <option value="1">T1</option>
                      <option value="2">T2</option>
                      <option value="3">T3</option>
                    </select>
                    <div className="flex gap-2 sm:col-span-12">
                      <button
                        type="submit"
                        disabled={mutatingKey === `tax-cat-edit-${c.id}`}
                        className="rounded-full bg-blu-electric px-3.5 py-1 font-semibold text-white"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingCatId(null)}
                        className="rounded-full border border-blu-borderStrong bg-white px-3 py-1 font-semibold"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Skills */}
      <div className="rounded-2xl border border-blu-border bg-white p-6 text-xs lg:col-span-5">
        <h2 className="font-display text-base font-bold text-blu-ink">
          Verified Trade Skills ({skills.length})
        </h2>
        <form onSubmit={addSkill} className="mt-4 space-y-2.5 rounded-xl bg-blu-warm p-4">
          <input
            type="text"
            required
            value={skillName}
            onChange={(e) => setSkillName(e.target.value)}
            placeholder="New skill (e.g. VRF Commissioning)..."
            className="w-full rounded-lg border border-blu-borderStrong bg-white px-3 py-2"
          />
          <select
            value={skillCatId}
            onChange={(e) => setSkillCatId(e.target.value)}
            className="w-full rounded-lg border border-blu-borderStrong bg-white px-3 py-2"
          >
            <option value="">General / All Trades</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name_en}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={mutatingKey === 'tax-skill-add'}
            className="rounded-full bg-blu-charcoal px-4 py-2 font-semibold text-white hover:bg-blu-electric"
          >
            + Add Skill
          </button>
        </form>

        <div className="mt-4 max-h-[460px] divide-y divide-blu-iceSubtle overflow-y-auto">
          {skills.map((s) => {
            const active = Boolean(s.is_active);
            return (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                {editingSkillId === s.id ? (
                  <div className="flex w-full items-center gap-1.5">
                    <input
                      type="text"
                      value={editSkillName}
                      onChange={(e) => setEditSkillName(e.target.value)}
                      className="flex-1 rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => saveSkillEdit(s.id)}
                      className="rounded-full bg-blu-electric px-2.5 py-1 font-semibold text-white"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingSkillId(null)}
                      className="rounded-full border border-blu-borderStrong px-2 py-1 font-semibold"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={mutatingKey === `tax-skill-${s.id}`}
                      onClick={() => toggleSkill(s)}
                      className={`text-left font-semibold ${
                        active ? 'text-blu-ink' : 'text-rose-600 line-through'
                      }`}
                    >
                      {s.name_en}
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSkillId(s.id);
                          setEditSkillName(s.name_en);
                        }}
                        className="rounded-full border border-blu-borderStrong bg-white px-2 py-0.5 text-[11px] font-semibold text-blu-ink"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={mutatingKey === `tax-skill-del-${s.id}`}
                        onClick={() => deleteSkill(s)}
                        className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                        aria-label={`Delete ${s.name_en}`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 7. BLU MATCH REQUESTS
// ---------------------------------------------------------------------------

type AdminMatchRow = ClientMatchJob & { id: number; is_guest: boolean };

const MATCH_STATUSES = [
  ['', 'All statuses'],
  ['open', 'Open'],
  ['matched_full', 'All places filled'],
  ['completed', 'Completed'],
  ['closed', 'Closed'],
  ['moderated_hidden', 'Hidden'],
];

export function AdminMatchRequestsPanel({
  mutatingKey,
  runMutation,
  setFlash,
  reviewNote,
}: {
  mutatingKey: string | null;
  runMutation: (key: string, fn: () => Promise<void>) => Promise<void>;
  setFlash: (msg: string) => void;
  reviewNote: string;
}) {
  const [rows, setRows] = useState<AdminMatchRow[] | null>(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [district, setDistrict] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editMatch, setEditMatch] = useState({
    title: '',
    description: '',
    district: 'Colombo',
    area: '',
    urgency: 'this_week',
    status: 'open',
  });

  const load = useCallback(() => {
    const query = new URLSearchParams(Object.entries({ status, district }).filter(([, v]) => v));
    let current = true;
    setError('');
    apiFetch<{ data: AdminMatchRow[] }>(`/api/v1/admin/match-requests?${query}`).then(
      (res) => {
        if (current) setRows(res.data);
      },
      (e) => {
        if (current) setError(e instanceof Error ? e.message : 'Unable to load match requests.');
      }
    );
    return () => {
      current = false;
    };
  }, [status, district]);
  useEffect(load, [load]);

  function startEdit(row: AdminMatchRow) {
    setEditingId(row.id);
    setEditMatch({
      title: row.title,
      description: row.description || '',
      district: row.district || 'Colombo',
      area: row.area || '',
      urgency: row.urgency || 'this_week',
      status: row.status || 'open',
    });
  }

  async function saveMatchEdit(e: React.FormEvent, row: AdminMatchRow) {
    e.preventDefault();
    await runMutation(`match-edit-${row.id}`, async () => {
      await apiFetch(`/api/v1/admin/match-requests/${row.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: editMatch.title.trim(),
          description: editMatch.description.trim() || null,
          district: editMatch.district,
          area: editMatch.area.trim() || null,
          urgency: editMatch.urgency,
          status: editMatch.status,
          reason: reviewNote.trim() || undefined,
        }),
      });
      setFlash(`${row.reference_code} updated.`);
      setEditingId(null);
      load();
    });
  }

  async function deleteMatch(row: AdminMatchRow) {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(`Permanently delete Blu Match request ${row.reference_code} ("${row.title}")?`)
    ) {
      return;
    }
    await runMutation(`match-del-${row.id}`, async () => {
      await apiFetch(`/api/v1/admin/match-requests/${row.id}`, {
        method: 'DELETE',
        body: JSON.stringify({ reason: reviewNote.trim() || undefined }),
      });
      setFlash(`${row.reference_code} permanently deleted.`);
      if (editingId === row.id) setEditingId(null);
      load();
    });
  }

  async function moderate(row: AdminMatchRow) {
    const hide = row.status !== 'moderated_hidden';
    await runMutation(`match-${row.id}`, async () => {
      await apiFetch(`/api/v1/admin/match-requests/${row.id}/moderate`, {
        method: 'PATCH',
        body: JSON.stringify({ status: hide ? 'moderated_hidden' : 'open', reason: reviewNote.trim() || undefined }),
      });
      setFlash(`${row.reference_code} ${hide ? 'hidden' : 'restored'}.`);
      load();
    });
  }

  return (
    <div className="rounded-2xl border border-blu-border bg-white p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-bold text-blu-ink">Blu Match Requests</h2>
          <p className="mt-0.5 text-xs text-blu-inkSecondary">Newest 100 jobs. Hiding one also locks the client&apos;s number again for matched pros.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className="blu-pill-select">
            {MATCH_STATUSES.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <select aria-label="Filter by district" value={district} onChange={(e) => setDistrict(e.target.value)} className="blu-pill-select">
            <option value="">All districts</option>
            {SRI_LANKA_DISTRICTS_GEO.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      {error && <p className="mt-4 text-xs font-semibold text-rose-700">{error}</p>}
      <div className="mt-4 divide-y divide-blu-iceSubtle text-xs">
        {rows?.length === 0 && <p className="py-8 text-center text-blu-inkMuted">No match requests found.</p>}
        {rows?.map((row) => {
          const hidden = row.status === 'moderated_hidden';
          return (
            <div key={row.id} className="py-3.5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex min-w-0 flex-1 basis-72 items-start gap-3">
                  {row.photo_url && (
                    <img src={row.photo_url} alt="" className="h-14 w-20 shrink-0 rounded-xl border border-blu-border object-cover" />
                  )}
                  <div className="min-w-0">
                    <p className="break-words font-bold text-blu-ink">{row.title}</p>
                    <p className="text-blu-inkSecondary">
                      {row.reference_code} · {row.trade_category?.name || 'Skilled Trade'} · {row.district} ·{' '}
                      {row.matches_count}/{row.max_matches} matched ·{' '}
                      <strong>{MATCH_STATUSES.find(([value]) => value === row.status)?.[1]}</strong>
                      {row.is_expired && ' · Expired'}
                    </p>
                    <p className="text-blu-inkSecondary">
                      {row.client_name} · {row.client_whatsapp} · {row.is_guest ? 'Guest' : 'Member'}
                    </p>
                    {row.description && <p className="mt-0.5 line-clamp-2 break-words text-blu-inkMuted">{row.description}</p>}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => (editingId === row.id ? setEditingId(null) : startEdit(row))}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-blu-borderStrong bg-white px-3.5 font-semibold text-blu-ink hover:border-blu-ink"
                  >
                    <Edit3 className="h-3 w-3" /> Edit
                  </button>
                  <button
                    type="button"
                    disabled={mutatingKey === `match-${row.id}`}
                    onClick={() => moderate(row)}
                    className={`min-h-[38px] rounded-full px-4 font-semibold text-white disabled:opacity-60 ${hidden ? 'bg-emerald-700' : 'bg-amber-600'}`}
                  >
                    {hidden ? 'Restore' : 'Hide'}
                  </button>
                  <button
                    type="button"
                    disabled={mutatingKey === `match-del-${row.id}`}
                    onClick={() => deleteMatch(row)}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3.5 font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>
              {editingId === row.id && (
                <form
                  onSubmit={(e) => saveMatchEdit(e, row)}
                  className="mt-3 grid gap-3 rounded-xl border border-blu-border bg-blu-warm p-4 sm:grid-cols-3"
                >
                  <label className="block sm:col-span-2">
                    <span className="font-semibold text-blu-ink">Job Title</span>
                    <input
                      type="text"
                      required
                      value={editMatch.title}
                      onChange={(e) => setEditMatch((p) => ({ ...p, title: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">District</span>
                    <select
                      value={editMatch.district}
                      onChange={(e) => setEditMatch((p) => ({ ...p, district: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    >
                      {SRI_LANKA_DISTRICTS_GEO.map((d) => (
                        <option key={d.name} value={d.name}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Area / Town</span>
                    <input
                      type="text"
                      value={editMatch.area}
                      onChange={(e) => setEditMatch((p) => ({ ...p, area: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Urgency</span>
                    <select
                      value={editMatch.urgency}
                      onChange={(e) => setEditMatch((p) => ({ ...p, urgency: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    >
                      <option value="urgent">Urgent</option>
                      <option value="this_week">This Week</option>
                      <option value="flexible">Flexible</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="font-semibold text-blu-ink">Status</span>
                    <select
                      value={editMatch.status}
                      onChange={(e) => setEditMatch((p) => ({ ...p, status: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    >
                      {MATCH_STATUSES.filter(([v]) => v !== '').map(([v, label]) => (
                        <option key={v} value={v}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block sm:col-span-3">
                    <span className="font-semibold text-blu-ink">Description</span>
                    <textarea
                      rows={2}
                      value={editMatch.description}
                      onChange={(e) => setEditMatch((p) => ({ ...p, description: e.target.value }))}
                      className="mt-1 w-full rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5"
                    />
                  </label>
                  <div className="flex gap-2 sm:col-span-3">
                    <button
                      type="submit"
                      disabled={mutatingKey === `match-edit-${row.id}`}
                      className="rounded-full bg-blu-electric px-4 py-1.5 font-semibold text-white"
                    >
                      Save Request
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-full border border-blu-borderStrong bg-white px-3.5 py-1.5 font-semibold text-blu-ink"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
