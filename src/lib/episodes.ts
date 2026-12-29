// Shared episode queries and formatting, used by the archive, cards, and detail pages.
import { getCollection, type CollectionEntry } from 'astro:content';

export async function getEpisodesNewestFirst() {
  const episodes = await getCollection('episodes');
  return episodes.sort((a, b) => b.data.publishDate.valueOf() - a.data.publishDate.valueOf());
}

// The YouTube upload of an episode, if there is one. A link in the show notes wins.
// Otherwise it's matched in the YouTube feed by number or topic, not by "newest",
// because the two platforms don't always publish at the same time.
export async function findVideo({ data }: CollectionEntry<'episodes'>) {
  if (data.videoId) return { id: data.videoId, title: data.title };
  const videos = await getCollection('videos');
  const video = videos.find(
    (video) =>
      video.data.topic === data.topic ||
      (data.episodeNumber !== undefined && video.data.episodeNumber === data.episodeNumber),
  );
  return video && { id: video.id, title: video.data.title };
}

// UTC keeps the date the same no matter which machine runs the build.
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

export function formatDate(date: Date) {
  return dateFormat.format(date);
}

export function formatDuration(seconds: number) {
  const totalMinutes = Math.max(1, Math.round(seconds / 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return [hours && `${hours} hr`, minutes && `${minutes} min`].filter(Boolean).join(' ');
}

const ENTITIES: Record<string, string> = { lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', amp: '&' };

function toPlainText(html: string) {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&(lt|gt|quot|apos|nbsp|amp);/g, (_, name) => ENTITIES[name])
    // The feed often drops the space between sentences: "voice scams.In this episode".
    .replace(/([a-z][.!?:]+["”]?)(?=[A-Z])/g, '$1 ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Matches URLs, including ones the feed glues to the next word: "porkchop.appLinkedIn".
const URLS = /https?:\/\/\S*?(?=\s|$|(?<=[a-z0-9/])[A-Z])/g;

const MAX_SUMMARY = 200;
const MIN_SUMMARY = 80;

// Plain-text summary from the start of the show notes: as many whole sentences
// as fit, or a cut at a word boundary when that would be too short to be useful.
export function summarize({ data }: CollectionEntry<'episodes'>) {
  // Some show notes open with a list of links. Splitting on URLs and taking the
  // first real stretch of prose skips past it.
  const text = toPlainText(data.showNotes)
    .split(URLS)
    .map((chunk) => chunk.trim())
    .find((chunk) => chunk.length >= MIN_SUMMARY);
  if (!text) return `Listen to ${data.title}`;
  if (text.length <= MAX_SUMMARY) return text;

  let summary = '';
  for (const sentence of text.split(/(?<=[.!?]["”]?)\s+/)) {
    const next = summary ? `${summary} ${sentence}` : sentence;
    if (next.length > MAX_SUMMARY) break;
    summary = next;
  }
  if (summary.length >= MIN_SUMMARY) return summary;
  return `${text.slice(0, MAX_SUMMARY).replace(/[\s,;:.]*\s\S*$/, '')}...`;
}
