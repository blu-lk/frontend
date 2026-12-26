'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PostCard } from '@/components/posts/PostCard';
import type { WorkPost } from '@/types/pro';

export function PostPageView({ post: first }: { post: WorkPost }) {
  const router = useRouter();
  const [post, setPost] = useState(first);
  useEffect(() => setPost(first), [first]);
  return <PostCard post={post} full onChanged={setPost} onDeleted={() => router.replace('/updates')} />;
}
