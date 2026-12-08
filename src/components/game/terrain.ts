import * as THREE from 'three';
import type { Island } from '@/data/projects';
import { hashString, seededUnit } from '@/lib/procedural';

export function islandSeed(id: string) { return hashString(id) % 1000; }

/** Radius at the waterline. Also used by navigation so terrain and collisions agree. */
export function islandRadius(island: Island, angle: number) {
  const seed = islandSeed(island.id);
  return island.radius * (0.9 + Math.sin(angle * 3 + seed) * 0.05 + Math.cos(angle * 5 - seed) * 0.04);
}

export function islandDockZ(island: Island) {
  return islandRadius(island, Math.PI / 2) + 0.45;
}

export const SHELF_EXTENT = 5.8;

const smooth = (t: number) => { const c = THREE.MathUtils.clamp(t, 0, 1); return c * c * (3 - 2 * c); };

/** A gently undulating, shallow lagoon; the channels stay submerged even between banks. */
export function sampleSeabedHeight(x: number, z: number) {
  return -2.65 + Math.sin(x * 0.085) * Math.cos(z * 0.07) * 0.45
    + Math.sin(x * 0.14 + z * 0.11) * 0.25 + Math.exp(-(x * x + z * z) / 320) * 0.4;
}

/** Low ground, a long beach and a broad submerged shelf, all meeting the SAME seabed. */
export function sampleIslandHeight(island: Island, x: number, z: number) {
  const distance = Math.hypot(x, z);
  const ratio = distance / islandRadius(island, Math.atan2(z, x));
  const peak = 0.48 + seededUnit(island.id, 'height') * 0.12;
  const base = sampleSeabedHeight(x + island.position[0], z + island.position[2]);
  const rings = [0, 0.38, 0.65, 1, 1.45, 2.1, 3.4, SHELF_EXTENT];
  const heights = [peak, peak * 0.95, 0.31, 0, -0.28, -0.7, -1.35, base];
  for (let i = 1; i < rings.length; i++) {
    if (ratio <= rings[i]) {
      const blend = smooth((ratio - rings[i - 1]) / (rings[i] - rings[i - 1]));
      return THREE.MathUtils.lerp(heights[i - 1], heights[i], blend);
    }
  }
  return base;
}

export function sampleTerrainHeight(x: number, z: number, islands: Island[]) {
  let height = sampleSeabedHeight(x, z);
  for (const island of islands) {
    const dx = x - island.position[0], dz = z - island.position[2];
    if (Math.abs(dx) > island.radius * SHELF_EXTENT || Math.abs(dz) > island.radius * SHELF_EXTENT) continue;
    height = Math.max(height, sampleIslandHeight(island, dx, dz));
  }
  return height;
}

/** One continuous surface replaces isolated steep island meshes floating over a deep floor. */
export function createTerrainGeometry(islands: Island[], size: number) {
  const segments = Math.min(320, Math.ceil(size / 0.5));
  const geometry = new THREE.PlaneGeometry(size, size, segments, segments);
  geometry.rotateX(-Math.PI / 2);
  const positions = geometry.attributes.position;
  const colors: number[] = [];
  const sand = new THREE.Color('#e8d5a2');
  const submergedSand = new THREE.Color('#c4c9a1');
  const grass = new THREE.Color('#739a57');
  const deepSand = new THREE.Color('#91ae9b');
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i), z = positions.getZ(i);
    const y = sampleTerrainHeight(x, z, islands);
    positions.setY(i, y);
    const grain = Math.sin(x * 1.7 + Math.cos(z * 0.9)) * 0.018;
    const color = y < 0
      ? deepSand.clone().lerp(submergedSand, smooth((y + 2.8) / 2.5)).lerp(sand, smooth((y + 0.5) / 0.5))
      : sand.clone().lerp(grass, smooth((y - 0.24 + grain) / 0.22));
    color.multiplyScalar(1 + grain);
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}
