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
        // Unlike the podcast feed, a YouTube outage shouldn't block a deploy. The
        // homepage falls back to the audio player when it has no video.
        logger.warn(`Keeping previously loaded videos. ${error}`);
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
