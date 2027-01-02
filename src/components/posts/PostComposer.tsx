'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Columns2, ImagePlus, PenLine, X } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useT } from '@/lib/i18n';
import { readDraft } from '@/lib/post-helpers';
import { PostAvatar } from '@/components/posts/PostAvatar';
import { UpdateForm } from '@/components/posts/UpdateForm';
import type { WorkPost, WorkPostKind } from '@/types/pro';

// The article editor is large, so it is only downloaded by people who open it.
const ArticleForm = dynamic(() => import('@/components/posts/ArticleForm').then((m) => m.ArticleForm), { ssr: false });

export function PostComposer({
  onPosted,
  asTeam = false,
  startClosed = false,
}: {
  onPosted: (post: WorkPost) => void;
  /** Administrators can post publicly as the Blu team without a worker profile. */
  asTeam?: boolean;
  /** Shows one line until it is used, so the posts below stay in view. */
  startClosed?: boolean;
}) {
  const tx = useT();
  const { user } = useAuth();
  const [kind, setKind] = useState<WorkPostKind>('update');
  const [articleOpened, setArticleOpened] = useState(false);
  const [open, setOpen] = useState(!startClosed);
  const [used, setUsed] = useState(!startClosed);
  const form = useRef<HTMLDivElement>(null);
  const draftKey = `blu-draft-${user?.id}${asTeam ? '-team' : ''}`;

  // Unfinished writing should be seen, not hidden behind the closed box.
  useEffect(() => {
    if (!startClosed || !readDraft(draftKey)) return;
    setUsed(true);
    setOpen(true);
  }, [startClosed, draftKey]);
  if (!user) return null;

  function choose(id: WorkPostKind) {
    setKind(id);
    if (id === 'article') setArticleOpened(true);
  }

  function start(id: WorkPostKind) {
    choose(id);
    setUsed(true);
    setOpen(true);
    requestAnimationFrame(() => form.current?.querySelector<HTMLTextAreaElement>('div:not([hidden]) > form textarea')?.focus());
  }

  const trade = asTeam ? null : (user.professional_profile?.primary_category_id ?? null);
  const kinds: [WorkPostKind, string][] = [
    ['update', tx('Update')],
    ['before_after', tx('Before and after')],
    ['article', tx('Blog')],
  ];

  const avatar = (
    <PostAvatar name={user.display_name || 'Blu'} url={user.professional_profile?.avatar_url} team={asTeam} />
  );
  const shortcut =
    'flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-center text-xs font-semibold text-blu-inkSecondary hover:bg-blu-iceSubtle sm:flex-row sm:gap-2 sm:text-sm';

  return (
    <section aria-label={tx('New post')} className="blu-bento-card overflow-hidden">
      {!open && (
        <div className="p-4 sm:p-5">
          <div className="flex items-center gap-3">
            {avatar}
            <button
              type="button"
              onClick={() => start('update')}
              className="min-h-[48px] min-w-0 flex-1 rounded-full border border-blu-borderStrong bg-blu-warm px-5 py-2 text-left text-sm font-medium leading-snug text-blu-inkSecondary transition-colors hover:border-blu-electric hover:bg-white sm:text-[15px]"
            >
              {tx('Share a work update, before & after, or field guide…')}
            </button>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-1.5 border-t border-blu-border/60 pt-2.5">
            <button type="button" onClick={() => start('update')} className={shortcut}>
              <ImagePlus className="h-4 w-4 text-blu-electric" aria-hidden="true" />
              {tx('Work Update')}
            </button>
            <button type="button" onClick={() => start('before_after')} className={shortcut}>
              <Columns2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              {tx('Before & After')}
            </button>
            <button type="button" onClick={() => start('article')} className={shortcut}>
              <PenLine className="h-4 w-4 text-amber-600" aria-hidden="true" />
              {tx('Field Blog')}
            </button>
          </div>
        </div>
      )}
      {/* Closing keeps the form in place, so nothing written is lost. */}
      {used && (
      <div ref={form} hidden={!open} className="p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        {avatar}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-base font-bold text-blu-ink">
              {tx('Share your work')}
            </h2>
            {asTeam && (
              <span className="rounded-full bg-blu-ice px-2.5 py-0.5 text-[11px] font-bold text-blu-electric">
                {tx('BLU Editorial')}
              </span>
            )}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {kinds.map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={kind === id}
                onClick={() => choose(id)}
                className={`min-h-[32px] rounded-full px-3 py-1.5 text-xs font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.97] ${
                  kind === id ? 'bg-blu-charcoal text-white' : 'bg-blu-warm text-blu-inkSecondary hover:bg-blu-border'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {startClosed && (
          <button type="button" onClick={() => setOpen(false)} aria-label={tx('Close')} className="self-start rounded-full p-2.5 text-blu-inkMuted hover:bg-blu-iceSubtle hover:text-blu-ink">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Both stay mounted, so switching never loses what was written. */}
      <div hidden={kind === 'article'}>
        <UpdateForm compare={kind === 'before_after'} asTeam={asTeam} draftKey={draftKey} defaultCategoryId={trade} onPosted={onPosted} />
      </div>
      {articleOpened && (
        <div hidden={kind !== 'article'}>
          <ArticleForm asTeam={asTeam} draftKey={`${draftKey}-article`} defaultCategoryId={trade} onSaved={onPosted} />
        </div>
      )}
      </div>
      )}
    </section>
  );
}
