import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

// Run the production TS modules with Node's test runner, without a second test
// framework, network access, or generated files in the repository.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const cache = new Map();
function load(specifier, parent = root + '/entry.ts') {
  if (!specifier.startsWith('.') && !specifier.startsWith('@/')) return require(specifier);
  const base = specifier.startsWith('@/') ? resolve(root, 'src', specifier.slice(2)) : resolve(dirname(parent), specifier);
  const file = [base, base + '.ts', base + '.json'].find(path => existsSync(path));
  assert.ok(file, `Module found: ${specifier}`);
  if (cache.has(file)) return cache.get(file).exports;
  const module = { exports: {} };
  cache.set(file, module);
  if (extname(file) === '.json') module.exports = JSON.parse(readFileSync(file, 'utf8'));
  else {
    const output = ts.transpileModule(readFileSync(file, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
    }).outputText;
    new Function('require', 'module', 'exports', output)(value => load(value, file), module, module.exports);
  }
  return module.exports;
}

const { PUBLISHED_GAMES } = load('@/data/published-games');
const { GAME_CREDITS, getConfiguredCredits } = load('@/data/game-credits');
const { PORTFOLIO_GAMES, buildPortfolioGames, gameIdentity } = load('@/data/portfolio-games');
const { ISLANDS, LINK_ISLANDS, PROJECT_ISLANDS, createProjectIslands } = load('@/data/projects');
const { getWorldBounds, EXTRA_ROCKS } = load('@/components/game/worldLayout');
const { SHELF_EXTENT, islandRadius, sampleIslandHeight, sampleTerrainHeight, sampleSeabedHeight, createTerrainGeometry } = load('@/components/game/terrain');

test('islands exactly cover the union of Published Games and configured Game Credits', () => {
  const expected = new Set([...PUBLISHED_GAMES.map(game => gameIdentity(game.liveUrl, game.title)), ...GAME_CREDITS.map(game => gameIdentity(game.storeUrl, game.title))]);
  assert.deepEqual(new Set(PROJECT_ISLANDS.map(island => island.id)), expected);
  assert.equal(PROJECT_ISLANDS.length, expected.size);
  assert.deepEqual(ISLANDS.filter(island => island.type === 'link'), LINK_ISLANDS);
  for (const published of PUBLISHED_GAMES) {
    const island = PROJECT_ISLANDS.find(entry => entry.id === gameIdentity(published.liveUrl, published.title));
    assert.equal(island.title, published.title);
    assert.equal(island.description, published.description);
    assert.equal(island.image, published.image);
    assert.deepEqual(island.tech, published.technologies);
  }
});

test('equivalent store URLs merge memberships while retaining published copy and credit metadata', () => {
  assert.equal(gameIdentity('https://store.steampowered.com/app/3420070/Cozy_Littlequarium/?beta=0'), gameIdentity('https://store.steampowered.com/app/3420070/'));
  assert.equal(gameIdentity('https://apps.apple.com/us/app/dom/id922558758?l=en'), gameIdentity('https://apps.apple.com/app/id922558758'));
  for (const credit of GAME_CREDITS) {
    const game = PORTFOLIO_GAMES.find(entry => entry.id === gameIdentity(credit.storeUrl, credit.title));
    assert.ok(game.sources.includes('Game Credits'));
    assert.equal(game.studio, credit.studio);
    assert.deepEqual(game.platforms, credit.platforms);
  }
  const shared = PORTFOLIO_GAMES.find(game => game.id === 'steam-3420070');
  assert.deepEqual(shared.sources, ['Published', 'Game Credits']);
});

test('a game without a page yet gets one island, no link, and both memberships', () => {
  const published = { ...PUBLISHED_GAMES[0], id: 998, title: 'Upcoming', image: null, liveUrl: null, gameUrl: null };
  const record = { ...GAME_CREDITS[0], id: 'upcoming', source: 'tbd', storeId: null, title: 'Upcoming', image: null, storeUrl: null };
  const credits = getConfiguredCredits({ games: [{ id: 'upcoming', source: 'tbd' }], studios: [] }, [record]);
  assert.equal(credits.length, 1);
  const games = buildPortfolioGames([published], credits);
  assert.equal(games.length, 1);
  assert.equal(games[0].url, null);
  assert.deepEqual(games[0].sources, ['Published', 'Game Credits']);
});

test('adding, editing and removing catalog entries updates the island set automatically', () => {
  const added = { ...PUBLISHED_GAMES[0], id: 999, title: 'New published project', liveUrl: 'https://example.com/new-project' };
  const grown = createProjectIslands(buildPortfolioGames([...PUBLISHED_GAMES, added], GAME_CREDITS));
  assert.equal(grown.length, PROJECT_ISLANDS.length + 1);
  assert.equal(grown.find(game => game.url === added.liveUrl).title, added.title);
  const credit = { ...GAME_CREDITS[0], id: 'new-credit', storeId: 999999, title: 'New credit', storeUrl: 'https://store.steampowered.com/app/999999/' };
  const configured = getConfiguredCredits({ games: [{ id: credit.id, source: credit.source, storeId: credit.storeId }], studios: [] }, [credit, ...GAME_CREDITS]);
  assert.equal(configured.length, 1, 'stale unconfigured cache entries are excluded');
  const newIsland = createProjectIslands(buildPortfolioGames([], configured));
  assert.equal(newIsland[0].title, credit.title);
  assert.deepEqual(createProjectIslands(buildPortfolioGames([], [])), []);
  assert.deepEqual(getConfiguredCredits({ games: [{ id: credit.id, source: credit.source, storeId: 1 }], studios: [] }, [credit]), []);
});

test('layout is deterministic across catalog reordering and reserves spawn, links and channels', () => {
  assert.deepEqual(createProjectIslands([...PORTFOLIO_GAMES].reverse()), PROJECT_ISLANDS);
  const games = Array.from({ length: 80 }, (_, i) => ({ ...PORTFOLIO_GAMES[0], id: `stress-${i}`, sources: [i % 2 ? 'Published' : 'Game Credits'] }));
  const islands = createProjectIslands(games);
  assert.equal(islands.length, games.length);
  const bounds = getWorldBounds([...islands, ...LINK_ISLANDS]);
  assert.ok(bounds.radius > 44, 'world expands for additional projects');
  for (let i = 0; i < islands.length; i++) {
    const island = islands[i];
    assert.ok(Math.hypot(island.position[0], island.position[2]) >= 9);
    assert.ok(Math.hypot(island.position[0], island.position[2]) + island.radius * SHELF_EXTENT < bounds.radius);
    for (const other of [...islands.slice(i + 1), ...LINK_ISLANDS]) {
      assert.ok(Math.hypot(island.position[0] - other.position[0], island.position[2] - other.position[2]) >= 11);
    }
  }
  assert.ok(bounds.waterSize > bounds.terrainSize);
});

test('low islands meet broad shallow shelves and the seabed without cliffs or seams', () => {
  assert.ok(sampleTerrainHeight(0, 0, ISLANDS) < -1, 'spawn stays navigable');
  for (const island of ISLANDS) {
    assert.ok(sampleIslandHeight(island, 0, 0) <= 0.61);
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 8) {
      const radius = islandRadius(island, angle);
      const at = distance => sampleIslandHeight(island, Math.cos(angle) * distance, Math.sin(angle) * distance);
      assert.ok(Math.abs(at(radius)) < 0.00001, 'collision contour matches the waterline');
      assert.ok(at(radius * 1.45) > -0.3, 'long ankle-deep beach');
      assert.ok(at(radius * 2.1) > -0.71, 'wide shallow shelf');
      let previous = at(0);
      for (let distance = 0.1; distance <= radius * (SHELF_EXTENT + 0.1); distance += 0.1) {
        const height = at(distance);
        assert.ok(Math.abs(height - previous) / 0.1 < 0.65, `gentle radial grade: ${island.title} at ${distance}`);
        previous = height;
      }
      const x = Math.cos(angle) * radius * SHELF_EXTENT, z = Math.sin(angle) * radius * SHELF_EXTENT;
      assert.ok(Math.abs(at(radius * SHELF_EXTENT) - sampleSeabedHeight(x + island.position[0], z + island.position[2])) < 0.00001);
    }
  }
  for (const [x, z] of EXTRA_ROCKS) assert.ok(ISLANDS.every(island => Math.hypot(x - island.position[0], z - island.position[2]) > island.radius + 3.5));
});

test('the continuous terrain has finite geometry and no unregistered dry islands', () => {
  const geometry = createTerrainGeometry(ISLANDS, 110);
  const position = geometry.attributes.position;
  for (const value of position.array) assert.ok(Number.isFinite(value));
  for (const value of geometry.attributes.normal.array) assert.ok(Number.isFinite(value));
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), z = position.getZ(i);
    if (position.getY(i) > 0.01) {
      assert.ok(ISLANDS.some(island => {
        const dx = x - island.position[0], dz = z - island.position[2];
        return Math.hypot(dx, dz) <= islandRadius(island, Math.atan2(dz, dx)) + 0.05;
      }));
    }
  }
  geometry.dispose();
});
