import { useEffect, useMemo } from 'react';
import type { GroupProps } from '@react-three/fiber';
import * as THREE from 'three';

type TreeProps = { color?: string } & GroupProps;

export function Tree({ color = '#39784b', position, rotation, scale }: TreeProps) {
  const leaf = useMemo(() => {
    const positions: number[] = [], indices: number[] = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6, width = Math.sin(t * Math.PI) * 0.22;
      const y = Math.sin(t * Math.PI) * 0.24 - t * t * 0.6;
      positions.push(t * 1.35, y, -width, t * 1.35, y + 0.06, 0, t * 1.35, y, width);
      if (i < 6) {
        const a = i * 3;
        indices.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return geometry;
  }, []);
  useEffect(() => () => leaf.dispose(), [leaf]);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow position={[0.12, 0.9, 0]} rotation={[0, 0, -0.13]}>
        <cylinderGeometry args={[0.065, 0.12, 1.9, 7]} />
        <meshStandardMaterial color="#9b7651" roughness={1} />
      </mesh>
      <group position={[0.25, 1.8, 0]}>
        {Array.from({ length: 7 }, (_, i) => (
          <mesh key={i} geometry={leaf} rotation={[0, i * Math.PI * 2 / 7, i % 2 * 0.12]} castShadow>
            <meshStandardMaterial color={i % 2 ? '#68a15a' : color} roughness={0.85} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
