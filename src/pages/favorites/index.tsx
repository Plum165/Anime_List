import { Heart } from "lucide-react";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { EmptyState } from "../../components/ui/EmptyState";

export default function FavoritesPage() {
  return (
    <div className="space-y-6">
      <SectionTitle
        title="Favorites"
        subtitle="Anime you've marked as favorites"
      />
      <EmptyState
        icon={Heart}
        title="No favorites yet"
        description="Mark anime as favorites from their details page to pin them here."
      />
    </div>
  );
}
