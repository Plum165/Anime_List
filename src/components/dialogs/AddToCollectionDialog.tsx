import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Dialog } from "../ui/Dialog";
import { Button } from "../ui/Button";
import {
  addItemToCollection,
  createCollection,
  getCollections,
  getCollectionsForSeasonGroup,
  removeItemFromCollection,
} from "../../database/queries/collectionsQueries";
import type { CollectionRow } from "../../database/types";

interface AddToCollectionDialogProps {
  open: boolean;
  onClose: () => void;
  seasonGroupId: number;
}

export function AddToCollectionDialog({
  open,
  onClose,
  seasonGroupId,
}: AddToCollectionDialogProps) {
  const [collections, setCollections] = useState<CollectionRow[]>([]);
  const [memberOf, setMemberOf] = useState<Set<number>>(new Set());
  const [newName, setNewName] = useState("");

  useEffect(() => {
    if (!open) return;
    Promise.all([getCollections(), getCollectionsForSeasonGroup(seasonGroupId)]).then(
      ([allCollections, memberIds]) => {
        setCollections(allCollections);
        setMemberOf(new Set(memberIds));
      },
    );
  }, [open, seasonGroupId]);

  async function toggle(collectionId: number) {
    if (memberOf.has(collectionId)) {
      await removeItemFromCollection(collectionId, seasonGroupId);
      setMemberOf((prev) => {
        const next = new Set(prev);
        next.delete(collectionId);
        return next;
      });
    } else {
      await addItemToCollection(collectionId, seasonGroupId);
      setMemberOf((prev) => new Set(prev).add(collectionId));
    }
  }

  async function handleCreate() {
    const name = newName.trim();
    if (!name) return;
    const id = await createCollection(name);
    await addItemToCollection(id, seasonGroupId);
    setCollections((prev) => [...prev, { id, name } as CollectionRow]);
    setMemberOf((prev) => new Set(prev).add(id));
    setNewName("");
  }

  return (
    <Dialog open={open} onClose={onClose} title="Add to Collection">
      <div className="max-h-64 space-y-1 overflow-y-auto">
        {collections.map((collection) => (
          <label
            key={collection.id}
            className="flex items-center gap-2 rounded-lg px-2 py-2 hover:bg-[var(--color-bg-overlay)]"
          >
            <input
              type="checkbox"
              checked={memberOf.has(collection.id)}
              onChange={() => toggle(collection.id)}
            />
            <span className="text-sm text-[var(--color-text-primary)]">
              {collection.name}
            </span>
          </label>
        ))}
        {collections.length === 0 && (
          <p className="px-2 py-2 text-sm text-[var(--color-text-muted)]">
            No collections yet.
          </p>
        )}
      </div>

      <div className="mt-4 flex gap-2">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleCreate()}
          placeholder="New collection name..."
          className="h-9 flex-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-overlay)] px-3 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-accent-purple)]"
        />
        <Button size="sm" onClick={handleCreate}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </Dialog>
  );
}
