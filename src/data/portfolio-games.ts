import { PUBLISHED_GAMES, type PublishedGame } from './published-games';
import { GAME_CREDITS, type GameCredit } from './game-credits';

export type PortfolioSection = 'Published' | 'Game Credits';
export interface PortfolioGame {
  id: string;
  title: string;
  description: string;
  image: string | null;
  url: string | null;
  tech: string[];
  sources: PortfolioSection[];
  year?: string;
  comingSoon?: boolean;
  studio?: string;
  platforms?: string[];
}

/** Store identity ignores tracking queries, localized slugs and trailing slashes. Games without a page yet use their title. */
export function gameIdentity(url: string | null, title: string) {
  if (!url) return `tbd:${title.trim().toLowerCase()}`;
  const parsed = new URL(url);
  const steamId = parsed.hostname === 'store.steampowered.com' && parsed.pathname.match(/^\/app\/(\d+)(?:\/|$)/)?.[1];
  if (steamId) return `steam-${steamId}`;
  const appleId = parsed.hostname === 'apps.apple.com' && parsed.pathname.match(/\/id(\d+)(?:\/|$)/)?.[1];
  if (appleId) return `app-store-${appleId}`;
  return `url:${parsed.hostname}${parsed.pathname.replace(/\/+$/, '')}`;
}

/** Both portfolio sections feed the archipelago; the same store game gets one island. */
export function buildPortfolioGames(published: PublishedGame[], credits: GameCredit[]): PortfolioGame[] {
  const games = new Map<string, PortfolioGame>();
  for (const project of published) {
    const id = gameIdentity(project.liveUrl, project.title);
    if (games.has(id)) continue;
    games.set(id, {
      id, title: project.title, description: project.description, image: project.image,
      url: project.liveUrl, tech: [...project.technologies], sources: ['Published'],
    });
  }
  for (const credit of credits) {
    const id = gameIdentity(credit.storeUrl, credit.title);
    const publishedGame = games.get(id);
    if (publishedGame) {
      if (!publishedGame.sources.includes('Game Credits')) publishedGame.sources.push('Game Credits');
      publishedGame.year = credit.year ?? undefined;
      publishedGame.comingSoon = credit.comingSoon;
      publishedGame.studio = credit.studio;
      publishedGame.platforms = [...credit.platforms];
    } else {
      games.set(id, {
        id, title: credit.title, image: credit.image, url: credit.storeUrl,
        description: credit.genres.join(' · '), tech: [], sources: ['Game Credits'],
        year: credit.year ?? undefined, comingSoon: credit.comingSoon,
        studio: credit.studio, platforms: [...credit.platforms],
      });
    }
  }
  return [...games.values()];
}

export const PORTFOLIO_GAMES = buildPortfolioGames(PUBLISHED_GAMES, GAME_CREDITS);
