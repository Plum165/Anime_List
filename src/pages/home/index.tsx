import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Download, Plus, Library, Tv, Clapperboard, CheckCircle2, Heart } from "lucide-react";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { EmptyState } from "../../components/ui/EmptyState";
import { Button } from "../../components/ui/Button";
import { StatsCard } from "../../components/ui/StatsCard";
import { PosterCard } from "../../components/cards/PosterCard";
import { AddEditAnimeDialog } from "../../components/dialogs/AddEditAnimeDialog";
import { useHomeDashboard } from "../../hooks/useHomeDashboard";

function PosterRow({ cards }: { cards: ReturnType<typeof useHomeDashboard>["dashboard"]["recentlyAdded"] }) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-2">
      {cards.map((card) => (
        <div key={card.id} className="w-36 shrink-0">
          <PosterCard card={card} variant="compact" />
        </div>
      ))}
    </div>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const { dashboard, loading, refresh } = useHomeDashboard();
  const [addDialogOpen, setAddDialogOpen] = useState(false);

  if (!loading && dashboard.totalAnime === 0) {
    return (
      <div className="space-y-8">
        <div className="rounded-xl bg-[image:var(--gradient-primary)] p-8">
          <p className="text-sm font-medium text-white/80">Welcome back</p>
          <h1 className="mt-1 text-2xl font-semibold text-white">
            Your anime library is waiting to be built.
          </h1>
          <p className="mt-2 max-w-lg text-sm text-white/80">
            Import your MyAnimeList export, or add an anime manually, to start
            browsing your collection with enriched metadata and artwork.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              variant="secondary"
              className="bg-white text-[var(--color-accent-purple)] hover:bg-white/90"
              onClick={() => navigate("/import")}
            >
              <Download className="h-4 w-4" />
              Import your list
            </Button>
            <Button
              variant="outline"
              className="border-white/40 text-white hover:bg-white/10"
              onClick={() => setAddDialogOpen(true)}
            >
              <Plus className="h-4 w-4" />
              Add Anime
            </Button>
          </div>
        </div>

        <EmptyState
          icon={Tv}
          title="No anime yet"
          description="Once you import your list or add an anime manually, your recent additions and currently-watching titles will show up here."
        />

        <AddEditAnimeDialog
          open={addDialogOpen}
          onClose={() => setAddDialogOpen(false)}
          onSaved={() => refresh()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="rounded-xl bg-[image:var(--gradient-primary)] p-8">
        <p className="text-sm font-medium text-white/80">Welcome back</p>
        <h1 className="mt-1 text-2xl font-semibold text-white">
          {dashboard.watchingCount > 0
            ? `You're currently watching ${dashboard.watchingCount} anime.`
            : "Your library is ready to explore."}
        </h1>
        <p className="mt-2 max-w-lg text-sm text-white/80">
          {dashboard.totalAnime} anime in your library — pick up where you left
          off or browse something new.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            variant="secondary"
            className="bg-white text-[var(--color-accent-purple)] hover:bg-white/90"
            onClick={() => setAddDialogOpen(true)}
          >
            <Plus className="h-4 w-4" />
            Add Anime
          </Button>
          <Button
            variant="outline"
            className="border-white/40 text-white hover:bg-white/10"
            onClick={() => navigate("/import")}
          >
            <Download className="h-4 w-4" />
            Import List
          </Button>
          <Button
            variant="outline"
            className="border-white/40 text-white hover:bg-white/10"
            onClick={() => navigate("/library")}
          >
            <Library className="h-4 w-4" />
            Open Library
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatsCard icon={Tv} label="Total Anime" value={String(dashboard.totalAnime)} />
        <StatsCard icon={Clapperboard} label="Watching" value={String(dashboard.watchingCount)} />
        <StatsCard icon={CheckCircle2} label="Completed" value={String(dashboard.completedCount)} />
        <StatsCard icon={Heart} label="Favorites" value={String(dashboard.favoriteCount)} />
      </div>

      {dashboard.continueWatching.length > 0 && (
        <div className="space-y-3">
          <SectionTitle title="Continue Watching" subtitle="Pick up where you left off" />
          <PosterRow cards={dashboard.continueWatching} />
        </div>
      )}

      {dashboard.recentlyAdded.length > 0 && (
        <div className="space-y-3">
          <SectionTitle title="Recently Added" subtitle="Your latest additions" />
          <PosterRow cards={dashboard.recentlyAdded} />
        </div>
      )}

      <AddEditAnimeDialog
        open={addDialogOpen}
        onClose={() => setAddDialogOpen(false)}
        onSaved={() => window.location.reload()}
      />
    </div>
  );
}
