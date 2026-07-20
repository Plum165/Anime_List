import { useCallback, useState } from "react";
import { parseSpreadsheetFile, type ParsedRow } from "../services/import/parseSpreadsheet";
import { validateParsedRows, type ValidationResult } from "../services/import/validate";
import {
  bulkInsertImportRows,
  completeImportJob,
  createImportJob,
  getImportRows,
} from "../database/queries/importQueries";
import { runImportPhase, runMatchingPhase } from "../services/import/importRunner";
import { useImportProgressStore } from "../store/importProgressStore";
import type { ImportRowRow } from "../database/types";

export type WizardStep = "select" | "preview" | "match" | "importing" | "summary";

export function useImportWizard() {
  const [step, setStep] = useState<WizardStep>("select");
  const [file, setFile] = useState<File | null>(null);
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [jobId, setJobId] = useState<number | null>(null);
  const [rows, setRows] = useState<ImportRowRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [groupRelatedSeasons, setGroupRelatedSeasons] = useState(true);

  const startJob = useImportProgressStore((s) => s.startJob);
  const updateProgress = useImportProgressStore((s) => s.updateProgress);
  const finishJob = useImportProgressStore((s) => s.finishJob);
  const isRunning = useImportProgressStore((s) => s.isRunning);

  const selectFile = useCallback(async (selected: File) => {
    setError(null);
    try {
      const parsed = await parseSpreadsheetFile(selected);
      const validationResult = validateParsedRows(parsed);
      setFile(selected);
      setParsedRows(parsed);
      setValidation(validationResult);
      setStep("preview");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to parse file.");
    }
  }, []);

  const startMatching = useCallback(async () => {
    if (!file) return;
    setStep("match");
    const newJobId = await createImportJob(file.name, parsedRows.length);
    await bulkInsertImportRows(newJobId, parsedRows);
    setJobId(newJobId);
    startJob(newJobId, "matching");
    await runMatchingPhase(newJobId, ({ processed, total, currentTitle }) => {
      updateProgress(processed, total, currentTitle);
    });
    finishJob();
    setRows(await getImportRows(newJobId));
  }, [file, parsedRows, startJob, updateProgress, finishJob]);

  const startImporting = useCallback(async () => {
    if (!jobId) return;
    setStep("importing");
    startJob(jobId, "importing");
    await runImportPhase(jobId, groupRelatedSeasons, ({ processed, total, currentTitle }) => {
      updateProgress(processed, total, currentTitle);
    });
    await completeImportJob(jobId);
    finishJob();
    setRows(await getImportRows(jobId));
    setStep("summary");
  }, [jobId, groupRelatedSeasons, startJob, updateProgress, finishJob]);

  const reset = useCallback(() => {
    setStep("select");
    setFile(null);
    setParsedRows([]);
    setValidation(null);
    setJobId(null);
    setRows([]);
    setError(null);
  }, []);

  return {
    step,
    file,
    parsedRows,
    validation,
    jobId,
    rows,
    error,
    isRunning,
    groupRelatedSeasons,
    setGroupRelatedSeasons,
    selectFile,
    startMatching,
    startImporting,
    reset,
  };
}
