import { create } from "zustand";

interface ArtworkCacheState {
  isRunning: boolean;
  processedCount: number;
  totalCount: number;
  currentTitle: string;
  startJob: () => void;
  updateProgress: (processed: number, total: number, currentTitle: string) => void;
  finishJob: () => void;
}

/** Live mirror of a bulk artwork-download/repair job, same pattern as importProgressStore. */
export const useArtworkCacheStore = create<ArtworkCacheState>((set) => ({
  isRunning: false,
  processedCount: 0,
  totalCount: 0,
  currentTitle: "",
  startJob: () =>
    set({ isRunning: true, processedCount: 0, totalCount: 0, currentTitle: "" }),
  updateProgress: (processedCount, totalCount, currentTitle) =>
    set({ processedCount, totalCount, currentTitle }),
  finishJob: () => set({ isRunning: false, currentTitle: "" }),
}));
