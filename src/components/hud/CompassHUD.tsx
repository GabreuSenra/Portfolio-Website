import { GENRE_CLUSTERS } from '@/data/projects';

export default function CompassHUD() {
  return (
    <div
      className="absolute top-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-4 px-4 py-2 rounded-xl"
      style={{
        background: 'hsla(222, 47%, 4%, 0.75)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(59,130,246,0.1)',
      }}
    >
      {Object.values(GENRE_CLUSTERS).map(({ direction, label, color }) => (
        <div key={label} className="flex items-center gap-1.5">
          <span
            className="font-mono text-[11px] font-semibold w-4 text-center"
            style={{ color }}
          >
            {direction}
          </span>
          <span className="font-mono text-[9px] uppercase tracking-wider" style={{ color: '#2D4A66' }}>
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}
