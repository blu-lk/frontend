import { Fragment, type ReactNode } from 'react';
import { resolveMediaUrl } from '@/lib/api';
import type { ArticleNode, PostPhoto } from '@/types/pro';

/** Draws a stored article from its structure. Nothing is inserted as raw HTML. */
export function ArticleBody({ content, photos, photoAlt }: { content: ArticleNode; photos: PostPhoto[]; photoAlt: string }) {
  const render = (node: ArticleNode, key: number): ReactNode => {
    const children = node.content?.map(render);
    switch (node.type) {
      case 'text':
        return <Fragment key={key}>{styled(node)}</Fragment>;
      case 'hardBreak':
        return <br key={key} />;
      case 'paragraph':
        return children?.length ? <p key={key}>{children}</p> : null;
      case 'heading':
        return node.attrs?.level === 3 ? <h3 key={key}>{children}</h3> : <h2 key={key}>{children}</h2>;
      case 'bulletList':
        return <ul key={key}>{children}</ul>;
      case 'orderedList':
        return <ol key={key}>{children}</ol>;
      case 'listItem':
        return <li key={key}>{children}</li>;
      case 'blockquote':
        return <blockquote key={key}>{children}</blockquote>;
      case 'horizontalRule':
        return <hr key={key} />;
      case 'image': {
        const photo = photos.find((p) => p.id === node.attrs?.photo);
        return photo?.url ? (
          <img
            key={key}
            src={resolveMediaUrl(photo.url) || ''}
            alt={photoAlt}
            loading="lazy"
            width={photo.width || undefined}
            height={photo.height || undefined}
          />
        ) : null;
      }
      default:
        return null;
    }
  };

  return <div className="blu-article">{content.content?.map(render)}</div>;
}

function styled(node: ArticleNode): ReactNode {
  return (node.marks || []).reduce<ReactNode>((inner, mark) => {
    if (mark.type === 'bold') return <strong>{inner}</strong>;
    if (mark.type === 'italic') return <em>{inner}</em>;
    if (mark.type === 'link' && /^https?:\/\//i.test(mark.attrs?.href || '')) {
      return (
        <a href={mark.attrs?.href} target="_blank" rel="nofollow ugc noopener noreferrer">
          {inner}
        </a>
      );
    }
    return inner;
  }, node.text);
}
