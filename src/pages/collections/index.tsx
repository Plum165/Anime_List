import { Star } from "lucide-react";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { EmptyState } from "../../components/ui/EmptyState";
import { Button } from "../../components/ui/Button";

export default function CollectionsPage() {
  return (
    <div className="space-y-6">
      <SectionTitle
        title="Collections"
        subtitle="Group anime into custom collections"
        action={<Button disabled>Create Collection</Button>}
      />
      <EmptyState
        icon={Star}
        title="No collections yet"
        description="Create collections like Top 10, Comfort Anime, or Movies to organize your library."
      />
    </div>
  );
}
