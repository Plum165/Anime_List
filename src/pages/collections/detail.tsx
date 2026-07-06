import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Star, Trash2 } from "lucide-react";
import { SectionTitle } from "../../components/ui/SectionTitle";
import { EmptyState } from "../../components/ui/EmptyState";
import { Button } from "../../components/ui/Button";
import { AnimeGrid } from "../../components/anime/AnimeGrid";
import {
  deleteCollection,
  getCollection,
  getCollectionItems,
} from "../../database/queries/collectionsQueries";
import type { CollectionRow, SeasonGroupCard } from "../../database/types";

export default function CollectionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const collectionId = id ? Number(id) : undefined;
  const [collection, setCollection] = useState<CollectionRow | null>(null);
  const [cards, setCards] = useState<SeasonGroupCard[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!collectionId) return;
    setLoading(true);
    const [collectionRow, items] = await Promise.all([
      getCollection(collectionId),
      getCollectionItems(collectionId),
    ]);
    setCollection(collectionRow);
    setCards(items);
    setLoading(false);
  }, [collectionId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (loading) return null;

  if (!collection) {
    return (
      <EmptyState icon={Star} title="Collection not found" />
    );
  }

  return (
    <div className="flex h-full flex-col space-y-4">
      <SectionTitle
        title={collection.name}
        subtitle={`${cards.length} anime`}
        action={
          <Button
            variant="ghost"
            size="sm"
            onClick={async () => {
              await deleteCollection(collection.id);
              navigate("/collections");
            }}
          >
            <Trash2 className="h-4 w-4" />
            Delete Collection
          </Button>
        }
      />

      {cards.length === 0 && (
        <EmptyState
          icon={Star}
          title="Nothing here yet"
          description="Add anime to this collection from their details page."
        />
      )}

      {cards.length > 0 && (
        <div className="min-h-0 flex-1">
          <AnimeGrid cards={cards} viewMode="grid" />
        </div>
      )}
    </div>
  );
}
