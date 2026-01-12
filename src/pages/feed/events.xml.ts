import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getEvents } from '../../lib/content';

export async function GET(context: APIContext) {
  const events = await getEvents({ upcoming: true, limit: 50 });

  return rss({
    title: 'Galaxy Events',
    description: 'Upcoming Galaxy community events, conferences, and training sessions.',
    site: context.site?.toString() || 'https://galaxyproject.org',
    items: events.map((item) => ({
      title: item.data.title,
      pubDate: item.data.date,
      description: item.data.tease || '',
      link: item.data.external_url || `/events/${item.slug}/`,
      categories: item.data.tags || [],
    })),
    customData: `<language>en-us</language>`,
  });
}
