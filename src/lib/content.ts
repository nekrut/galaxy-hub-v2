/**
 * Content utility functions
 *
 * Provides helpers for querying and filtering content collections
 * with support for dev mode optimization (skip old content).
 */
import { getCollection, type CollectionEntry } from 'astro:content';

// Calculate date threshold for dev mode (2 years ago)
const TWO_YEARS_AGO = new Date();
TWO_YEARS_AGO.setFullYear(TWO_YEARS_AGO.getFullYear() - 2);

/**
 * Check if we're in development mode
 */
const isDev = import.meta.env.DEV;

/**
 * Filter function to skip old content in dev mode
 */
function devModeFilter<T extends { data: { date: Date } }>(entry: T): boolean {
  if (isDev && entry.data.date < TWO_YEARS_AGO) {
    return false;
  }
  return true;
}

/**
 * Filter by subsite
 */
function subsiteFilter<T extends { data: { subsites?: string[] } }>(
  entry: T,
  subsite?: string
): boolean {
  if (!subsite) return true;
  const subsites = entry.data.subsites || ['global'];
  return subsites.includes(subsite) || subsites.includes('all');
}

/**
 * Filter out drafts in production
 */
function draftFilter<T extends { data: { draft?: boolean } }>(entry: T): boolean {
  if (isDev) return true;
  return !entry.data.draft;
}

/**
 * Get news articles with optional filtering
 */
export async function getNews(options: {
  subsite?: string;
  tag?: string;
  limit?: number;
} = {}): Promise<CollectionEntry<'news'>[]> {
  const { subsite, tag, limit } = options;

  const news = await getCollection('news', (entry) => {
    if (!devModeFilter(entry)) return false;
    if (!draftFilter(entry)) return false;
    if (!subsiteFilter(entry, subsite)) return false;
    if (tag && !entry.data.tags?.includes(tag)) return false;
    return true;
  });

  // Sort by date descending (newest first)
  const sorted = news.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());

  return limit ? sorted.slice(0, limit) : sorted;
}

/**
 * Get events with optional filtering
 */
export async function getEvents(options: {
  subsite?: string;
  tag?: string;
  upcoming?: boolean;
  limit?: number;
} = {}): Promise<CollectionEntry<'events'>[]> {
  const { subsite, tag, upcoming, limit } = options;
  const now = new Date();

  const events = await getCollection('events', (entry) => {
    if (!devModeFilter(entry)) return false;
    if (!draftFilter(entry)) return false;
    if (!subsiteFilter(entry, subsite)) return false;
    if (tag && !entry.data.tags?.includes(tag)) return false;

    // Filter for upcoming events if requested
    if (upcoming) {
      const eventEnd = new Date(entry.data.date);
      eventEnd.setDate(eventEnd.getDate() + (entry.data.days || 1));
      if (eventEnd < now) return false;
    }

    return true;
  });

  // Sort: upcoming events by start date ascending, past events by date descending
  const sorted = events.sort((a, b) => {
    if (upcoming) {
      return a.data.date.getTime() - b.data.date.getTime();
    }
    return b.data.date.getTime() - a.data.date.getTime();
  });

  return limit ? sorted.slice(0, limit) : sorted;
}

/**
 * Get platforms/Galaxy instances
 */
export async function getPlatforms(options: {
  scope?: string;
  limit?: number;
} = {}): Promise<CollectionEntry<'platforms'>[]> {
  const { scope, limit } = options;

  const platforms = await getCollection('platforms', (entry) => {
    if (scope) {
      const entryScope = entry.data.scope;
      if (Array.isArray(entryScope)) {
        if (!entryScope.includes(scope)) return false;
      } else if (entryScope !== scope) {
        return false;
      }
    }
    return true;
  });

  // Sort alphabetically by title
  const sorted = platforms.sort((a, b) => a.data.title.localeCompare(b.data.title));

  return limit ? sorted.slice(0, limit) : sorted;
}

/**
 * Get careers with optional filtering
 */
export async function getCareers(options: {
  active?: boolean;
  limit?: number;
} = {}): Promise<CollectionEntry<'careers'>[]> {
  const { active, limit } = options;
  const now = new Date();

  const careers = await getCollection('careers', (entry) => {
    if (!devModeFilter(entry)) return false;

    // Filter for active (not closed) jobs if requested
    if (active && entry.data.closes && entry.data.closes < now) {
      return false;
    }

    return true;
  });

  // Sort by date descending
  const sorted = careers.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());

  return limit ? sorted.slice(0, limit) : sorted;
}

/**
 * Format date for display
 */
export function formatDate(date: Date, options: Intl.DateTimeFormatOptions = {}): string {
  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  };
  return date.toLocaleDateString('en-US', { ...defaultOptions, ...options });
}

/**
 * Get all unique tags from a collection
 */
export async function getAllTags(
  collection: 'news' | 'events'
): Promise<{ tag: string; count: number }[]> {
  const items = await getCollection(collection);
  const tagCounts = new Map<string, number>();

  for (const item of items) {
    for (const tag of item.data.tags || []) {
      tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
    }
  }

  return Array.from(tagCounts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count);
}
