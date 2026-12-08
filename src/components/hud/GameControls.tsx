import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpLeft, Link as LinkIcon, Waves } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { MutableRefObject } from 'react';
import * as THREE from 'three';
import { GENRE_CLUSTERS, ISLANDS, PROJECT_ISLANDS } from '@/data/projects';

interface GameControlsProps {
  linksPanelOpen: boolean;
  onToggleLinks: () => void;
  detailed: boolean;
  onToggleDetail: () => void;
  touchInput: MutableRefObject<THREE.Vector2>;
}

const glass = { background: 'rgba(10, 43, 48, 0.83)', backdropFilter: 'blur(16px)', border: '1px solid rgba(213, 243, 223, 0.18)' };
const categories = Object.values(GENRE_CLUSTERS).map(category => ({
  ...category,
  count: ISLANDS.filter(island => island.sources?.some(source => source === category.label) || island.genre === category.label).length,
}));

export default function GameControls({ linksPanelOpen, onToggleLinks, detailed, onToggleDetail, touchInput }: GameControlsProps) {
  return (
    <>
      <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-30">
        <Link to="/games" className="inline-flex items-center gap-1.5 text-xs text-[#e2f1df] hover:text-white mb-3 rounded-lg px-2.5 py-1.5" style={glass}>
          <ArrowUpLeft size={13} /> Back to portfolio
        </Link>
        <div className="px-4 py-3 rounded-2xl" style={glass}>
          <p className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.3em] text-[#b8dac9]">Gabriel Senra</p>
          <h1 className="text-xl sm:text-3xl font-semibold tracking-tight text-[#fff2d3] mt-1">The Archipelago<span className="text-[#f5cc76]">.</span></h1>
          <p className="text-[11px] sm:text-xs text-[#c2d8cc] mt-1">{PROJECT_ISLANDS.length} games to discover. Sail & explore.</p>
        </div>
      </div>
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-30 flex flex-col sm:flex-row gap-2">
        <button type="button" onClick={onToggleDetail} aria-pressed={detailed} title="Toggle water quality"
          className="flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[11px] text-[#e2f1df]" style={glass}>
          <Waves size={15} /><span className="hidden sm:inline">Water:</span> {detailed ? 'High' : 'Low'}
        </button>
        <button type="button" onClick={onToggleLinks} aria-expanded={linksPanelOpen}
          className="flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[11px] text-[#fff2d3]" style={glass}>
          <LinkIcon size={14} /> Links <span className="hidden sm:inline opacity-60">[Tab]</span>
        </button>
      </div>
      <div className="absolute bottom-6 left-6 z-30 hidden md:block rounded-2xl px-4 py-3" style={glass}>
        <p className="text-[9px] font-mono tracking-[0.2em] uppercase text-[#a8c9bb] mb-2">Set sail</p>
        <div className="flex items-center gap-2 text-[11px] text-[#e2f1df]">
          <kbd className="border border-white/20 px-2 py-1 rounded-md font-mono">W A S D</kbd><span className="text-[#b8d1c5]">or arrow keys</span>
        </div>
        <p className="text-[11px] text-[#b8d1c5] mt-2"><span className="text-[#fff2d3]">Space</span> to visit a nearby island</p>
      </div>
      <div className="absolute bottom-6 right-6 z-30 hidden md:flex gap-4 rounded-2xl px-4 py-3" style={glass}>
        {categories.map(category => (
          <div key={category.label} className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: category.color }} />
            <div><p className="text-[10px] text-[#e2f1df]">{category.label} · {category.count}</p><p className="text-[9px] font-mono text-[#a8c9bb]">{category.direction}</p></div>
          </div>
        ))}
      </div>
      <div className="absolute bottom-5 left-4 z-30 grid grid-cols-3 gap-1 md:hidden touch-none" aria-label="Boat controls">
        {[
          { key: 'up', x: 0, y: -1, Icon: ArrowUp, grid: 'col-start-2' },
          { key: 'left', x: -1, y: 0, Icon: ArrowLeft, grid: 'col-start-1 row-start-2' },
          { key: 'down', x: 0, y: 1, Icon: ArrowDown, grid: 'col-start-2 row-start-2' },
          { key: 'right', x: 1, y: 0, Icon: ArrowRight, grid: 'col-start-3 row-start-2' },
        ].map(({ key, x, y, Icon, grid }) => (
          <button key={key} type="button" aria-label={`Sail ${key}`} className={`${grid} w-11 h-11 rounded-xl flex items-center justify-center text-[#fff2d3]`} style={glass}
            onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); touchInput.current.set(x, y); }}
            onPointerUp={() => touchInput.current.set(0, 0)}
            onPointerCancel={() => touchInput.current.set(0, 0)}
            onLostPointerCapture={() => touchInput.current.set(0, 0)}>
            <Icon size={19} />
          </button>
        ))}
      </div>
    </>
  );
}
