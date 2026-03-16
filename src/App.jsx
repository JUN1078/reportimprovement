import React, { useEffect, lazy, Suspense } from 'react';
import { useAppState } from '@/hooks/useAppState';
import Header from '@/components/Header';
import UploadPanel from '@/components/UploadPanel';
import SettingsBar from '@/components/SettingsBar';
import BatchTable from '@/components/BatchTable';
import ReportViewer from '@/components/ReportViewer';
import CutoffPanel from '@/components/CutoffPanel';

const InteractiveReport = lazy(() => import('@/components/InteractiveReport'));

export default function App() {
  const state = useAppState();

  // Apply dark mode class to document
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.darkMode);
  }, [state.darkMode]);

  const handleSelectParticipant = (id) => {
    state.setSelectedParticipant(id);
    state.setReportMode('individual');
    state.setView('interactive');
  };

  return (
    <div className={`min-h-screen bg-surface text-text-primary transition-colors`}>
      <Header
        view={state.view}
        setView={state.setView}
        data={state.data}
        personalityData={state.personalityData}
        darkMode={state.darkMode}
        setDarkMode={state.setDarkMode}
      />

      <main className="max-w-[1600px] mx-auto px-6 py-6">
        {state.view === 'upload' && (
          <div className="space-y-6">
            <UploadPanel
              files={state.files}
              personalityFile={state.personalityFile}
              addFiles={state.addFiles}
              removeFile={state.removeFile}
              process={state.process}
              analyzeFlags={state.analyzeFlags}
              setAnalyzeFlags={state.setAnalyzeFlags}
              processing={state.processing}
              error={state.error}
              canProcess={state.canProcess}
            />

            {state.data && (
              <BatchTable
                data={state.data}
                personalityData={state.personalityData}
                manifestThreshold={state.manifestThreshold}
                cutoff={state.cutoff}
                onSelectParticipant={handleSelectParticipant}
                bandCfg={state.bandCfg}
              />
            )}
          </div>
        )}

        {state.view === 'results' && (
          <div className="space-y-4">
            <div className="no-print space-y-4">
              <CutoffPanel
                cutoff={state.cutoff}
                setCutoff={state.setCutoff}
              />

              {state.data && (
                <BatchTable
                  data={state.data}
                  personalityData={state.personalityData}
                  manifestThreshold={state.manifestThreshold}
                  cutoff={state.cutoff}
                  onSelectParticipant={handleSelectParticipant}
                  bandCfg={state.bandCfg}
                />
              )}

              <SettingsBar
                reportType={state.reportType}
                setReportType={state.setReportType}
                reportMode={state.reportMode}
                setReportMode={state.setReportMode}
                selectedParticipant={state.selectedParticipant}
                setSelectedParticipant={state.setSelectedParticipant}
                data={state.data}
                personalityData={state.personalityData}
                reportLang={state.reportLang}
                setReportLang={state.setReportLang}
                bandCfg={state.bandCfg}
                setBandCfg={state.setBandCfg}
                manifestThreshold={state.manifestThreshold}
                setManifestThreshold={state.setManifestThreshold}
              />
            </div>

            <ReportViewer
              data={state.data}
              reportType={state.reportType}
              reportMode={state.reportMode}
              selectedParticipant={state.selectedParticipant}
              reportLang={state.reportLang}
              manifestThreshold={state.manifestThreshold}
              bandCfg={state.bandCfg}
              personalityData={state.personalityData}
              cutoff={state.cutoff}
            />
          </div>
        )}

        {state.view === 'interactive' && (
          <div className="space-y-4">
            {/* Participant selector bar */}
            <div className="no-print flex items-center gap-4 p-4 bg-[var(--surface-2)] rounded-xl">
              <span className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider">Participant</span>
              <select
                value={state.selectedParticipant || ''}
                onChange={(e) => state.setSelectedParticipant(e.target.value)}
                className="flex-1 max-w-sm px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm text-[var(--text-primary)]"
              >
                {[
                  ...Object.entries(state.data?.participants || {}),
                  ...Object.entries(state.personalityData?.participants || {})
                    .filter(([id]) => !state.data?.participants?.[id]),
                ].map(([id, p]) => (
                  <option key={id} value={id}>{p.name} ({id})</option>
                ))}
              </select>
              <button
                onClick={() => state.setView('results')}
                className="px-4 py-2 rounded-lg border border-[var(--border)] text-xs font-semibold text-[var(--muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface)] transition-colors"
              >
                Switch to Print View
              </button>
            </div>

            <Suspense fallback={
              <div className="flex items-center justify-center h-64">
                <div className="flex items-center gap-3 text-[var(--muted)]">
                  <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
                    <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="opacity-75" />
                  </svg>
                  Loading interactive report...
                </div>
              </div>
            }>
              <InteractiveReport
                data={state.data}
                personalityData={state.personalityData}
                selectedParticipant={state.selectedParticipant}
                bandCfg={state.bandCfg}
                cutoff={state.cutoff}
              />
            </Suspense>
          </div>
        )}
      </main>
    </div>
  );
}
