import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const notes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    project: z.enum(['homebase', 'krowbar', 'ai-workflows', 'lockfield']),
    draft: z.boolean().default(true),
    crosspost: z.object({
      publication: z.string(),
      url: z.string().url(),
    }).optional(),
  }),
});

export const collections = { notes };
