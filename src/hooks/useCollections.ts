import { useCallback, useEffect, useState } from "react";
import {
  createCollection,
  deleteCollection,
  getCollectionsWithPreview,
  renameCollection,
  type CollectionWithPreview,
} from "../database/queries/collectionsQueries";

export function useCollections() {
  const [collections, setCollections] = useState<CollectionWithPreview[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    setCollections(await getCollectionsWithPreview());
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const create = useCallback(
    async (name: string) => {
      await createCollection(name);
      await refresh();
    },
    [refresh],
  );

  const rename = useCallback(
    async (id: number, name: string) => {
      await renameCollection(id, name);
      await refresh();
    },
    [refresh],
  );

  const remove = useCallback(
    async (id: number) => {
      await deleteCollection(id);
      await refresh();
    },
    [refresh],
  );

  return { collections, loading, refresh, create, rename, remove };
}
