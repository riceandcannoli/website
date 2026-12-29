// Content collections, one per feed. Feed URLs live here and nowhere else.
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { podcastFeedLoader } from './loaders/podcast-feed';
import { youtubeFeedLoader } from './loaders/youtube-feed';

// Entry id is the URL slug.
const episodes = defineCollection({
  loader: podcastFeedLoader({
    url: 'https://anchor.fm/s/112b68c7c/podcast/rss',
    youtubeChannel: '@riceandcannoli',
  }),
  schema: z.object({
    // As published, including the show name and episode number.
    title: z.string().min(1),
    // The title without those, for headings and lists.
    topic: z.string().min(1),
    // HTML, straight from the feed.
    showNotes: z.string().default(''),
    // From a YouTube link in the show notes, when it points at the show's own channel.
    videoId: z.string().optional(),
    publishDate: z.coerce.date(),
    audioUrl: z.url(),
    // In seconds.
    duration: z.number().int().positive(),
    // Optional because trailers and bonus episodes don't have one.
    episodeNumber: z.number().int().positive().optional(),
    image: z.url(),
  }),
});

// Entry id is the YouTube video id.
const videos = defineCollection({
  // The channel's long-form playlist: the channel id with "UC" swapped for "UULF".
  // The plain channel feed is mostly Shorts, which push full episodes out of its 15 slots.
  loader: youtubeFeedLoader({
    url: 'https://www.youtube.com/feeds/videos.xml?playlist_id=UULF9HpthA3jV0cvippyIZqOIw',
  }),
  schema: z.object({
    title: z.string().min(1),
    topic: z.string().min(1),
    episodeNumber: z.number().int().positive().optional(),
    publishDate: z.coerce.date(),
  }),
});

export const collections = { episodes, videos };
