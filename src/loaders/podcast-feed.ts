// Loads podcast episodes from a Spotify for Creators RSS feed.
// Custom because @ascorbic/feed-loader doesn't expose the itunes: duration and
// episode tags, and its peer range stops at Astro 5.
import type { Loader } from 'astro/loaders';
import { fetchXml, parseTitle } from './shared';
import { findShowVideo } from './youtube-link';

interface FeedItem {
  title?: string;
  description?: string;
  pubDate?: string;
  enclosure?: { '@url'?: string };
  'itunes:duration'?: string;
  'itunes:episode'?: string;
  'itunes:image'?: { '@href'?: string };
}

// The feed uses HH:MM:SS. The RSS spec also allows MM:SS and plain seconds.
function toSeconds(duration?: string) {
  return duration?.split(':').reduce((total, part) => total * 60 + Number(part), 0);
}

function slugify(text: string) {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f'’]/g, '')
    .replace(/&/g, ' and ')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function podcastFeedLoader({
  url,
  youtubeChannel,
}: {
  url: string;
  // The channel handle, e.g. "@riceandcannoli". Linked videos from other channels are ignored.
  youtubeChannel: string;
}): Loader {
  return {
    name: 'podcast-feed',
    load: async ({ store, logger, parseData }) => {
      const channel = (await fetchXml(url)).rss?.channel;
      const items: FeedItem[] = channel?.item ?? [];
      // Fail the build instead of deploying a site with no episodes.
      if (items.length === 0) {
        throw new Error(`Podcast feed has no episodes: ${url}`);
      }

      const entries = new Map<string, Record<string, unknown>>();

      // The feed is newest first. Go oldest first so that when two titles clash,
      // the new episode gets the suffix and the published URL stays put.
      for (const item of items.toReversed()) {
        const { title, topic, episodeNumber: titleNumber } = parseTitle(item.title);

        // The title wins over itunes:episode, which is missing or wrong on some episodes.
        const tag = item['itunes:episode'];
        const taggedNumber = tag ? Number(tag) : undefined;
        const episodeNumber = titleNumber ?? taggedNumber;
        if (taggedNumber !== undefined && taggedNumber !== episodeNumber) {
          logger.warn(`"${title}" is tagged as episode ${taggedNumber}, using ${episodeNumber}`);
        }

        const baseSlug = slugify(topic);
        if (!baseSlug) {
          throw new Error(`Can't build a URL slug from episode title "${title}"`);
        }
        let slug = baseSlug;
        for (let n = 2; entries.has(slug); n++) slug = `${baseSlug}-${n}`;

        const showNotes = item.description?.trim() ?? '';
        const data = await parseData({
          id: slug,
          data: {
            title,
            topic,
            showNotes,
            videoId: await findShowVideo(showNotes, youtubeChannel, logger.warn.bind(logger)),
            publishDate: item.pubDate,
            audioUrl: item.enclosure?.['@url'],
            duration: toSeconds(item['itunes:duration']),
            episodeNumber,
            image: item['itunes:image']?.['@href'] ?? channel['itunes:image']?.['@href'],
          },
        });
        entries.set(slug, data);
      }

      // Only replace the store once every episode has parsed and validated.
      store.clear();
      for (const [id, data] of entries) store.set({ id, data });

      logger.info(`Loaded ${entries.size} episodes`);
    },
  };
}
