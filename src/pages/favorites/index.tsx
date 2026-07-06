import { Heart } from "lucide-react";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { EmptyState } from "../../components/ui/EmptyState";
import { AnimeGrid } from "../../components/anime/AnimeGrid";
import { useFavorites } from "../../hooks/useFavorites";

export default function FavoritesPage() {
  const { cards, loading } = useFavorites();

  return (
    <div className="flex h-full flex-col space-y-4">
      <SectionTitle
        title="Favorites"
        subtitle="Anime you've marked as favorites"
      />

      {!loading && cards.length === 0 && (
        <EmptyState
          icon={Heart}
          title="No favorites yet"
          description="Mark anime as favorites from their details page to pin them here."
        />
      )}

      {cards.length > 0 && (
        <div className="min-h-0 flex-1">
          <AnimeGrid cards={cards} viewMode="grid" />
        </div>
      )}
    </div>
  );
}
