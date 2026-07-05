import { Film } from "lucide-react";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { EmptyState } from "../../components/ui/EmptyState";

export default function DetailsPage() {
  return (
    <div className="space-y-6">
      <SectionTitle title="Anime Details" />
      <EmptyState
        icon={Film}
        title="Anime details will appear here"
        description="Synopsis, genres, studios, characters, and more will be shown once your library is populated."
      />
    </div>
  );
}
