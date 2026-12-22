import { PORTFOLIO_GAMES, type PortfolioGame, type PortfolioSection } from './portfolio-games';
import { seededUnit } from '@/lib/procedural';

export type Genre = PortfolioSection | 'Links';
export type IslandType = 'project' | 'link';
export interface Island {
  id: string;
  type: IslandType;
  title: string;
  description: string;
  genre: Genre;
  year?: string;
  comingSoon?: boolean;
  tech?: string[];
  sources?: PortfolioSection[];
  studio?: string;
  platforms?: string[];
  url: string | null;
  image: string | null;
  radius: number;
  position: [number, number, number];
}

export const GENRE_CLUSTERS: Record<Genre, { label: string; color: string; direction: string; center: [number, number] }> = {
  Published: { label: 'Published', color: '#91d7a0', direction: 'NW', center: [-18, 4] },
  'Game Credits': { label: 'Game Credits', color: '#a78bfa', direction: 'SE', center: [18, 4] },
  Links: { label: 'Links', color: '#f5cc76', direction: 'NE', center: [0, -32] },
};

// The only hand-positioned islands are the permanent profile/resource links.
export const LINK_ISLANDS: Island[] = [
  {
    id: 'link-itchio', type: 'link', title: 'itch.io', description: 'All my games on itch.io.',
    genre: 'Links', url: 'https://gabreu-senra.itch.io/',
    image: 'https://assetsio.gnwcdn.com/Itch.io_logo.jpg?width=1200&height=600&fit=crop&enable=upscale&auto=webp',
    radius: 2.5, position: [-8, 0, -30],
  },
  {
    id: 'link-artstation', type: 'link', title: 'ArtStation', description: 'Real-Time VFX',
    genre: 'Links', url: 'https://www.artstation.com/gabreusenra',
    image: 'https://images.unsplash.com/photo-1618172193763-c511deb635ca?w=400&h=225&fit=crop',
    radius: 2.5, position: [0, 0, -34],
  },
  {
    id: 'link-curriculo', type: 'link', title: 'Resume', description: 'My Resume in PDF',
    genre: 'Links', url: '/Gabriel Senra Resume.pdf', image: '/assets/images/profile.png',
    radius: 2.5, position: [8, 0, -30],
  },
];

function* districtSlots(center: [number, number], west: boolean) {
  // Expanding hexagonal rings leave navigable channels as the catalog grows.
  const spacing = 12.5;
  for (let ring = 0; ; ring++) {
    for (let q = -ring; q <= ring; q++) {
      for (let r = -ring; r <= ring; r++) {
        if (Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) !== ring) continue;
        const x = center[0] + spacing * (q + r * 0.5);
        const z = center[1] + spacing * Math.sqrt(3) * 0.5 * r;
        if ((west && x > -7) || (!west && x < 7)) continue;
        yield [x, z] as [number, number];
      }
    }
  }
}

export function createProjectIslands(games: PortfolioGame[], fixed: Island[] = LINK_ISLANDS): Island[] {
  const occupied = fixed.map(island => island.position);
  const result: Island[] = [];
  const sorted = [...games].sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  for (const game of sorted) {
    const genre: PortfolioSection = game.sources.includes('Published') ? 'Published' : 'Game Credits';
    for (const [slotX, slotZ] of districtSlots(GENRE_CLUSTERS[genre].center, genre === 'Published')) {
      const x = slotX + (seededUnit(game.id, 'x') - 0.5) * 1.2;
      const z = slotZ + (seededUnit(game.id, 'z') - 0.5) * 1.2;
      if (Math.hypot(x, z) < 9) continue;
      if (occupied.some(([px, , pz]) => Math.hypot(x - px, z - pz) < 11)) continue;
      const position: [number, number, number] = [x, 0, z];
      occupied.push(position);
      result.push({ ...game, type: 'project', genre, radius: 3.15 + seededUnit(game.id, 'size') * 0.55, position });
      break;
    }
  }
  return result;
}

export const PROJECT_ISLANDS = createProjectIslands(PORTFOLIO_GAMES);
export const ISLANDS: Island[] = [...PROJECT_ISLANDS, ...LINK_ISLANDS];
export type Project = Island;
export const PROJECTS = ISLANDS;
