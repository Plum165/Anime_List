import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Star, Plus } from "lucide-react";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { EmptyState } from "../../components/ui/EmptyState";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { useCollections } from "../../hooks/useCollections";

export default function CollectionsPage() {
  const navigate = useNavigate();
  const { collections, loading, create } = useCollections();
  const [newName, setNewName] = useState("");

  async function handleCreate() {
    const name = newName.trim();
    if (!name) return;
    await create(name);
    setNewName("");
  }

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Collections"
        subtitle="Group anime into custom collections"
      />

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
  );
}
