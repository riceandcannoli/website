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
      let feedEntries: FeedEntry[];
      try {
        feedEntries = (await fetchXml(url)).feed?.entry ?? [];
      } catch (error) {
        // Doesn't fail the build: this feed is unofficial and was down for over a week
        // in December 2026. Video links in the show notes still work without it.
        logger.warn(`Building without the YouTube feed. ${error}`);
        return;
      }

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
