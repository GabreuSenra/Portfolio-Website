import { ISLANDS, type Island } from '@/data/projects';
import { SHELF_EXTENT } from './terrain';

// Map bounds and render coverage grow with the generated catalog, never clipping new islands.
export function getWorldBounds(islands: Island[]) {
  const radius = Math.max(44, ...islands.map(island => Math.hypot(island.position[0], island.position[2]) + island.radius * SHELF_EXTENT + 4));
  const terrainSize = (radius + 18) * 2;
  return { radius, terrainSize, waterSize: Math.max(360, terrainSize + 80) };
}
const bounds = getWorldBounds(ISLANDS);
export const BOUNDARY = bounds.radius;
export const TERRAIN_SIZE = bounds.terrainSize;
export const WATER_SIZE = bounds.waterSize;
export const BOUNDARY_ROCKS = Array.from({ length: 40 }, (_, i) => {
  const angle = i / 40 * Math.PI * 2;
  const r = BOUNDARY - 1 + ((i * 7919) % 100) / 50;
  return [Math.cos(angle) * r, 0, Math.sin(angle) * r, i] as [number, number, number, number];
});
export const EXTRA_ROCKS: [number, number, number][] = Array.from({ length: 24 }, (_, i) => {
  const angle = i * 2.399963229728653;
  const radius = 12 + i * 0.9;
  return [Math.cos(angle) * radius, Math.sin(angle) * radius, 0.4 + (i % 4) * 0.09] as [number, number, number];
}).filter(([x, z]) => ISLANDS.every(island => Math.hypot(x - island.position[0], z - island.position[2]) > island.radius + 3.5));
