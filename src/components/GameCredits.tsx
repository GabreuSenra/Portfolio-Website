import { useState } from "react";
import { ArrowUpRight, Gamepad2 } from "lucide-react";
import { GAME_CREDITS } from "@/data/game-credits";

function GameArtwork({ src }: { src: string | null }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative flex w-16 shrink-0 items-center justify-center overflow-hidden bg-indigo-500/10">
      <Gamepad2 aria-hidden="true" className="h-6 w-6 text-indigo-300/60" />
      {src && !failed && (
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
        />
      )}
    </div>
  );
}

export function GameCredits() {
  return (
    <section id="game-credits" aria-labelledby="game-credits-heading" className="mt-8 border-t border-white/10 pt-6">
      <h3 id="game-credits-heading" className="mb-4 text-lg font-semibold">Game Credits</h3>
      <ul className="grid max-w-3xl gap-3 sm:grid-cols-2">
        {GAME_CREDITS.map((game) => {
          const content = (
            <>
              <GameArtwork src={game.image} />
              <div className="flex min-w-0 flex-1 flex-col p-3">
                <h4 className="text-sm font-semibold leading-snug text-white group-hover:text-indigo-200">{game.title}</h4>
                {game.studio && <p className="mt-1 text-xs text-gray-400">{game.studio}</p>}
                <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-2 text-[11px] text-gray-400">
                  {game.year && <span>{game.comingSoon ? `Expected ${game.year}` : game.year}</span>}
                  {game.year && game.platforms.length > 0 && <span aria-hidden="true">·</span>}
                  <span>{game.platforms.join(" / ")}</span>
                  <span className={`ml-auto inline-flex items-center gap-1 ${game.storeUrl ? "text-indigo-300" : ""}`}>
                    {game.storeName}{game.storeUrl && <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />}
                  </span>
                </div>
              </div>
            </>
          );
          const cardClass = "flex h-full min-h-[104px] overflow-hidden rounded-xl border border-white/10 bg-[#15151e]";
          return (
            <li key={game.id}>
              {game.storeUrl ? (
                <a
                  href={game.storeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${game.title} on ${game.storeName} (opens in a new tab)`}
                  className={`group ${cardClass} transition-colors hover:border-indigo-400/60 hover:bg-[#21212f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#1b1b25]`}
                >
                  {content}
                </a>
              ) : <div className={cardClass}>{content}</div>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
