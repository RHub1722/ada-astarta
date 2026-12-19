import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const link = z.object({ label: z.string(), href: z.url() });

const people = defineCollection({
  loader: file('src/content/people.yaml'),
  schema: z.object({
    name: z.string(),
    roles: z.array(z.enum(['artist', 'cosplayer', 'photographer'])).min(1),
    links: z.array(link).default([]),
  }),
});

const books = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/books' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      kind: z.enum(['cycle', 'standalone']),
      order: z.number().int(),
      cover: image(),
      coverAlt: z.string(),
      coverArtist: reference('people'),
      progress: z.array(
        z.object({ label: z.string().optional(), status: z.enum(['done', 'in-progress', 'planned']) }),
      ),
      readLinks: z.array(link).default([]),
      characterNote: z.string().optional(),
    }),
});

const characters = defineCollection({
  loader: file('src/content/characters.yaml'),
  schema: z.object({
    name: z.string(),
    book: reference('books'),
    order: z.number().int(),
    age: z.string().optional(),
    role: z.string().optional(),
    race: z.string().optional(),
    bio: z.string().optional(),
  }),
});

const stories = defineCollection({
  loader: file('src/content/stories.yaml'),
  schema: ({ image }) =>
    z.object({ title: z.string(), order: z.number().int(), cover: image(), coverAlt: z.string() }),
});

const plans = defineCollection({
  loader: file('src/content/plans.yaml'),
  schema: z.object({
    title: z.string(),
    group: z.enum(['series', 'standalone', 'story']),
    order: z.number().int(),
    note: z.string().optional(),
  }),
});

const news = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/news' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      order: z.number().int(),
      image: image().optional(),
      imageAlt: z.string().optional(),
      imageArtist: reference('people').optional(),
    }),
});

const artworks = defineCollection({
  loader: file('src/content/artworks.yaml'),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      kind: z.enum(['illustration', 'merch']),
      order: z.number().int(),
      image: image(),
      artist: reference('people'),
      book: reference('books'),
      characters: z.array(reference('characters')).default([]),
    }),
});

const cosplay = defineCollection({
  loader: file('src/content/cosplay.yaml'),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      order: z.number().int(),
      characters: z.array(reference('characters')).min(1),
      cosplayers: z.array(reference('people')).default([]),
      anonymousCosplayers: z.number().int().min(0).default(0),
      photographer: reference('people'),
      description: z.string().optional(),
      photos: z.array(z.object({ src: image(), alt: z.string() })).min(1),
    }),
});

export const collections = { people, books, characters, stories, plans, news, artworks, cosplay };
