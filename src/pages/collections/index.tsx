import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Star, Plus, Clapperboard, CheckCircle2, Bookmark, PauseCircle, XCircle } from "lucide-react";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { EmptyState } from "../../components/ui/EmptyState";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { useCollections } from "../../hooks/useCollections";
import { getWatchStatusCounts, type WatchStatusCounts } from "../../database/queries/statisticsQueries";
import type { WatchStatus } from "../../database/types";

const SMART_COLLECTIONS: { status: WatchStatus; label: string; icon: typeof Star }[] = [
  { status: "watching", label: "Watching", icon: Clapperboard },
  { status: "completed", label: "Completed", icon: CheckCircle2 },
  { status: "plan_to_watch", label: "Plan to Watch", icon: Bookmark },
  { status: "on_hold", label: "On Hold", icon: PauseCircle },
  { status: "dropped", label: "Dropped", icon: XCircle },
];

export default function CollectionsPage() {
  const navigate = useNavigate();
  const { collections, loading, create } = useCollections();
  const [newName, setNewName] = useState("");
  const [statusCounts, setStatusCounts] = useState<WatchStatusCounts | null>(null);

  useEffect(() => {
    getWatchStatusCounts().then(setStatusCounts);
  }, []);

  async function handleCreate() {
    const name = newName.trim();
    if (!name) return;
    await create(name);
    setNewName("");
  }

  const smartCollectionsWithData = SMART_COLLECTIONS.filter(
    (s) => statusCounts && statusCounts[s.status] > 0,
  );

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Collections"
        subtitle="Group anime into custom collections"
      />

      {smartCollectionsWithData.length > 0 && (
        <div className="space-y-3">
          <SectionTitle title="Smart Collections" subtitle="Update automatically based on watch status" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {smartCollectionsWithData.map(({ status, label, icon: Icon }) => (
              <Card
                key={status}
                onClick={() => navigate(`/library?status=${status}`)}
                className="cursor-pointer p-4 transition-transform hover:-translate-y-1"
              >
                <Icon className="h-5 w-5 text-[var(--color-accent-purple)]" />
                <p className="mt-2 font-medium text-[var(--color-text-primary)]">{label}</p>
                <p className="text-xs text-[var(--color-text-muted)]">
                  {statusCounts?.[status] ?? 0} anime
                </p>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <SectionTitle title="Your Collections" />
        <div className="flex gap-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            placeholder="New collection name..."
            className="h-9 max-w-xs flex-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-overlay)] px-3 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-accent-purple)]"
          />
          <Button onClick={handleCreate}>
            <Plus className="h-4 w-4" />
            Create Collection
          </Button>
        </div>

        {!loading && collections.length === 0 && (
          <EmptyState
            icon={Star}
            title="No collections yet"
            description="Create collections like Top 10, Comfort Anime, or Movies to organize your library."
          />
        )}

        {collections.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {collections.map((collection) => {
              const posters = collection.preview_posters
                ? collection.preview_posters.split("|").filter(Boolean)
                : [];
              return (
                <Card
                  key={collection.id}
                  onClick={() => navigate(`/collections/${collection.id}`)}
                  className="cursor-pointer overflow-hidden p-4 transition-transform hover:-translate-y-1"
                >
                  <p className="font-medium text-[var(--color-text-primary)]">
                    {collection.name}
                  </p>
                  <p className="mb-3 text-xs text-[var(--color-text-muted)]">
                    {collection.item_count} anime
                  </p>
                  <div className="flex -space-x-3">
                    {posters.slice(0, 4).map((url, i) => (
                      <div
                        key={i}
                        className="h-16 w-12 shrink-0 overflow-hidden rounded border-2 border-[var(--color-bg-elevated)] bg-[var(--color-bg-overlay)]"
                        style={{ zIndex: 4 - i }}
                      >
                        <img src={url} alt="" className="h-full w-full object-cover" />
                      </div>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
