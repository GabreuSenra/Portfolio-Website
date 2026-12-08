import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Island as IslandData, GENRE_CLUSTERS } from '@/data/projects';
import { Tree } from './Tree';
import { islandDockZ, islandSeed, sampleIslandHeight } from './terrain';

interface IslandProps { project: IslandData; isNear: boolean; onClick: () => void }

function Lighthouse({ color, groundHeight }: { color: string; groundHeight: number }) {
  return (
    <group position={[0, groundHeight, 0]}>
      <mesh castShadow position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.26, 0.45, 1.7, 12]} />
        <meshStandardMaterial color="#f3ead2" roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0, 1.05, 0]}>
        <cylinderGeometry args={[0.33, 0.36, 0.3, 12]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.85, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.34, 8]} />
        <meshStandardMaterial color="#ffe9ab" emissive="#ffca72" emissiveIntensity={0.8} />
      </mesh>
      <mesh castShadow position={[0, 2.12, 0]}>
        <coneGeometry args={[0.43, 0.35, 8]} />
        <meshStandardMaterial color="#314c50" roughness={0.8} />
      </mesh>
    </group>
  );
}

export default function Island({ project, isNear, onClick }: IslandProps) {
  const marker = useRef<THREE.Mesh>(null);
  const seed = islandSeed(project.id);
  const color = GENRE_CLUSTERS[project.genre].color;
  const groundHeight = (x: number, z: number) => sampleIslandHeight(project, x, z);
  useFrame(({ clock }, delta) => {
    if (!marker.current) return;
    marker.current.position.y = 3.1 + Math.sin(clock.elapsedTime * 1.6 + seed) * 0.12;
    marker.current.rotation.y += delta * 0.5;
    const scale = THREE.MathUtils.damp(marker.current.scale.x, isNear ? 1.4 : 1, 6, delta);
    marker.current.scale.setScalar(scale);
  });
  return (
    <group position={project.position} onClick={event => { event.stopPropagation(); onClick(); }}>
      {project.type === 'link' ? <Lighthouse color={color} groundHeight={groundHeight(0, 0)} /> : (
        <>
          <Tree position={[-0.65, groundHeight(-0.65, -0.3), -0.3]} rotation={[0, seed, 0]} scale={0.9} />
          <Tree position={[0.65, groundHeight(0.65, 0.5), 0.5]} rotation={[0, seed + 2, 0]} scale={0.65} />
          <mesh castShadow position={[0.6, groundHeight(0.6, -0.6) + 0.2, -0.6]} scale={[0.6, 0.75, 0.5]}>
            <dodecahedronGeometry args={[0.7, 0]} />
            <meshStandardMaterial color="#8b9690" roughness={1} flatShading />
          </mesh>
        </>
      )}
      <group position={[0, 0.24, islandDockZ(project)]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.85, 0.14, 1.6]} />
          <meshStandardMaterial color="#99744b" roughness={0.95} />
        </mesh>
        {[-0.32, 0.32].map(x => (
          <mesh key={x} castShadow position={[x, -0.35, 0.55]}>
            <cylinderGeometry args={[0.065, 0.065, 1.1, 6]} />
            <meshStandardMaterial color="#594a36" roughness={1} />
          </mesh>
        ))}
      </group>
      <mesh castShadow position={[-1.3, groundHeight(-1.3, 0.8) + 0.9, 0.8]}>
        <cylinderGeometry args={[0.025, 0.035, 1.8, 5]} />
        <meshStandardMaterial color="#785f44" />
      </mesh>
      <mesh position={[-1.05, groundHeight(-1.3, 0.8) + 1.55, 0.8]} rotation={[0, 0, -0.08]}>
        <planeGeometry args={[0.55, 0.36]} />
        <meshStandardMaterial color={color} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={marker} position={[0, 3.1, 0]}>
        <octahedronGeometry args={[0.17]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={isNear ? 1.5 : 0.25} />
      </mesh>
    </group>
  );
}
