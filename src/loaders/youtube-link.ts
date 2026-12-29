// Finds an episode's YouTube video from the links in its show notes. This works
// when YouTube's own feed is down, because only the podcast feed is read.
import { fetchJson } from './shared';

// youtu.be/ID, youtube.com/watch?v=ID, /live/ID and /embed/ID. IDs are 11 characters.
const VIDEO_LINK =
  /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:\S*?&(?:amp;)?)?v=|live\/|embed\/))([\w-]{11})(?![\w-])/g;

// The first linked video that belongs to the show's channel. Show notes also link
// other people's videos (Ep 11 links an ad), so every link is checked through
// oEmbed, which needs no API key and answers even when the feed is down.
export async function findShowVideo(
  showNotes: string,
  channel: string,
  warn: (message: string) => void,
) {
  const ids = new Set(Array.from(showNotes.matchAll(VIDEO_LINK), (match) => match[1]));
  for (const id of ids) {
    const watchUrl = `https://www.youtube.com/watch?v=${id}`;
    try {
      const video = (await fetchJson(
        `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watchUrl)}`,
      )) as { author_url?: string };
      if (video.author_url?.toLowerCase().endsWith(`/${channel.toLowerCase()}`)) return id;
    } catch (error) {
      // Can't confirm whose video it is, so skip it rather than risk embedding
      // someone else's. The page falls back to the audio player.
      warn(`Skipping linked video ${id}. ${error}`);
    }
  }
  return undefined;
}
