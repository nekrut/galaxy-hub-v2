import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getNews } from '../../lib/content';

export async function GET(context: APIContext) {
  const news = await getNews({ limit: 50 });

  return rss({
    title: 'Galaxy News',
    description: 'Latest news and updates from the Galaxy community.',
    site: context.site?.toString() || 'https://galaxyproject.org',
    items: news.map((item) => ({
      title: item.data.title,
      pubDate: item.data.date,
      description: item.data.tease || '',
      link: item.data.external_url || `/news/${item.slug}/`,
      categories: item.data.tags || [],
    })),
    customData: `<language>en-us</language>`,
  });
}
