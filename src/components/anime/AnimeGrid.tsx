import { useEffect, useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { PosterCard, type PosterCardVariant } from "../cards/PosterCard";
import type { SeasonGroupCard } from "../../database/types";

interface AnimeGridProps {
  cards: SeasonGroupCard[];
  viewMode: PosterCardVariant;
}

const MIN_COLUMN_WIDTH: Record<PosterCardVariant, number> = {
  grid: 200,
  compact: 140,
  list: Number.POSITIVE_INFINITY,
};

const ROW_HEIGHT: Record<PosterCardVariant, number> = {
  grid: 340,
  compact: 240,
  list: 88,
};

/** Virtualized responsive grid — only renders the rows currently in view, so
 * scrolling stays smooth even with a full MAL-sized library (500-2000+ entries). */
export function AnimeGrid({ cards, viewMode }: AnimeGridProps) {
  const parentRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    const el = parentRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      setContainerWidth(entries[0].contentRect.width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const columns =
    viewMode === "list"
      ? 1
      : Math.max(1, Math.floor(containerWidth / MIN_COLUMN_WIDTH[viewMode]));
  const rowCount = Math.ceil(cards.length / columns);

  const rowVirtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT[viewMode],
    overscan: 4,
  });

  return (
    <div ref={parentRef} className="h-full overflow-y-auto">
      <div
        style={{
          height: rowVirtualizer.getTotalSize(),
          position: "relative",
          width: "100%",
        }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualRow) => {
          const rowCards = cards.slice(
            virtualRow.index * columns,
            virtualRow.index * columns + columns,
          );
          return (
            <div
              key={virtualRow.key}
              className="gap-4 px-1 pb-4"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: virtualRow.size,
                transform: `translateY(${virtualRow.start}px)`,
                display: "grid",
                gridTemplateColumns:
                  viewMode === "list" ? "1fr" : `repeat(${columns}, minmax(0, 1fr))`,
              }}
            >
              {rowCards.map((card) => (
                <PosterCard key={card.id} card={card} variant={viewMode} />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
