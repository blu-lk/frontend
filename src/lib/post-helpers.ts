import { compressImageForUpload } from '@/lib/cv-pdf';
import type { ArticleNode, WorkPostKind } from '@/types/pro';

/** The website's host refuses requests above 4.5 MB, so all photos together must stay below that. */
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

/** Shrinks photos until the whole post fits. Returns null when it cannot. */
export async function preparePhotos(files: File[]): Promise<File[] | null> {
  for (const edge of [1600, 1200, 900, 700]) {
    const ready = await Promise.all(files.map((file) => compressImageForUpload(file, edge)));
    if (ready.reduce((sum, file) => sum + file.size, 0) <= MAX_UPLOAD_BYTES) return ready;
  }
  return null;
}

export function readDraft<T>(key: string): T | null {
  try {
    const saved = window.localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : null;
  } catch {
    return null;
  }
}

/** Saves a draft in this browser, or removes it when there is nothing to keep. */
export function writeDraft(key: string, draft: unknown | null): boolean {
  try {
    if (draft === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

/** Rebuilds an article, replacing or dropping each photo. */
export function mapPhotos(node: ArticleNode, change: (photo: ArticleNode) => ArticleNode | null): ArticleNode {
  if (!node.content) return node;
  return {
    ...node,
    content: node.content
      .map((child) => (child.type === 'image' ? change(child) : mapPhotos(child, change)))
      .filter((child): child is ArticleNode => child !== null),
  };
}

export function articleText(node: ArticleNode): string {
  if (node.text) return node.text;
  const inner = (node.content || []).map(articleText).join('');
  return node.type === 'paragraph' || node.type === 'heading' ? `${inner}\n` : inner;
}

/** What someone chose to see on the Updates page. Empty means everything. */
export interface FeedFilters {
  q: string;
  kind: WorkPostKind | '';
  category: string;
}

function feedQuery({ q, kind, category }: FeedFilters): string {
  const query = new URLSearchParams();
  if (q) query.set('q', q);
  if (kind) query.set('kind', kind);
  if (category) query.set('category', category);
  const text = query.toString();
  return text ? `?${text}` : '';
}

export const feedHref = (filters: FeedFilters) => `/updates${feedQuery(filters)}`;
export const feedEndpoint = (filters: FeedFilters) => `/api/v1/posts${feedQuery(filters)}`;
