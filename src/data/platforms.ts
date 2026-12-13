// Single source of truth for the show's platform links.
// URLs match https://linktr.ee/riceandcannoli.

export interface Platform {
  name: string;
  href: string;
  // Inner SVG markup, rendered inside a 24x24 viewBox.
  svg: string;
  // Instagram's icon is stroke-based, the rest are filled shapes.
  stroke?: boolean;
}

// Where the homepage Subscribe button goes.
export const youtubeUrl = 'https://www.youtube.com/channel/UC9HpthA3jV0cvippyIZqOIw';

export const platforms: Platform[] = [
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/@riceandcannoli?sub_confirmation=1',
    svg: '<path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4L15.8 12Z"/>',
  },
  {
    name: 'Spotify',
    href: 'https://open.spotify.com/show/033iqIM8cvP4bghVGDW3DF',
    svg: '<path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.7 0 12 0Zm5.5 17.3a.8.8 0 0 1-1 .2c-2.8-1.7-6.3-2-10.4-1.1a.7.7 0 1 1-.3-1.4c4.6-1 8.4-.6 11.5 1.3.4.2.5.7.2 1Zm1.5-3.3a.9.9 0 0 1-1.2.3c-3.2-2-8-2.5-11.8-1.4a.9.9 0 1 1-.5-1.7c4.3-1.3 9.6-.7 13.2 1.5.4.3.6.9.3 1.3Zm.1-3.4c-3.8-2.3-10.2-2.5-13.9-1.4a1 1 0 1 1-.6-2c4.2-1.3 11.2-1 15.6 1.6a1 1 0 1 1-1.1 1.8Z"/>',
  },
  {
    name: 'Apple Podcasts',
    href: 'https://podcasts.apple.com/us/podcast/rice-and-cannoli-podcast/id6780932138',
    svg: '<path d="M16.5 1.5c.1 1.2-.4 2.4-1.1 3.2-.8.9-2 1.6-3.2 1.5-.1-1.1.4-2.3 1.1-3.1.8-.9 2.1-1.6 3.2-1.6ZM20.7 17c-.6 1.3-.9 1.9-1.6 3-1 1.6-2.5 3.6-4.3 3.6-1.6 0-2-1-4.2-1s-2.6 1-4.2 1c-1.8 0-3.2-1.8-4.2-3.4C-.2 16.3-.6 11 1.1 8.2c1.2-2 3.1-3.1 4.8-3.1 1.7 0 2.8 1.1 4.2 1.1s2.4-1.1 4.2-1.1c1.5 0 3.1.8 4.3 2.2-3.8 2.1-3.2 7.5 2.1 9.7Z"/>',
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/riceandcannoli',
    stroke: true,
    svg: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4.5"/><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none"/>',
  },
  {
    name: 'TikTok',
    href: 'https://www.tiktok.com/@riceandcannoli',
    svg: '<path d="M16.6 0h-3.3v15.7a3.3 3.3 0 1 1-2.3-3.1V9.2a6.6 6.6 0 1 0 5.6 6.5V7.9a8.3 8.3 0 0 0 4.9 1.6V6.2a5 5 0 0 1-4.9-4.9V0Z"/>',
  },
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/company/rice-and-cannoli-podcast',
    svg: '<path d="M18.9 1H5.1A4.1 4.1 0 0 0 1 5.1v13.8A4.1 4.1 0 0 0 5.1 23h13.8a4.1 4.1 0 0 0 4.1-4.1V5.1A4.1 4.1 0 0 0 18.9 1ZM8.4 18.4H5.5V9.6h2.9v8.8ZM7 8.4a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4Zm11.4 10H15.5v-4.3c0-1 0-2.4-1.5-2.4s-1.7 1.1-1.7 2.3v4.4H9.4V9.6h2.8v1.2h.1c.4-.7 1.4-1.5 2.8-1.5 3 0 3.3 1.9 3.3 4.4v5.7Z"/>',
  },
  {
    name: 'X',
    href: 'https://x.com/riceandcannoli',
    svg: '<path d="M18.9 1.2h3.7l-8 9.2 9.5 12.4h-7.4l-5.8-7.6-6.6 7.6H.6l8.6-9.8L0 1.2h7.6l5.3 7 6-7Zm-1.3 19.3h2L6.5 3.4H4.3l13.3 17.1Z"/>',
  },
];
