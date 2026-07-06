import { Badge } from "./Badge";

export function GenreBadge({ genre }: { genre: string }) {
  return <Badge variant="neutral">{genre}</Badge>;
}
