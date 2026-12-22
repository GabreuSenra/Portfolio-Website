import { Canvas, useThree } from '@react-three/fiber';
import { OrthographicCamera } from '@react-three/drei';
import { Suspense, useState, useCallback, useEffect, useRef } from 'react';
import * as THREE from 'three';
import Player from './Player';
import IslandMesh from './Island';
import World from './World';
import OceanWater from './OceanWater';
import { BOUNDARY } from './worldLayout';
import { ISLANDS, Island } from '@/data/projects';
import ProjectCard from '@/components/hud/ProjectCard';
import LinksPanel from '@/components/hud/LinksPanel';
import GameControls from '@/components/hud/GameControls';

function Camera() {
  const { size } = useThree();
  return <OrthographicCamera makeDefault position={[20, 24, 20]} zoom={Math.max(15, Math.min(25, size.width / 52))} near={0.1} far={Math.max(350, BOUNDARY * 3)} />;
}

export default function GameScene() {
  const playerPosition = useRef(new THREE.Vector3());
  const touchInput = useRef(new THREE.Vector2());
  const [nearIsland, setNearIsland] = useState<Island | null>(null);
  const [linksPanelOpen, setLinksPanelOpen] = useState(false);
  const [detailed, setDetailed] = useState(() => window.innerWidth >= 768);

  const handlePositionChange = useCallback((pos: THREE.Vector3) => {
    playerPosition.current.copy(pos);
    let closest: Island | null = null;
    let minDist = 6.2;
    for (const island of ISLANDS) {
      const dist = Math.hypot(pos.x - island.position[0], pos.z - island.position[2]);
      if (dist < minDist) { minDist = dist; closest = island; }
    }
    setNearIsland(previous => previous?.id === closest?.id ? previous : closest);
  }, []);

  const handleInteract = useCallback((island: Island) => {
    if (!island.url) return;
    const url = island.url.startsWith('/') ? `${import.meta.env.BASE_URL}${island.url.slice(1)}` : island.url;
    window.open(url, '_blank', 'noopener,noreferrer');
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Escape') { setLinksPanelOpen(false); return; }
      if ((event.target as HTMLElement)?.closest('button, a, input, textarea, select')) return;
      if ((event.code === 'Space' || event.code === 'Enter') && nearIsland && !event.repeat) {
        event.preventDefault(); handleInteract(nearIsland);
      }
      if (event.code === 'Tab') {
        event.preventDefault(); setLinksPanelOpen(previous => !previous);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [nearIsland, handleInteract]);

  return (
    <div className="relative w-full h-full select-none" style={{ background: '#197f91' }}>
      <Canvas shadows dpr={[1, 1.5]} gl={{ antialias: true, alpha: false }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; }}>
        <color attach="background" args={['#b9ddd7']} />
        <Camera />
        <Suspense fallback={null}>
          <World onIslandClick={handleInteract} />
          <Player onPositionChange={handlePositionChange} touchInput={touchInput} paused={linksPanelOpen} />
          {ISLANDS.map(island => <IslandMesh key={island.id} project={island} isNear={nearIsland?.id === island.id} onClick={() => handleInteract(island)} />)}
          <OceanWater playerPosition={playerPosition} detailed={detailed} />
        </Suspense>
      </Canvas>
      <ProjectCard project={nearIsland} onInteract={handleInteract} />
      <GameControls linksPanelOpen={linksPanelOpen} onToggleLinks={() => setLinksPanelOpen(previous => !previous)}
        detailed={detailed} onToggleDetail={() => setDetailed(previous => !previous)} touchInput={touchInput} />
      <LinksPanel isOpen={linksPanelOpen} onClose={() => setLinksPanelOpen(false)} />
    </div>
  );
}
