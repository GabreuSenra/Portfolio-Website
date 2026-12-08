import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ISLANDS, type Island } from '@/data/projects';
import { BOUNDARY, BOUNDARY_ROCKS, EXTRA_ROCKS, TERRAIN_SIZE } from './worldLayout';
import { createTerrainGeometry, islandRadius } from './terrain';

function RockOutcrop({ x, z, scale = 1, seed = 0 }: { x: number; z: number; scale?: number; seed?: number }) {
  return (
    <group position={[x, 0, z]} rotation={[0, seed * 1.8, 0]}>
      <mesh castShadow receiveShadow position={[0, 0.1 * scale, 0]} scale={[1, 1.5, 0.8]}>
        <dodecahedronGeometry args={[0.7 * scale, 0]} />
        <meshStandardMaterial color={seed % 2 ? '#728b86' : '#8c9a8e'} roughness={1} flatShading />
      </mesh>
      <mesh castShadow receiveShadow position={[0.35 * scale, -0.1, 0.3 * scale]}>
        <dodecahedronGeometry args={[0.42 * scale, 0]} />
        <meshStandardMaterial color="#a4ae97" roughness={1} flatShading />
      </mesh>
    </group>
  );
}

function Terrain({ onIslandClick }: { onIslandClick: (island: Island) => void }) {
  const geometry = useMemo(() => createTerrainGeometry(ISLANDS, TERRAIN_SIZE), []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} receiveShadow castShadow onClick={event => {
      const island = ISLANDS.find(entry => {
        const x = event.point.x - entry.position[0], z = event.point.z - entry.position[2];
        return Math.hypot(x, z) <= islandRadius(entry, Math.atan2(z, x)) + 0.4;
      });
      if (island) { event.stopPropagation(); onIslandClick(island); }
    }}>
      <meshStandardMaterial vertexColors roughness={1} />
    </mesh>
  );
}

function Buoy({ x, z, phase }: { x: number; z: number; phase: number }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.position.y = Math.sin(clock.elapsedTime * 1.2 + phase) * 0.09;
    group.current.rotation.z = Math.sin(clock.elapsedTime + phase) * 0.08;
  });
  return (
    <group ref={group} position={[x, 0, z]}>
      <mesh castShadow position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.15, 0.24, 0.45, 10]} />
        <meshStandardMaterial color="#d87548" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.43, 0]}>
        <sphereGeometry args={[0.075, 8, 6]} />
        <meshStandardMaterial color="#fff0b5" emissive="#ffcf75" emissiveIntensity={0.3} />
      </mesh>
    </group>
  );
}

function DistantBird({ phase }: { phase: number }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.elapsedTime * 0.12 + phase;
    group.current.position.set(Math.sin(t) * 26, 6 + Math.sin(t * 2) * 0.5, Math.cos(t) * 24);
    group.current.rotation.y = -t;
    group.current.rotation.z = Math.sin(t * 5) * 0.1;
  });
  return (
    <group ref={group}>
      {[-1, 1].map(side => (
        <mesh key={side} position={[side * 0.2, 0, 0]} rotation={[0, 0, side * 0.23]}>
          <boxGeometry args={[0.42, 0.035, 0.13]} />
          <meshStandardMaterial color="#edf3df" />
        </mesh>
      ))}
    </group>
  );
}

export default function World({ onIslandClick }: { onIslandClick: (island: Island) => void }) {
  return (
    <group>
      <Terrain onIslandClick={onIslandClick} />
      {BOUNDARY_ROCKS.map(([x, , z, seed]) => <RockOutcrop key={seed} x={x} z={z} scale={0.7 + ((seed * 3 + 11) % 10) / 12} seed={seed} />)}
      {EXTRA_ROCKS.map(([x, z, scale], i) => <RockOutcrop key={`inner-${i}`} x={x} z={z} scale={scale} seed={i} />)}
      <Buoy x={-3} z={2} phase={0} />
      <Buoy x={3} z={-2} phase={2} />
      <DistantBird phase={0} /><DistantBird phase={1.8} /><DistantBird phase={3.4} />
      <hemisphereLight args={['#d9f2ef', '#768d64', 2]} />
      <directionalLight position={[-25, 45, -15]} intensity={3.1} color="#fff0ce" castShadow
        shadow-mapSize={[2048, 2048]} shadow-camera-far={160}
        shadow-camera-left={-BOUNDARY} shadow-camera-right={BOUNDARY}
        shadow-camera-top={BOUNDARY} shadow-camera-bottom={-BOUNDARY}
        shadow-normalBias={0.08} shadow-bias={-0.0002} />
    </group>
  );
}
