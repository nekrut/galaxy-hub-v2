import { defineCollection, z } from 'astro:content';

// Location schema for events (flexible for legacy content - can be string or object)
const locationSchema = z.union([
  z.string(),
  z.object({
    name: z.string().optional(),
    url: z.string().optional(),
  }),
]).optional();

// Platform entry schema (flexible for legacy content)
const platformEntrySchema = z.object({
  platform_group: z.string().optional(),
  platform_url: z.string().optional(),
  platform_text: z.string().optional(),
  platform_location: z.string().optional(),
});

// Shared base fields for content with dates
const baseContentSchema = {
  title: z.string(),
  date: z.coerce.date(),
  tease: z.string().optional(),
  tags: z.union([z.string(), z.array(z.string())]).default([]),  // Can be string or array
  subsites: z.union([z.string(), z.array(z.string())]).default(['global']),  // Can be string or array
  main_subsite: z.string().optional(),
  draft: z.boolean().default(false),
  image: z.string().optional(),
  external_url: z.string().optional(),  // Relaxed for legacy content
};

// News collection schema
const newsSchema = z.object({
  ...baseContentSchema,
  authors: z.union([z.string(), z.array(z.string())]).optional(),
  authors_structured: z.array(z.object({
    github: z.string().optional(),
    name: z.string().optional(),
  })).optional(),
  highlight: z.boolean().default(false),
});

// Events collection schema
const eventsSchema = z.object({
  ...baseContentSchema,
  days: z.number().default(1),
  continent: z.string().optional(),  // Relaxed - legacy has various values
  location: locationSchema,
  gtn: z.boolean().default(false),
  contact: z.string().optional(),
  links: z.array(z.object({
    text: z.string().optional(),
    url: z.string().optional(),
  })).optional(),
  supporters: z.array(z.string()).optional(),
  funding: z.array(z.string()).optional(),
});

// Platforms (Use Galaxy) collection schema
const platformsSchema = z.object({
  title: z.string(),
  url: z.string(),  // Relaxed for legacy content
  scope: z.union([z.string(), z.array(z.string())]).optional(),
  platforms: z.array(platformEntrySchema).optional(),
  summary: z.string(),
  image: z.string().optional(),
  comments: z.array(z.string()).optional(),
  user_support: z.array(z.string()).optional(),
  quotas: z.array(z.string()).optional(),
  citations: z.array(z.string()).optional(),
  pub_libraries: z.array(z.string()).optional(),
  sponsors: z.array(z.string()).optional(),
});

// Careers collection schema
const careersSchema = z.object({
  title: z.string(),
  date: z.coerce.date(),
  closes: z.coerce.date().optional(),
  summary: z.string().optional(),
  continent: z.string().optional(),  // Relaxed - legacy has various values
  location: locationSchema,
  image: z.string().optional(),
  external_url: z.string().url().optional(),
  contact: z.string().optional(),
  subsites: z.array(z.string()).default(['global']),
});

// Pages collection schema (for static pages)
const pagesSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  subsites: z.array(z.string()).default(['global']),
  autotoc: z.boolean().default(false),
});

// Define all collections
export const collections = {
  news: defineCollection({
    type: 'content',
    schema: newsSchema,
  }),
  events: defineCollection({
    type: 'content',
    schema: eventsSchema,
  }),
  platforms: defineCollection({
    type: 'content',
    schema: platformsSchema,
  }),
  careers: defineCollection({
    type: 'content',
    schema: careersSchema,
  }),
  pages: defineCollection({
    type: 'content',
    schema: pagesSchema,
  }),
};
