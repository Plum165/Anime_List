import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Card } from "../ui/Card";
import { RatingBadge } from "../ui/RatingBadge";
import { StatusChip } from "../ui/StatusChip";
import { cn } from "../../utils/cn";
import type { SeasonGroupCard } from "../../database/types";

export type PosterCardVariant = "grid" | "compact" | "list";

interface PosterCardProps {
  card: SeasonGroupCard;
  variant?: PosterCardVariant;
}

export function PosterCard({ card, variant = "grid" }: PosterCardProps) {
  const navigate = useNavigate();
  const posterSrc = card.local_poster_path ?? card.poster_url;

  const meta = (
    <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
      {card.user_score != null && <RatingBadge score={card.user_score} variant="user" />}
      {card.mal_score != null && variant !== "compact" && (
        <RatingBadge score={card.mal_score} variant="mal" />
      )}
      {card.year && <span>{card.year}</span>}
      {card.episodes && <span>{card.episodes} ep</span>}
      {card.season_count > 1 && <span>{card.season_count} seasons</span>}
    </div>
  );

  if (variant === "list") {
    return (
      <Card
        onClick={() => navigate(`/details/${card.id}`)}
        className="flex cursor-pointer items-center gap-4 p-3 transition-colors hover:bg-[var(--color-bg-overlay)]"
      >
        <div className="h-16 w-12 shrink-0 overflow-hidden rounded bg-[var(--color-bg-overlay)]">
          {posterSrc && (
            <img
              src={posterSrc}
              alt={card.display_title}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="truncate font-medium text-[var(--color-text-primary)]">
            {card.display_title}
          </p>
          {meta}
        </div>
        <StatusChip isCompleted={card.is_completed === 1} />
      </Card>
    );
  }

  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.15 }}>
      <Card
        onClick={() => navigate(`/details/${card.id}`)}
        className="cursor-pointer overflow-hidden"
      >
        <div
          className={cn(
            "w-full bg-[var(--color-bg-overlay)]",
            variant === "compact" ? "aspect-[2/3]" : "aspect-[2/3]",
          )}
        >
          {posterSrc && (
            <img
              src={posterSrc}
              alt={card.display_title}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          )}
        </div>
        <div className={cn("space-y-1", variant === "compact" ? "p-2" : "p-3")}>
          <p className="truncate text-sm font-medium text-[var(--color-text-primary)]">
            {card.display_title}
          </p>
          {meta}
        </div>
      </Card>
    </motion.div>
  );
}
