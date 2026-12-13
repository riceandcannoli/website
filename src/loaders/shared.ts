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

export async function fetchXml(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Feed request failed: ${response.status} ${url}`);
  return parser.parse(await response.text());
}

// Matches the show label in titles, e.g. "Rice & Cannoli Podcast - Ep 23" or
// "Rice and Cannoli Ep. 25". Requires the show name so that a topic like
// "Star Wars Episode 4" never reads as our episode number.
const SHOW_LABEL = /rice\s*(?:&|and)\s*cannoli(?:\s+podcast)?[\s|:-]*ep(?:isode)?\.?\s*(\d+)/i;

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
