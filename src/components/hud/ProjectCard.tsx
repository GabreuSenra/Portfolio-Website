import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { ExternalLink, Gamepad2, Anchor } from 'lucide-react';
import { GENRE_CLUSTERS, type Island } from '@/data/projects';

interface ProjectCardProps {
  project: Island | null;
  onInteract: (project: Island) => void;
}

const cardVariants: Variants = {
  hidden:  { y: 20, opacity: 0, scale: 0.95 },
  visible: { y: 0, opacity: 1, scale: 1, transition: { type: 'tween', ease: [0.25, 0.1, 0.25, 1], duration: 0.22 } },
  exit:    { y: 14, opacity: 0, scale: 0.96, transition: { duration: 0.16 } },
};

const promptVariants: Variants = {
  animate: { y: [0, -4, 0], transition: { repeat: Infinity, duration: 1.4, ease: 'easeInOut' } },
};

export default function ProjectCard({ project, onInteract }: ProjectCardProps) {
  const genreColor = project ? GENRE_CLUSTERS[project.genre].color : '#91d7a0';
  const isLink = project?.type === 'link';

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key={project.id}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="absolute bottom-32 md:bottom-24 right-4 md:right-6 w-[calc(100%-2rem)] max-w-xs max-h-[calc(100%-18rem)] md:max-h-[calc(100%-9rem)] overflow-y-auto z-40"
          style={{
            borderRadius: '12px',
            background: 'rgba(10, 43, 48, 0.94)',
            backdropFilter: 'blur(14px)',
            boxShadow: '0 0 0 1px rgba(255,255,255,0.08), 0 10px 15px -3px rgba(0,0,0,0.6)',
            border: `1px solid ${genreColor}22`,
          }}
        >
          {/* Accent bar */}
          <div
            className="h-0.5 w-full rounded-t-[12px]"
            style={{ background: `linear-gradient(90deg, ${genreColor}, transparent)` }}
          />

          {/* Image */}
          <div className="relative overflow-hidden" style={{ height: '130px' }}>
            {project.image ? (
              <img
                src={project.image}
                alt={project.title}
                className="w-full h-full object-cover"
                style={{ filter: 'brightness(0.75) saturate(0.85)' }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center" style={{ background: `${genreColor}14`, color: genreColor }}>
                <Gamepad2 aria-hidden="true" size={36} />
              </div>
            )}
            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
              {(project.sources ?? ['Links']).map(source => (
                <span key={source} className="badge-tech" style={{ background: 'rgba(10,43,48,0.9)', borderColor: `${GENRE_CLUSTERS[source].color}44`, color: GENRE_CLUSTERS[source].color }}>
                  {source}
                </span>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="p-5">
            <div className="flex items-start gap-2 mb-1.5">
              <h2 className="text-lg font-semibold tracking-tight text-slate-50 leading-tight flex-1">
                {project.title}
              </h2>
              {project.url && (
                <motion.div variants={promptVariants} animate="animate" className="shrink-0 mt-0.5">
                  <div
                    className="flex items-center gap-1 px-2 py-0.5 rounded font-mono text-[10px] tracking-wider"
                    style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.35)', color: '#93C5FD' }}
                  >
                    SPACE
                  </div>
                </motion.div>
              )}
            </div>

            {project.year && (
              <p className="font-mono text-[10px] tracking-widest uppercase mb-2" style={{ color: '#a8c9bb' }}>
                {project.comingSoon ? `Expected ${project.year}` : project.year}
              </p>
            )}

            {project.studio && <p className="text-xs text-[#b8d1c5] mb-2">{project.studio}</p>}
            {!!project.platforms?.length && <p className="text-[11px] text-[#a8c9bb] mb-3">{project.platforms.join(' / ')}</p>}

            <p className="text-sm leading-relaxed mb-4" style={{ color: '#94A3B8', maxWidth: '28ch' }}>
              {project.description}
            </p>

            {project.tech && project.tech.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {project.tech.map(t => (
                  <span key={t} className="badge-tech">{t}</span>
                ))}
              </div>
            )}

            {/* CTA */}
            <button
              onClick={() => onInteract(project)}
              disabled={!project.url}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all duration-150 disabled:pointer-events-none disabled:opacity-60"
              style={{ background: `${genreColor}22`, border: `1px solid ${genreColor}44`, color: genreColor }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.background = `${genreColor}33`;
                (e.currentTarget as HTMLButtonElement).style.borderColor = `${genreColor}88`;
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.background = `${genreColor}22`;
                (e.currentTarget as HTMLButtonElement).style.borderColor = `${genreColor}44`;
              }}
            >
              {isLink ? <Anchor size={14} /> : <Gamepad2 size={14} />}
              {isLink ? `Visitar ${project.title}` : project.url ? 'Check it out!' : 'Link TBD'}
              {project.url && <ExternalLink size={12} />}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
