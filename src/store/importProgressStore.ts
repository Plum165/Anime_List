import { create } from "zustand";

export type ImportPhase = "matching" | "importing" | "idle";

interface ImportProgressState {
  activeJobId: number | null;
  phase: ImportPhase;
  processedCount: number;
  totalCount: number;
  currentTitle: string;
  isRunning: boolean;
  startJob: (jobId: number, phase: ImportPhase) => void;
  updateProgress: (processed: number, total: number, currentTitle: string) => void;
  setPhase: (phase: ImportPhase) => void;
  finishJob: () => void;
}

/**
 * Live mirror of import progress for the status-bar pill. SQLite
 * (import_jobs/import_rows) remains the source of truth for anything that
 * must survive a restart — this store only reflects "what's happening now"
 * while the wizard may be closed/navigated away from.
 */
export const useImportProgressStore = create<ImportProgressState>((set) => ({
  activeJobId: null,
  phase: "idle",
  processedCount: 0,
  totalCount: 0,
  currentTitle: "",
  isRunning: false,
  startJob: (jobId, phase) =>
    set({
      activeJobId: jobId,
      phase,
      processedCount: 0,
      totalCount: 0,
      currentTitle: "",
      isRunning: true,
    }),
  updateProgress: (processedCount, totalCount, currentTitle) =>
    set({ processedCount, totalCount, currentTitle }),
  setPhase: (phase) => set({ phase }),
  finishJob: () =>
    set({ isRunning: false, phase: "idle", currentTitle: "" }),
}));
