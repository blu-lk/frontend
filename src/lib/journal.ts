import { isPlaceholderAsset } from '@/lib/media';
import { resolveMediaUrl } from '@/lib/api';
import type { BluBlog } from '@/types/blu';

export type JournalTopic = 'electrical' | 'plumbing' | 'ac' | 'carpentry' | 'cleaning' | 'home' | 'workers' | 'guides';

/** `trade` is the professional directory page that helps a reader of this topic. */
export const JOURNAL_TOPICS: { id: JournalTopic; label: string; find: string; trade?: string }[] = [
  { id: 'electrical', label: 'Electrical', find: 'Find an electrician', trade: 'electrical-industrial-wiring' },
  { id: 'plumbing', label: 'Plumbing', find: 'Find a plumber', trade: 'plumbing-mep' },
  { id: 'ac', label: 'Air conditioning', find: 'Find an AC technician', trade: 'hvac-refrigeration' },
  { id: 'carpentry', label: 'Carpentry', find: 'Find a carpenter', trade: 'carpentry-joinery-aluminium' },
  { id: 'cleaning', label: 'Cleaning', find: 'Find a cleaner', trade: 'cleaning-hygiene-specialists' },
  { id: 'home', label: 'Home care', find: 'Browse Professionals' },
  { id: 'workers', label: 'For workers', find: 'Browse Professionals' },
  { id: 'guides', label: 'Other guides', find: 'Browse Professionals' },
];

const TRADE_WORDS: [JournalTopic, RegExp][] = [
  ['electrical', /electric|wiring|circuit/i],
  ['plumbing', /plumb|\bpipes?\b|\bleaks?\b/i],
  ['ac', /\bAC\b|air.?condition|hvac|refrigerat/i],
  ['carpentry', /carpent|furniture|woodwork/i],
  ['cleaning', /clean/i],
];

/** Articles have no category on the server, so the title decides. */
export function topicOf(title: string): JournalTopic {
  if (/worker|service business|quotation|\bnvq\b|career|portfolio/i.test(title)) return 'workers';
  const trades = TRADE_WORDS.filter(([, words]) => words.test(title));
  if (trades.length === 1) return trades[0][0];
  // An article about several trades is for the person looking after a home.
  if (trades.length > 1 || /home|house|apartment|repair|maintenance|moving/i.test(title)) return 'home';
  return 'guides';
}

export function topicInfo(id: JournalTopic) {
  return JOURNAL_TOPICS.find((topic) => topic.id === id) ?? JOURNAL_TOPICS[JOURNAL_TOPICS.length - 1];
}

const TITLE_PHOTOS: [RegExp, string][] = [
  [/monsoon|garden/i, 'home-garden'],
  [/apartment.*moving|moving.*apartment/i, 'home-bedroom'],
  [/repair visit/i, 'home-visit'],
  [/prices?\b/i, 'home-kitchen'],
  [/routine home maintenance/i, 'home-hallway'],
  [/renovation/i, 'cleaning-tools'],
  [/office/i, 'cleaning-team'],
  [/weekly/i, 'cleaning'],
  [/supports.*workers/i, 'worker-solar'],
];

const TOPIC_PHOTOS: Record<JournalTopic, string[]> = {
  electrical: ['electrical', 'electrical-2'],
  plumbing: ['plumbing'],
  ac: ['ac'],
  carpentry: ['carpentry'],
  cleaning: ['cleaning', 'cleaning-team', 'cleaning-tools'],
  home: ['home-garden', 'home-bedroom', 'home-hallway', 'home-kitchen', 'home-visit'],
  workers: ['worker', 'worker-solar'],
  guides: ['worker', 'home-visit'],
};

export interface JournalPhoto {
  src: string;
  small: string;
}

/** The uploaded photo, or one that fits the topic. The list and the article always agree. */
export function journalPhoto(blog: Pick<BluBlog, 'id' | 'title' | 'attchments'>): JournalPhoto {
  // The server sends this one picture for every article without a photo of its own.
  const own = blog.attchments?.find((url) => !isPlaceholderAsset(url) && !/blu-home-services-hero/i.test(url));
  const uploaded = resolveMediaUrl(own);
  if (uploaded) return { src: uploaded, small: uploaded };

  const pool = TOPIC_PHOTOS[topicOf(blog.title)];
  const name = TITLE_PHOTOS.find(([words]) => words.test(blog.title))?.[1] ?? pool[Math.abs(blog.id) % pool.length];
  return { src: `/images/journal/${name}.webp`, small: `/images/journal/${name}-s.webp` };
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', hellip: '…' };

export function plainText(html?: string | null): string {
  return (html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d{1,6});/g, (whole, code) => (Number(code) <= 0x10ffff ? String.fromCodePoint(Number(code)) : whole))
    .replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name.toLowerCase()] ?? whole)
    .replace(/\s+/g, ' ')
    .trim();
}

function withoutLabel(text: string): string {
  const rest = text.replace(/^quick answer\s*:\s*/i, '');
  return rest.charAt(0).toUpperCase() + rest.slice(1);
}

/** The opening paragraph only, so headings never run into the sentence. */
export function previewOf(blog: Pick<BluBlog, 'description' | 'excerpt'>): string {
  const paragraphs = (blog.description || '').match(/<p[^>]*>[\s\S]*?<\/p>/gi) || [];
  const first = paragraphs.map(plainText).find(Boolean);
  const text = withoutLabel(first || plainText(blog.description) || plainText(blog.excerpt));
  // The server cuts its short version in the middle of a word.
  return /[.!?…:)"”’]$/.test(text) && !text.endsWith('...') ? text : `${text.replace(/\s*\S*$/, '')}…`;
}

/** Splits off a leading "Quick answer:" paragraph so the page can highlight it. */
export function splitQuickAnswer(html: string): { answer: string; body: string } {
  const match = /^\s*<p[^>]*>([\s\S]*?)<\/p>/i.exec(html);
  if (!match || !/^quick answer\s*:/i.test(plainText(match[1]))) return { answer: '', body: html };
  return { answer: withoutLabel(plainText(match[1])), body: html.slice(match[0].length) };
}

export function readMinutes(blog: Pick<BluBlog, 'description' | 'reading_minutes'>): number {
  const words = plainText(blog.description).split(' ').filter(Boolean).length;
  // Same rule as the server, which sends only the result to the homepage.
  return words ? Math.max(2, Math.ceil(words / 200)) : blog.reading_minutes || 2;
}

/** Null for articles posted from the shared admin account. */
export function authorOf(blog: Pick<BluBlog, 'author_name'>): string | null {
  const name = blog.author_name?.trim();
  return !name || /^(admin(\s+admin)?|blu editorial)$/i.test(name) ? null : name;
}

export interface JournalItem {
  id: number;
  title: string;
  preview: string;
  text: string;
  topic: JournalTopic;
  photo: JournalPhoto;
  minutes: number;
}

export function toJournalItem(blog: BluBlog): JournalItem {
  return {
    id: blog.id,
    title: blog.title,
    preview: previewOf(blog),
    text: plainText(blog.description).toLowerCase(),
    topic: topicOf(blog.title),
    photo: journalPhoto(blog),
    minutes: readMinutes(blog),
  };
}
