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

// Grid/compact cards are fluid (poster scales with actual column width via
// aspect-[2/3]), so their row height must be computed from the real column
// width rather than guessed — a fixed guess drifts from reality at almost
// every window width and rows overlap or gap. Only the text block below the
// poster (a single truncated title line + a non-wrapping meta row) is
// genuinely constant per mode, so that part stays a plain constant.
const TEXT_BLOCK_HEIGHT: Record<PosterCardVariant, number> = {
  grid: 70,
  compact: 62,
  list: 0,
};

const LIST_ROW_HEIGHT = 88;
const GRID_GAP = 16; // Tailwind gap-4
const ROW_PADDING_X = 8; // Tailwind px-1 * 2
const ROW_BOTTOM_GAP = 16; // space between rows, folded into row height below

function computeRowHeight(
  viewMode: PosterCardVariant,
  columns: number,
  containerWidth: number,
): number {
  if (viewMode === "list") return LIST_ROW_HEIGHT + ROW_BOTTOM_GAP;

  const usableWidth = Math.max(containerWidth - ROW_PADDING_X, 0);
  const columnWidth = (usableWidth - GRID_GAP * (columns - 1)) / columns;
  const posterHeight = columnWidth * 1.5; // aspect-[2/3]: height = width * 3/2
  return posterHeight + TEXT_BLOCK_HEIGHT[viewMode] + ROW_BOTTOM_GAP;
}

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
  const rowHeight = computeRowHeight(viewMode, columns, containerWidth);

  const rowVirtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => parentRef.current,
    estimateSize: () => rowHeight,
    overscan: 4,
  });

  // Row height depends on the actual column width, which changes on resize —
  // force the virtualizer to recompute cached size estimates whenever it does.
  useEffect(() => {
    rowVirtualizer.measure();
  }, [rowHeight, rowVirtualizer]);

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
              className="gap-4 px-1"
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
                alignContent: "start",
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
