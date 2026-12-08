import { useRef, useEffect, useMemo } from 'react';
import type { MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ISLANDS } from '@/data/projects';
import { BOUNDARY, BOUNDARY_ROCKS, EXTRA_ROCKS } from './worldLayout';
import { islandDockZ, islandRadius } from './terrain';
import * as THREE from 'three';

const SPEED = 9;
const ISO = 1 / Math.SQRT2;
const DIR_MAP = {
  up: new THREE.Vector3(-ISO, 0, -ISO), down: new THREE.Vector3(ISO, 0, ISO),
  left: new THREE.Vector3(-ISO, 0, ISO), right: new THREE.Vector3(ISO, 0, -ISO),
};
interface PlayerProps {
  onPositionChange: (pos: THREE.Vector3) => void;
  touchInput: MutableRefObject<THREE.Vector2>;
  paused: boolean;
}

function Sail({ width, height }: { width: number; height: number }) {
  const geometry = useMemo(() => {
    const cloth = new THREE.PlaneGeometry(width, height, 10, 8);
    const positions = cloth.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i) / (width * 0.5);
      const y = positions.getY(i) / (height * 0.5);
      positions.setZ(i, (1 - x * x) * (1 - y * y * 0.45) * 0.25);
    }
    cloth.computeVertexNormals();
    return cloth;
  }, [width, height]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} castShadow receiveShadow><meshStandardMaterial color="#fff0ce" roughness={0.95} side={THREE.DoubleSide} /></mesh>;
}

/** Pirate ship made of Three.js primitives */
function PirateShip() {
  return (
    // Envolvemos em um grupo com scale para manter o tamanho compatível com o seu mundo
    <group scale={0.85}>
      
      {/* ── Casco Principal (Hull) ── */}
      {/* Barriga do navio (mais escura, perto da água) */}
      <mesh castShadow receiveShadow position={[0, 0.2, 0]}>
        <boxGeometry args={[0.9, 0.4, 2.2]} />
        <meshStandardMaterial color="#2E190D" roughness={0.8} metalness={0.1} />
      </mesh>
      
      {/* Deck superior (mais largo) */}
      <mesh castShadow receiveShadow position={[0, 0.45, 0]}>
        <boxGeometry args={[1.0, 0.2, 2.4]} />
        <meshStandardMaterial color="#4A2E1B" roughness={0.7} metalness={0.1} />
      </mesh>

      {/* Piso de Madeira (Deck) */}
      <mesh receiveShadow position={[0, 0.56, 0]}>
        <boxGeometry args={[0.9, 0.05, 2.3]} />
        <meshStandardMaterial color="#8A5C2E" roughness={0.9} />
      </mesh>

      {/* ── Proa (Frente / Bow) ── */}
      {/* Bico cônico falso usando box rotacionada */}
      <mesh castShadow position={[0, 0.32, -1.25]} rotation={[0, Math.PI / 4, 0]}>
        <boxGeometry args={[0.7, 0.45, 0.7]} />
        <meshStandardMaterial color="#3A2012" roughness={0.8} />
      </mesh>
      
      {/* Bowsprit (Aquele mastro inclinado que sai da frente do navio) */}
      <mesh castShadow position={[0, 0.65, -1.6]} rotation={[-1.2, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.06, 1.2, 8]} />
        <meshStandardMaterial color="#2E190D" roughness={0.8} />
      </mesh>

      {/* ── Popa (Traseira / Stern / Cabine do Capitão) ── */}
      {/* Estrutura da Cabine */}
      <mesh castShadow receiveShadow position={[0, 0.8, 0.85]}>
        <boxGeometry args={[0.85, 0.6, 0.7]} />
        <meshStandardMaterial color="#3A2012" roughness={0.7} />
      </mesh>
      
      {/* Teto da Cabine */}
      <mesh castShadow receiveShadow position={[0, 1.15, 0.85]}>
        <boxGeometry args={[0.95, 0.1, 0.8]} />
        <meshStandardMaterial color="#2E190D" roughness={0.8} />
      </mesh>

      {/* Janelas da Cabine (Brilhantes / Emissivas) */}
      {[-0.25, 0, 0.25].map((x, i) => (
        <mesh key={`win-${i}`} position={[x, 0.85, 1.21]}>
          <planeGeometry args={[0.15, 0.25]} />
          <meshStandardMaterial 
            color="#FFD166" 
            emissive="#FF9F1C" 
            emissiveIntensity={1.5} 
            toneMapped={false} 
          />
        </mesh>
      ))}

      {/* Friso Dourado (Trim) contornando a cabine */}
      <mesh position={[0, 1.05, 0.85]}>
        <boxGeometry args={[0.9, 0.05, 0.75]} />
        <meshStandardMaterial color="#D4AF37" roughness={0.4} metalness={0.8} />
      </mesh>

      {/* ── Mastros ── */}
      {/* Mastro Principal (Main Mast) */}
      <mesh castShadow position={[0, 1.5, 0.1]}>
        <cylinderGeometry args={[0.05, 0.08, 2.2, 8]} />
        <meshStandardMaterial color="#2E190D" roughness={0.8} />
      </mesh>
      <mesh castShadow position={[0, 2.1, 0.1]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.03, 0.03, 1.4, 6]} />
        <meshStandardMaterial color="#2E190D" roughness={0.8} />
      </mesh>

      {/* Mastro Frontal (Fore Mast) */}
      <mesh castShadow position={[0, 1.2, -0.7]}>
        <cylinderGeometry args={[0.04, 0.06, 1.6, 8]} />
        <meshStandardMaterial color="#2E190D" roughness={0.8} />
      </mesh>
      <mesh castShadow position={[0, 1.7, -0.7]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.025, 0.025, 1.0, 6]} />
        <meshStandardMaterial color="#2E190D" roughness={0.8} />
      </mesh>

      {/* ── Velas Estufadas (Sails) ── */}
      {/* DICA: Usamos um cilindro aberto cortado ao meio (thetaLength = PI) e esmagado no eixo Z para simular o vento! */}
      
      {/* Vela Principal */}
      <group position={[0, 1.55, -0.05]}><Sail width={1.4} height={1} /></group>
      
      {/* Vela Frontal */}
      <group position={[0, 1.2, -0.8]}><Sail width={1} height={0.8} /></group>

      {/* ── Bandeira Pirata ── */}
      <group position={[0, 2.7, 0.1]}>
        <mesh position={[0.2, 0, -0.1]} rotation={[0, 0, 0.15]}>
          <planeGeometry args={[0.4, 0.25]} />
          <meshStandardMaterial color="#111111" side={THREE.DoubleSide} />
        </mesh>
        {/* Marca vermelha macabra na bandeira */}
        <mesh position={[0.2, 0, -0.09]}>
          <planeGeometry args={[0.15, 0.15]} />
          <meshStandardMaterial color="#E63946" />
        </mesh>
      </group>

      {/* ── Bateria de Canhões (Broadside) ── */}
      {[-0.6, 0, 0.6].map((zOff, i) => (
        <group key={`cannons-${i}`}>
          {/* Bombordo (Esquerda) */}
          <mesh castShadow position={[-0.52, 0.45, zOff]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.05, 0.3, 8]} />
            <meshStandardMaterial color="#1A1A1A" metalness={0.8} roughness={0.3} />
          </mesh>
          {/* Estibordo (Direita) */}
          <mesh castShadow position={[0.52, 0.45, zOff]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.05, 0.04, 0.3, 8]} />
            <meshStandardMaterial color="#1A1A1A" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      ))}

    </group>
  );
}

export default function Player({ onPositionChange, touchInput, paused }: PlayerProps) {
  const groupRef = useRef<THREE.Group>(null);
  const position = useRef(new THREE.Vector3());
  const facing = useRef(0);
  const keys = useRef<Record<string, boolean>>({});
  const move = useMemo(() => new THREE.Vector3(), []);
  const cameraTarget = useMemo(() => new THREE.Vector3(), []);
  const { camera } = useThree();

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement)?.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
      keys.current[event.code] = true;
    };
    const up = (event: KeyboardEvent) => { keys.current[event.code] = false; };
    const reset = () => { keys.current = {}; touchInput.current.set(0, 0); };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', reset);
    return () => {
      window.removeEventListener('keydown', down); window.removeEventListener('keyup', up);
      window.removeEventListener('blur', reset);
    };
  }, [touchInput]);

  useFrame(({ clock }, frameDelta) => {
    const delta = Math.min(frameDelta, 0.05);
    move.set(0, 0, 0);
    if (!paused) {
      const input = keys.current;
      if (input.KeyW || input.ArrowUp) move.add(DIR_MAP.up);
      if (input.KeyS || input.ArrowDown) move.add(DIR_MAP.down);
      if (input.KeyA || input.ArrowLeft) move.add(DIR_MAP.left);
      if (input.KeyD || input.ArrowRight) move.add(DIR_MAP.right);
      move.addScaledVector(DIR_MAP.right, touchInput.current.x);
      move.addScaledVector(DIR_MAP.down, touchInput.current.y);
    }
    if (move.lengthSq() > 0) {
      move.normalize();
      const angle = Math.atan2(-move.x, -move.z);
      const diff = Math.atan2(Math.sin(angle - facing.current), Math.cos(angle - facing.current));
      facing.current += diff * (1 - Math.exp(-delta * 10));
      const collides = (x: number, z: number) => {
        for (const island of ISLANDS) {
          const dx = x - island.position[0], dz = z - island.position[2];
          if (Math.hypot(dx, dz) < islandRadius(island, Math.atan2(dz, dx)) + 0.8) return true;
          if (Math.abs(dx) < 0.85 && Math.abs(dz - islandDockZ(island)) < 1.45) return true;
        }
        for (const [rx, , rz, seed] of BOUNDARY_ROCKS) {
          const scale = 0.7 + ((seed * 3 + 11) % 10) / 12;
          if (Math.hypot(x - rx, z - rz) < 0.8 + 0.7 * scale) return true;
        }
        for (const [rx, rz, scale] of EXTRA_ROCKS) {
          if (Math.hypot(x - rx, z - rz) < 0.8 + 0.7 * scale) return true;
        }
        return false;
      };
      const dx = move.x * SPEED * delta, dz = move.z * SPEED * delta;
      if (!collides(position.current.x + dx, position.current.z)) position.current.x += dx;
      if (!collides(position.current.x, position.current.z + dz)) position.current.z += dz;
      const distance = Math.hypot(position.current.x, position.current.z);
      if (distance > BOUNDARY - 1) position.current.multiplyScalar((BOUNDARY - 1) / distance);
    }
    const t = clock.elapsedTime;
    if (groupRef.current) {
      const boat = groupRef.current;
      boat.position.lerp(position.current, 1 - Math.exp(-delta * 12));
      boat.position.y = Math.sin(t * 1.1 + boat.position.x * 0.62 + boat.position.z * 0.28) * 0.075;
      boat.rotation.set(Math.cos(t * 1.4) * 0.025, facing.current, Math.sin(t * 1.2) * 0.04);
      onPositionChange(boat.position);
    }
    cameraTarget.set(position.current.x + 20, 24, position.current.z + 20);
    camera.position.lerp(cameraTarget, 1 - Math.exp(-delta * 5));
    camera.lookAt(position.current);
  });
  return <group ref={groupRef}><PirateShip /></group>;
}
