import catalog from './game-credits.config.json';
import metadata from './game-credits.generated.json';

export interface CreditMetadata {
  id: string;
  source: string;
  storeId: number;
  title: string;
  image: string;
  year: string | null;
  comingSoon: boolean;
  developer: string;
  genres: string[];
  platforms: string[];
  storeName: string;
  storeUrl: string;
}

export interface GameCredit extends CreditMetadata { studio: string }

/** Only configured credits with matching cached store metadata appear on either page. */
export function getConfiguredCredits(
  config: { games: { id: string; source: string; storeId: number; studioId?: string }[]; studios: { id: string; name: string }[] },
  records: CreditMetadata[],
): GameCredit[] {
  return config.games.flatMap(credit => {
    const game = records.find(entry => entry.id === credit.id && entry.source === credit.source && entry.storeId === credit.storeId);
    if (!game) return [];
    const studio = config.studios.find(entry => entry.id === credit.studioId);
    return [{ ...game, studio: studio?.name ?? game.developer }];
  });
}

export const GAME_CREDITS = getConfiguredCredits(catalog, metadata);
