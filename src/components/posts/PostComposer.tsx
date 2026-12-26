'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { useAuth } from '@/lib/auth';
import { useT } from '@/lib/i18n';
import { PostAvatar } from '@/components/posts/PostAvatar';
import { UpdateForm } from '@/components/posts/UpdateForm';
import type { WorkPost, WorkPostKind } from '@/types/pro';

// The article editor is large, so it is only downloaded by people who open it.
const ArticleForm = dynamic(() => import('@/components/posts/ArticleForm').then((m) => m.ArticleForm), { ssr: false });

export function PostComposer({
  onPosted,
  asTeam = false,
}: {
  onPosted: (post: WorkPost) => void;
  /** Administrators can post publicly as the Blu team without a worker profile. */
  asTeam?: boolean;
}) {
  const tx = useT();
  const { user } = useAuth();
  const [kind, setKind] = useState<WorkPostKind>('update');
  const [articleOpened, setArticleOpened] = useState(false);
  if (!user) return null;

  const trade = asTeam ? null : (user.professional_profile?.primary_category_id ?? null);
  const draftKey = `blu-draft-${user.id}${asTeam ? '-team' : ''}`;
  const kinds: [WorkPostKind, string][] = [
    ['update', tx('Update')],
    ['before_after', tx('Before and after')],
    ['article', tx('Blog')],
  ];

  return (
    <section aria-label={tx('New post')} className="rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <PostAvatar name={asTeam ? 'Blu' : user.display_name || 'Blu'} url={asTeam ? null : user.professional_profile?.avatar_url} />
        <div className="min-w-0">
          <h2 className="font-display text-base font-bold text-[#111318]">{asTeam ? tx('Post as Blu') : tx('Share your work')}</h2>
          <div className="mt-1 flex flex-wrap gap-1">
            {kinds.map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={kind === id}
                onClick={() => {
                  setKind(id);
                  if (id === 'article') setArticleOpened(true);
                }}
                className={`min-h-[32px] rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  kind === id ? 'bg-[#111318] text-white' : 'bg-[#F3F4F6] text-[#374151] hover:bg-[#E5E7EB]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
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
    </section>
  );
}
