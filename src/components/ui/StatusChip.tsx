import { Badge } from "./Badge";
import type { WatchStatus } from "../../database/types";

const STATUS_LABELS: Record<WatchStatus, string> = {
  watching: "Watching",
  completed: "Completed",
  plan_to_watch: "Plan to Watch",
  dropped: "Dropped",
  on_hold: "On Hold",
};

const STATUS_VARIANTS: Record<WatchStatus, "success" | "accent" | "neutral" | "warning" | "danger"> = {
  watching: "accent",
  completed: "success",
  plan_to_watch: "neutral",
  dropped: "danger",
  on_hold: "warning",
};

export function StatusChip({ status }: { status: WatchStatus }) {
  return <Badge variant={STATUS_VARIANTS[status]}>{STATUS_LABELS[status]}</Badge>;
}
