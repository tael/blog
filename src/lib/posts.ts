import { getCollection } from 'astro:content';

export async function getPublishedPosts() {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function postHref(id: string) {
  return `${import.meta.env.BASE_URL.replace(/\/$/, '')}/posts/${id}/`;
}
