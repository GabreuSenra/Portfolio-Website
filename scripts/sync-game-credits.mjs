import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const configUrl = new URL("../src/data/game-credits.config.json", import.meta.url);
const cacheUrl = new URL("../src/data/game-credits.generated.json", import.meta.url);

function requiredText(value, field) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`Missing ${field} in store response`);
  }
  return value.trim();
}

function artworkUrl(value) {
  const url = new URL(requiredText(value, "artwork"));
  if (url.protocol !== "https:") throw new Error("Artwork must use HTTPS");
  return url.href;
}

async function getJson(url, fetcher) {
  const response = await fetcher(url, { signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(`Store returned HTTP ${response.status}`);
  return response.json();
}

async function isImage(url, fetcher) {
  try {
    const response = await fetcher(url, { method: "HEAD", signal: AbortSignal.timeout(8000) });
    return response.ok && Boolean(response.headers.get("content-type")?.startsWith("image/"));
  } catch {
    return false;
  }
}

/** Vertical library art. Older apps use a fixed address; newer ones have a hash that only the store API knows. */
async function steamCover(storeId, fetcher) {
  const fixed = `https://cdn.akamai.steamstatic.com/steam/apps/${storeId}/library_600x900.jpg`;
  if (await isImage(fixed, fetcher)) return fixed;

  try {
    const query = new URLSearchParams({ input_json: JSON.stringify({
      ids: [{ appid: storeId }],
      context: { language: "english", country_code: "US" },
      data_request: { include_assets: true },
    }) });
    const result = await getJson(`https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?${query}`, fetcher);
    const assets = result.response?.store_items?.[0]?.assets;
    if (!assets?.asset_url_format || !assets.library_capsule) return null;
    const path = assets.asset_url_format.replace("${FILENAME}", assets.library_capsule);
    const cover = artworkUrl(`https://shared.akamai.steamstatic.com/store_item_assets/${path}`);
    return await isImage(cover, fetcher) ? cover : null;
  } catch {
    return null;
  }
}

export async function fetchGame(game, fetcher = fetch) {
  // No store page yet: only the title from the catalog is known, so nothing is fetched.
  if (game.source === "tbd") {
    if (!game.title?.trim()) throw new Error(`Missing title for ${game.id}`);
    return {
      id: game.id,
      source: game.source,
      storeId: null,
      title: game.title.trim(),
      image: null,
      year: null,
      comingSoon: false,
      developer: "",
      genres: [],
      platforms: [],
      storeName: "TBD",
      storeUrl: null,
    };
  }

  if (!Number.isSafeInteger(game.storeId) || game.storeId <= 0) {
    throw new Error(`Invalid store ID for ${game.id}`);
  }

  if (game.source === "steam") {
    const result = await getJson(
      `https://store.steampowered.com/api/appdetails?appids=${game.storeId}&l=english&cc=us`,
      fetcher,
    );
    const entry = result[game.storeId];
    if (!entry?.success || entry.data?.steam_appid !== game.storeId) {
      throw new Error(`Steam app ${game.storeId} was not found`);
    }
    const data = entry.data;
    // Some Steam apps do not provide library art. Their store header is the fallback.
    const header = artworkUrl(data.header_image);
    const image = await steamCover(game.storeId, fetcher) ?? header;

    return {
      id: game.id,
      source: game.source,
      storeId: game.storeId,
      title: requiredText(data.name, "title"),
      image,
      year: data.release_date?.date?.match(/\b\d{4}\b/)?.[0] ?? null,
      comingSoon: Boolean(data.release_date?.coming_soon),
      developer: (data.developers ?? []).join(", "),
      genres: (data.genres ?? []).map((genre) => genre.description),
      platforms: Object.entries(data.platforms ?? {})
        .filter(([, supported]) => supported)
        .map(([platform]) => ({ windows: "Windows", mac: "macOS", linux: "Linux" })[platform])
        .filter(Boolean),
      storeName: "Steam",
      storeUrl: `https://store.steampowered.com/app/${game.storeId}/`,
    };
  }

  if (game.source === "app-store") {
    const result = await getJson(
      `https://itunes.apple.com/lookup?id=${game.storeId}&country=us`,
      fetcher,
    );
    const data = result.results?.find((entry) => entry.trackId === game.storeId);
    if (!data) throw new Error(`App Store app ${game.storeId} was not found`);
    return {
      id: game.id,
      source: game.source,
      storeId: game.storeId,
      title: requiredText(data.trackName, "title"),
      image: artworkUrl(data.artworkUrl512 ?? data.artworkUrl100),
      year: data.releaseDate?.match(/^\d{4}/)?.[0] ?? null,
      comingSoon: false,
      developer: data.sellerName ?? data.artistName ?? "",
      genres: (data.genres ?? []).filter((genre) => !["Games", "Entertainment"].includes(genre)),
      platforms: ["iOS"],
      storeName: "App Store",
      storeUrl: `https://apps.apple.com/app/id${game.storeId}`,
    };
  }

  throw new Error(`Unsupported source: ${game.source}`);
}

export async function syncGames(games, previous = [], { fetcher = fetch, logger = console } = {}) {
  if (new Set(games.map((game) => game.id)).size !== games.length) {
    throw new Error("Game IDs must be unique");
  }
  return Promise.all(games.map(async (game) => {
    try {
      const metadata = await fetchGame(game, fetcher);
      logger.log(`Updated ${metadata.title} (${metadata.storeName})`);
      return metadata;
    } catch (error) {
      // Do not reuse metadata belonging to a different store ID or provider.
      const cached = previous.find((entry) => entry.id === game.id
        && entry.source === game.source && entry.storeId === game.storeId);
      if (!cached) throw new Error(`${game.id}: ${error.message}. No cached metadata available.`);
      logger.warn(`${game.id}: ${error.message}. Keeping cached metadata.`);
      return cached;
    }
  }));
}

async function main() {
  const config = JSON.parse(await readFile(configUrl, "utf8"));
  let previous = [];
  try {
    previous = JSON.parse(await readFile(cacheUrl, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const games = await syncGames(config.games, previous);
  await writeFile(cacheUrl, `${JSON.stringify(games, null, 2)}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
