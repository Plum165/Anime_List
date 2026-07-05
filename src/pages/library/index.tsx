import { useNavigate } from "react-router-dom";
import { Library, Download } from "lucide-react";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { EmptyState } from "../../components/ui/EmptyState";
import { Button } from "../../components/ui/Button";

export default function LibraryPage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Library"
        subtitle="Every anime you've imported, in one place"
      />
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
    </div>
  );
}
