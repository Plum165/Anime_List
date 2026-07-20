import { openUrl } from "@tauri-apps/plugin-opener";
import { SectionTitle } from "../ui/SectionTitle";
import type { AnimeMetadata } from "../../services/metadata/types/AnimeMetadata";

interface RelatedAnimeRowProps {
  relations: AnimeMetadata["relations"];
}

/** Everything except Prequel/Sequel, which are already shown via SeasonList. */
export function RelatedAnimeRow({ relations }: RelatedAnimeRowProps) {
  const items = relations
    .filter((r) => r.relation !== "Prequel" && r.relation !== "Sequel")
    .flatMap((r) =>
      r.entry
        .filter((e) => e.type === "anime")
        .map((e) => ({ ...e, relation: r.relation })),
    );

  if (items.length === 0) return null;

  return (
    <div className="space-y-3">
      <SectionTitle title="Related Anime" />
      <div className="flex gap-3 overflow-x-auto pb-2">
        {items.map((item) => (
          <button
            key={`${item.relation}-${item.malId}`}
            onClick={() =>
              openUrl(item.url ?? `https://myanimelist.net/anime/${item.malId}`)
            }
            className="w-36 shrink-0 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-3 text-left transition-colors hover:bg-[var(--color-bg-overlay)]"
          >
            <p className="text-xs text-[var(--color-text-muted)]">{item.relation}</p>
            <p className="truncate text-sm font-medium text-[var(--color-text-primary)]">
              {item.name}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
