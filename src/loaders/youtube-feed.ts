// Loads videos from a YouTube RSS feed. YouTube only returns the newest 15.
import type { Loader } from 'astro/loaders';
import { fetchXml, parseTitle } from './shared';

interface FeedEntry {
  title?: string;
  published?: string;
  'yt:videoId': string;
}

export function youtubeFeedLoader({ url }: { url: string }): Loader {
  return {
    name: 'youtube-feed',
    load: async ({ store, logger, parseData }) => {
      // Throws when the feed is down. Cloudflare builds start from an empty store, so
      // carrying on would deploy a site with no videos anywhere. A failed build keeps
      // the last good deploy live, and the next scheduled rebuild tries again.
      const feedEntries: FeedEntry[] = (await fetchXml(url)).feed?.entry ?? [];
      if (feedEntries.length === 0) throw new Error(`YouTube feed has no videos: ${url}`);

      const entries = [];
      for (const entry of feedEntries) {
        const id = entry['yt:videoId'];
        const data = await parseData({
          id,
          data: { ...parseTitle(entry.title), publishDate: entry.published },
        });
        entries.push({ id, data });
      }

      store.clear();
      for (const entry of entries) store.set(entry);

      logger.info(`Loaded ${entries.length} videos`);
    },
  };
}
