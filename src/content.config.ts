import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// md 글은 src/content/posts/<slug>.md 로 쓰고 /posts/<slug>/ 에 생성된다.
// 손으로 만든 단독 HTML 글은 public/posts/<slug>/index.html 에 두고,
// 목록에 올리기 위해 같은 slug 의 md 파일을 static: true 로 본문 없이 둔다.
const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    static: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
