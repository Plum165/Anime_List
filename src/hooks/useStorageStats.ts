import { useEffect, useState } from "react";
import { getDatabaseSizeBytes } from "../database/queries/statsQueries";
import { getCacheStats } from "../database/queries/artworkQueries";

export function useStorageStats() {
  const [databaseBytes, setDatabaseBytes] = useState(0);
  const [artworkBytes, setArtworkBytes] = useState(0);

  useEffect(() => {
    getDatabaseSizeBytes().then(setDatabaseBytes);
    getCacheStats().then((stats) => setArtworkBytes(stats.totalBytes));
  }, []);

  return { databaseBytes, artworkBytes };
}
