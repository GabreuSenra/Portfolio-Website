import assert from "node:assert/strict";
import test from "node:test";
import { fetchGame, syncGames } from "./sync-game-credits.mjs";

const steamGame = { id: "cozy", source: "steam", storeId: 3420070 };
const mobileGame = { id: "dominations", source: "app-store", storeId: 922558758 };
const logger = { log() {}, warn() {} };
const jsonResponse = (data) => ({ ok: true, json: async () => data });
const steamResponse = {
  3420070: {
    success: true,
    data: {
      steam_appid: 3420070,
      name: "Cozy Littlequarium",
      header_image: "https://example.com/header.jpg",
      developers: ["Studio", "Developer"],
      release_date: { date: "Nov 10, 2025", coming_soon: false },
      genres: [{ description: "Simulation" }],
      platforms: { windows: true, mac: false, linux: false },
    },
  },
};

test("Steam imports store fields and falls back to header when library art is unavailable", async () => {
  const data = await fetchGame(steamGame, async (_url, options) => (
    options.method === "HEAD" ? { ok: false } : jsonResponse(steamResponse)
  ));
  assert.equal(data.title, "Cozy Littlequarium");
  assert.equal(data.year, "2025");
  assert.equal(data.image, "https://example.com/header.jpg");
  assert.deepEqual(data.platforms, ["Windows"]);
  assert.deepEqual(data.genres, ["Simulation"]);
  assert.equal(data.developer, "Studio, Developer");
});

test("Steam uses library cover only when it is an image", async () => {
  const data = await fetchGame(steamGame, async (_url, options) => (
    options.method === "HEAD"
      ? { ok: true, headers: new Headers({ "content-type": "image/jpeg" }) }
      : jsonResponse(steamResponse)
  ));
  assert.match(data.image, /library_600x900\.jpg$/);
});

test("Steam finds the library cover of newer apps, which is not at the fixed address", async () => {
  const cover = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3420070/abc/library_capsule.jpg?t=1";
  const data = await fetchGame(steamGame, async (url, options) => {
    if (options.method === "HEAD") {
      return url === cover
        ? { ok: true, headers: new Headers({ "content-type": "image/jpeg" }) }
        : { ok: false };
    }
    if (url.includes("IStoreBrowseService")) {
      return jsonResponse({ response: { store_items: [{ assets: {
        asset_url_format: "steam/apps/3420070/${FILENAME}?t=1",
        library_capsule: "abc/library_capsule.jpg",
      } }] } });
    }
    return jsonResponse(steamResponse);
  });
  assert.equal(data.image, cover);
});

test("App Store uses original release date and does not infer Android from an iOS listing", async () => {
  const data = await fetchGame(mobileGame, async () => jsonResponse({ results: [{
    trackId: 922558758,
    trackName: "DomiNations",
    artworkUrl512: "https://example.com/icon.jpg",
    releaseDate: "2015-04-01T19:25:41Z",
    currentVersionReleaseDate: "2026-12-01T00:00:00Z",
    genres: ["Games", "Entertainment", "Action", "Strategy"],
    sellerName: "Current publisher",
  }] }));
  assert.equal(data.year, "2015");
  assert.deepEqual(data.platforms, ["iOS"]);
  assert.deepEqual(data.genres, ["Action", "Strategy"]);
  assert.equal(data.storeUrl, "https://apps.apple.com/app/id922558758");
});

test("API failure preserves cached games in catalog order and removes deleted entries", async () => {
  const previous = [
    { ...mobileGame, title: "DomiNations" },
    { id: "removed", source: "steam", storeId: 1 },
    { ...steamGame, title: "Cozy Littlequarium" },
  ];
  const result = await syncGames([steamGame, mobileGame], previous, {
    fetcher: async () => { throw new Error("Offline"); }, logger,
  });
  assert.deepEqual(result.map((game) => game.title), ["Cozy Littlequarium", "DomiNations"]);
});

test("a new game or changed store ID cannot silently reuse unrelated cached data", async () => {
  await assert.rejects(syncGames([steamGame], [{ ...steamGame, storeId: 1 }], {
    fetcher: async () => ({ ok: false, status: 503 }), logger,
  }), /No cached metadata available/);
});

test("a game without a store page uses the catalog title and never calls a store", async () => {
  const fetcher = async () => { throw new Error("Unexpected request"); };
  const data = await fetchGame({ id: "upcoming", source: "tbd", title: "Upcoming" }, fetcher);
  assert.equal(data.title, "Upcoming");
  assert.equal(data.storeName, "TBD");
  assert.equal(data.storeUrl, null);
  assert.equal(data.storeId, null);
  assert.equal(data.image, null);
  await assert.rejects(fetchGame({ id: "upcoming", source: "tbd" }, fetcher), /Missing title/);
});

test("duplicate catalog IDs and mismatched store responses are rejected", async () => {
  await assert.rejects(syncGames([steamGame, steamGame]), /IDs must be unique/);
  await assert.rejects(fetchGame(mobileGame, async () => jsonResponse({
    results: [{ trackId: 1, trackName: "Unrelated app" }],
  })), /was not found/);
});
