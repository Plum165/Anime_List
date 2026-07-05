import { useNavigate } from "react-router-dom";
import { Sparkles, Download } from "lucide-react";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { EmptyState } from "../../components/ui/EmptyState";
import { Button } from "../../components/ui/Button";

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-8">
      <div className="rounded-xl bg-[image:var(--gradient-primary)] p-8">
        <p className="text-sm font-medium text-white/80">Welcome back</p>
        <h1 className="mt-1 text-2xl font-semibold text-white">
          Your anime library is waiting to be built.
        </h1>
        <p className="mt-2 max-w-lg text-sm text-white/80">
          Import your MyAnimeList export to start browsing your collection
          with enriched metadata and artwork.
        </p>
        <Button
          variant="secondary"
          className="mt-4 bg-white text-[var(--color-accent-purple)] hover:bg-white/90"
          onClick={() => navigate("/import")}
        >
          <Download className="h-4 w-4" />
          Import your list
        </Button>
      </div>

      <SectionTitle
        title="Continue Watching"
        subtitle="Pick up where you left off"
      />
      <EmptyState
        icon={Sparkles}
        title="No anime imported yet"
        description="Once you import your list, anime you're currently watching will show up here."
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
