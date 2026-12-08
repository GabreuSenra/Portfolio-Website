import { useState } from "react";
import { ArrowUpRight, Building2, ChevronDown } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import catalog from "@/data/game-credits.config.json";

function StudioIcon({ src }: { src?: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 p-1">
      {src && !failed ? (
        <img
          src={`${import.meta.env.BASE_URL}${src}`}
          alt=""
          width={28}
          height={28}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-7 w-7 object-contain"
        />
      ) : <Building2 aria-hidden="true" className="h-5 w-5 text-indigo-300" />}
    </span>
  );
}

export function Studios() {
  return (
    <section id="studios" aria-labelledby="studios-heading" className="mt-6">
      <Collapsible defaultOpen>
        <h3 id="studios-heading">
          <CollapsibleTrigger className="group flex items-center gap-2 rounded text-sm font-semibold text-gray-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-4 focus-visible:ring-offset-[#1b1b25]">
            Studios I’ve Worked With
            <ChevronDown aria-hidden="true" className="h-4 w-4 text-gray-500 transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
          </CollapsibleTrigger>
        </h3>
        <CollapsibleContent>
          <ul className="mt-3 flex flex-wrap gap-2">
            {catalog.studios.map((studio) => (
              <li key={studio.id}>
                <a
                  href={studio.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${studio.name} website (opens in a new tab)`}
                  className="group flex h-full items-center gap-2.5 rounded-xl border border-white/10 bg-[#15151e] px-3 py-2 transition-colors hover:border-indigo-400/60 hover:bg-[#21212f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#1b1b25]"
                >
                  <StudioIcon src={studio.logo} />
                  <span className="text-sm font-medium group-hover:text-indigo-200">{studio.name}</span>
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-gray-500 transition-colors group-hover:text-indigo-300" />
                </a>
              </li>
            ))}
          </ul>
        </CollapsibleContent>
      </Collapsible>
    </section>
  );
}
