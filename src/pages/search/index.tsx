import { Search } from "lucide-react";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { EmptyState } from "../../components/ui/EmptyState";
import { SearchBar } from "../../components/ui/SearchBar";

export default function SearchPage() {
  return (
    <div className="space-y-6">
      <SectionTitle
        title="Search"
        subtitle="Search titles, genres, studios, characters, and collections"
      />
      <SearchBar placeholder="Search your library..." disabled className="max-w-none" />
      <EmptyState
        icon={Search}
        title="Nothing to search yet"
        description="Import your library first, then results will appear here instantly as you type."
      />
    </div>
  );
}
