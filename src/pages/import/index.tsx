import { SectionTitle } from "../../components/ui/SectionTitle";
import { useImportWizard } from "../../hooks/useImportWizard";
import { SelectFileStep } from "./steps/SelectFileStep";
import { PreviewStep } from "./steps/PreviewStep";
import { MatchStep } from "./steps/MatchStep";
import { ImportProgressStep } from "./steps/ImportProgressStep";
import { SummaryStep } from "./steps/SummaryStep";

export default function ImportPage() {
  const wizard = useImportWizard();

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Import"
        subtitle="Bring your MyAnimeList export into Anime Vault"
      />

      {wizard.step === "select" && (
        <SelectFileStep onSelect={wizard.selectFile} error={wizard.error} />
      )}

      {wizard.step === "preview" && (
        <PreviewStep
          rows={wizard.parsedRows}
          validation={wizard.validation}
          groupRelatedSeasons={wizard.groupRelatedSeasons}
          onGroupRelatedSeasonsChange={wizard.setGroupRelatedSeasons}
          onContinue={wizard.startMatching}
          onBack={wizard.reset}
        />
      )}

      {wizard.step === "match" && (
        <MatchStep
          rows={wizard.rows}
          isRunning={wizard.isRunning}
          onContinue={wizard.startImporting}
        />
      )}

      {wizard.step === "importing" && <ImportProgressStep />}

      {wizard.step === "summary" && (
        <SummaryStep rows={wizard.rows} onImportAnother={wizard.reset} />
      )}
    </div>
  );
}
