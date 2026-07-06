import { Badge } from "./Badge";

/**
 * Our schema only stores a binary "completed" flag (from the source
 * spreadsheet's Watched 1/0) — not MAL's full Watching/On-Hold/Dropped/Plan
 * to Watch taxonomy, since we have no signal for those finer states.
 */
export function StatusChip({ isCompleted }: { isCompleted: boolean }) {
  return (
    <Badge variant={isCompleted ? "success" : "neutral"}>
      {isCompleted ? "Completed" : "Not completed"}
    </Badge>
  );
}
