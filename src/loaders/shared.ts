// Fetching, XML parsing, and title parsing shared by the podcast and YouTube loaders.
import { XMLParser } from 'fast-xml-parser';

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@',
  // Keep every value a string, otherwise an episode titled "1984" becomes a number.
  parseTagValue: false,
  // A feed with one entry would otherwise parse to an object, not an array.
  isArray: (name) => name === 'item' || name === 'entry',
});

const RETRY_DELAYS_MS = [2000, 5000, 10000];

// Retries server errors and network failures, which YouTube throws in bursts.
// Other 4xx responses mean the URL is wrong, so retrying won't help.
async function fetchWithRetry(url: string) {
  for (let attempt = 0; ; attempt++) {
    // A network failure has no response, so treat it like a server error.
    const response = await fetch(url).catch(() => undefined);
    if (response?.ok) return response;
    const status = response?.status ?? 'network error';
    const retryable = !response || response.status >= 500 || response.status === 429;
    if (!retryable || attempt >= RETRY_DELAYS_MS.length) {
      throw new Error(`Request failed (${status}, tried ${attempt + 1}x): ${url}`);
    }
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAYS_MS[attempt]));
  }
}

export async function fetchXml(url: string) {
  return parser.parse(await (await fetchWithRetry(url)).text());
}

export async function fetchJson(url: string): Promise<unknown> {
  return (await fetchWithRetry(url)).json();
}

// Matches the show label in titles, e.g. "Rice & Cannoli Podcast - Ep 23",
// "Rice and Cannoli Ep. 25" or "Rice and Cannoli w/ Jaz Lin Ep 28". Requires the
// show name so that a topic like "Star Wars Episode 4" never reads as our episode number.
const SHOW_LABEL =
  /rice\s*(?:&|and)\s*cannoli(?:\s+podcast)?(?:\s+(?:w\/|with|feat\.?|ft\.?)\s+[^|]*?)?[\s|:-]*ep(?:isode)?\.?\s*(\d+)/i;

// Splits a published title into the episode number and the topic without the show label.
export function parseTitle(rawTitle = '') {
  const title = rawTitle.replace(/\s+/g, ' ').trim();
  const number = title.match(SHOW_LABEL)?.[1];
  return {
    title,
    topic: title.replace(SHOW_LABEL, '').replace(/^[\s|:-]+|[\s|:-]+$/g, '') || title,
    episodeNumber: number === undefined ? undefined : Number(number),
  };
}
