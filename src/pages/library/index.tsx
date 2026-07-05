import { useNavigate } from "react-router-dom";
import { Library, Download, Star } from "lucide-react";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { EmptyState } from "../../components/ui/EmptyState";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { useAnimeList } from "../../hooks/useAnimeList";

export default function LibraryPage() {
  const navigate = useNavigate();
  const { cards, loading } = useAnimeList();

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Library"
        subtitle="Every anime you've imported, in one place"
      />

      {!loading && cards.length === 0 && (
        <EmptyState
          icon={Library}
          title="Your library is empty"
          description="Import your MyAnimeList export to populate your library with posters, scores, and metadata."
          action={
            <Button onClick={() => navigate("/import")}>
              <Download className="h-4 w-4" />
              Import List
            </Button>
          }
        />
      )}

      {cards.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {cards.map((card) => (
            <Card
              key={card.id}
              onClick={() => navigate(`/details/${card.id}`)}
              className="cursor-pointer overflow-hidden transition-transform hover:-translate-y-1"
            >
              <div className="aspect-[2/3] w-full bg-[var(--color-bg-overlay)]">
                {card.poster_url && (
                  <img
                    src={card.poster_url}
                    alt={card.display_title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                )}
              </div>
              <div className="space-y-1 p-3">
                <p className="truncate text-sm font-medium text-[var(--color-text-primary)]">
                  {card.display_title}
                </p>
                <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
                  {card.user_score && (
                    <Badge variant="accent">
                      <Star className="mr-1 h-3 w-3" />
                      {card.user_score}
                    </Badge>
                  )}
                  {card.season_count > 1 && (
                    <span>{card.season_count} seasons</span>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
