'use client';

import { useRef, useState } from 'react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import {
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Undo2,
} from 'lucide-react';
import { useT } from '@/lib/i18n';
import type { ArticleNode } from '@/types/pro';

/** Photos remember which chosen file (or already saved photo) they stand for. */
const ArticlePhoto = Image.extend({
  addAttributes() {
    return {
      src: { default: null },
      photo: {
        default: null,
        parseHTML: (element: HTMLElement) => Number(element.getAttribute('data-photo')) || null,
        renderHTML: (attributes: Record<string, unknown>) => ({ 'data-photo': attributes.photo }),
      },
    };
  },
  // Photos pasted from other websites are left out: only photos added here can be uploaded.
  parseHTML() {
    return [{ tag: 'img[data-photo]' }];
  },
});

export function ArticleEditor({
  initial,
  onChange,
  addPhoto,
}: {
  initial: ArticleNode | null;
  onChange: (content: ArticleNode) => void;
  /** Keeps the file and returns how to show it, or null when the article already has enough photos. */
  addPhoto: (file: File, alreadyInArticle: number) => { photo: number; src: string } | null;
}) {
  const tx = useT();
  const [linking, setLinking] = useState<string | null>(null);
  const [linkError, setLinkError] = useState(false);
  const insertPhotos = useRef<(files: Iterable<File>) => boolean>(() => false);

  const editor = useEditor({
    immediatelyRender: false,
    content: initial,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        strike: false,
        underline: false,
        link: { openOnClick: false, defaultProtocol: 'https', isAllowedUri: (url) => /^https?:\/\//i.test(url) },
      }),
      ArticlePhoto,
      Placeholder.configure({ placeholder: tx('Tell your story...') }),
    ],
    editorProps: {
      attributes: { class: 'blu-article min-h-[240px] focus:outline-none', 'aria-label': tx('Blog text'), role: 'textbox', 'aria-multiline': 'true' },
      handlePaste: (_, event) => insertPhotos.current(event.clipboardData?.files ?? []),
      handleDrop: (_, event, __, moved) => !moved && insertPhotos.current(event.dataTransfer?.files ?? []),
    },
    onUpdate: ({ editor: current }) => onChange(current.getJSON() as ArticleNode),
  });

  insertPhotos.current = (files) => {
    const images = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (images.length === 0) return false;
    for (const file of images) {
      let count = 0;
      editor?.state.doc.descendants((node) => {
        if (node.type.name === 'image') count++;
      });
      const added = addPhoto(file, count);
      if (!added) break;
      editor?.chain().focus().insertContent([{ type: 'image', attrs: added }, { type: 'paragraph' }]).run();
    }
    return true;
  };

  const active = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e?.isActive('heading', { level: 2 }) ?? false,
      h3: e?.isActive('heading', { level: 3 }) ?? false,
      bold: e?.isActive('bold') ?? false,
      italic: e?.isActive('italic') ?? false,
      link: e?.isActive('link') ?? false,
      bullets: e?.isActive('bulletList') ?? false,
      numbers: e?.isActive('orderedList') ?? false,
      quote: e?.isActive('blockquote') ?? false,
      undo: e?.can().undo() ?? false,
      redo: e?.can().redo() ?? false,
    }),
  });

  if (!editor) return <p className="py-10 text-sm text-blu-inkMuted">{tx('Loading...')}</p>;
  const run = () => editor.chain().focus();

  const tools: { label: string; icon: typeof Bold; on?: boolean; off?: boolean; act: () => void }[] = [
    { label: tx('Heading'), icon: Heading2, on: active?.h2, act: () => run().toggleHeading({ level: 2 }).run() },
    { label: tx('Subheading'), icon: Heading3, on: active?.h3, act: () => run().toggleHeading({ level: 3 }).run() },
    { label: tx('Bold'), icon: Bold, on: active?.bold, act: () => run().toggleBold().run() },
    { label: tx('Italic'), icon: Italic, on: active?.italic, act: () => run().toggleItalic().run() },
    {
      label: tx('Link'),
      icon: Link2,
      on: active?.link,
      act: () => {
        setLinkError(false);
        setLinking((v) => (v === null ? editor.getAttributes('link').href || '' : null));
      },
    },
    { label: tx('Bulleted list'), icon: List, on: active?.bullets, act: () => run().toggleBulletList().run() },
    { label: tx('Numbered list'), icon: ListOrdered, on: active?.numbers, act: () => run().toggleOrderedList().run() },
    { label: tx('Quote'), icon: Quote, on: active?.quote, act: () => run().toggleBlockquote().run() },
    { label: tx('Divider'), icon: Minus, act: () => run().setHorizontalRule().run() },
    { label: tx('Undo'), icon: Undo2, off: !active?.undo, act: () => run().undo().run() },
    { label: tx('Redo'), icon: Redo2, off: !active?.redo, act: () => run().redo().run() },
  ];

  function saveLink() {
    const value = (linking || '').trim();
    if (!value) {
      run().extendMarkRange('link').unsetLink().run();
      setLinking(null);
      return;
    }
    const href = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    if (!/^https?:\/\/[^\s<>"]+\.[^\s<>"]+$/i.test(href)) {
      setLinkError(true);
      return;
    }
    if (editor!.state.selection.empty && !editor!.isActive('link')) {
      run().insertContent({ type: 'text', text: value, marks: [{ type: 'link', attrs: { href } }] }).run();
    } else {
      run().extendMarkRange('link').setLink({ href }).run();
    }
    setLinking(null);
  }

  return (
    <div>
      <div role="toolbar" aria-label={tx('Text style')} className="sticky top-0 z-10 -mx-1 flex flex-wrap items-center gap-0.5 border-y border-blu-iceSubtle bg-white py-1.5">
        {tools.map(({ label, icon: Icon, on, off, act }) => (
          <button
            key={label}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={on}
            disabled={off}
            // Keeps the text selection while the button is pressed.
            onMouseDown={(e) => e.preventDefault()}
            onClick={act}
            className={`rounded-lg p-2.5 transition-colors disabled:opacity-30 sm:p-2 ${
              on ? 'bg-blu-ice text-blu-electricHover' : 'text-blu-inkSecondary hover:bg-blu-iceSubtle'
            }`}
          >
            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        ))}
        <label className="ml-auto inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-blu-borderStrong px-4 text-xs font-semibold text-blu-ink focus-within:ring-2 focus-within:ring-blu-electric hover:border-blu-ink">
          <ImagePlus className="h-4 w-4 text-blu-electric" aria-hidden="true" />
          {tx('Add photo')}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            onChange={(e) => {
              insertPhotos.current(e.target.files ?? []);
              e.target.value = '';
            }}
          />
        </label>
      </div>

      {linking !== null && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-blu-warm p-3">
          <input
            type="url"
            inputMode="url"
            autoFocus
            value={linking}
            onChange={(e) => setLinking(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                saveLink();
              }
              if (e.key === 'Escape') setLinking(null);
            }}
            aria-label={tx('Web address')}
            placeholder="https://"
            className="blu-input min-h-[40px] flex-1 py-2 text-base sm:text-sm"
          />
          <button type="button" onClick={saveLink} className="rounded-full bg-blu-charcoal px-4 py-2 text-xs font-semibold text-white">
            {tx('Save link')}
          </button>
          {linkError && (
            <p role="alert" className="w-full text-xs font-semibold text-rose-700">
              {tx('Enter a full web address, for example https://blu.lk')}
            </p>
          )}
        </div>
      )}

      <EditorContent editor={editor} className="py-5" />
    </div>
  );
}
