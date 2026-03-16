import React from 'react';

export default function SettingsBar({
  reportType, setReportType, reportMode, setReportMode,
  selectedParticipant, setSelectedParticipant,
  data, personalityData,
  reportLang, setReportLang,
  bandCfg, setBandCfg,
  manifestThreshold, setManifestThreshold,
}) {
  // Build participant list from available data
  const participants = [];
  if (data?.participants) {
    for (const [id, p] of Object.entries(data.participants)) {
      if (!participants.find(x => x.id === id)) {
        participants.push({ id, name: p.name });
      }
    }
  }
  if (personalityData?.participants) {
    for (const [id, p] of Object.entries(personalityData.participants)) {
      if (!participants.find(x => x.id === id)) {
        participants.push({ id, name: p.name });
      }
    }
  }

  const reportTypes = [
    { value: 'cognitive', label: 'Cognitive', color: '#2563eb', available: !!data },
    { value: 'neuro', label: 'Neuro', color: '#10b981', available: !!data },
    { value: 'personality', label: 'Personality', color: '#8b5cf6', available: !!personalityData },
    { value: 'combined', label: 'Summary', color: '#f59e0b', available: !!data || !!personalityData },
    { value: 'usercard', label: 'User Card', color: '#8b5cf6', available: !!personalityData },
  ];

  return (
    <div className="no-print bg-[var(--surface-2)] rounded-xl p-4 space-y-4">
      {/* Report Type */}
      <div>
        <label className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider mb-2 block">Report Type</label>
        <div className="flex gap-2">
          {reportTypes.map(t => (
            <button
              key={t.value}
              onClick={() => t.available && setReportType(t.value)}
              disabled={!t.available}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                reportType === t.value
                  ? 'text-white shadow-sm'
                  : t.available
                    ? 'bg-[var(--surface)] text-[var(--text-primary)] hover:bg-[var(--surface-3)]'
                    : 'bg-[var(--surface)] text-[var(--muted)] opacity-40 cursor-not-allowed'
              }`}
              style={reportType === t.value ? { background: t.color } : {}}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-4 items-end flex-wrap">
        {/* Mode */}
        <div>
          <label className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider mb-2 block">Mode</label>
          <div className="flex gap-1 bg-[var(--surface)] rounded-lg p-0.5">
            {['individual', 'batch'].map(mode => (
              <button
                key={mode}
                onClick={() => setReportMode(mode)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${
                  reportMode === mode ? 'bg-brand text-white' : 'text-[var(--muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Participant Selector */}
        {reportMode === 'individual' && (
          <div className="flex-1 min-w-[200px]">
            <label className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider mb-2 block">Participant</label>
            <select
              value={selectedParticipant || ''}
              onChange={(e) => setSelectedParticipant(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm text-[var(--text-primary)]"
            >
              {participants.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.id})</option>
              ))}
            </select>
          </div>
        )}

        {/* Band Thresholds (collapsible) */}
        <details className="relative">
          <summary className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider cursor-pointer select-none">
            Band Thresholds
          </summary>
          <div className="absolute top-8 right-0 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 shadow-xl z-20 space-y-2 min-w-[200px]">
            {[
              { key: 't1', label: 'Superior ≥', color: '#0f62fe' },
              { key: 't2', label: 'High Avg ≥', color: '#198038' },
              { key: 't3', label: 'Average ≥', color: '#b28600' },
              { key: 't4', label: 'Low Avg ≥', color: '#8a3800' },
            ].map(({ key, label, color }) => (
              <div key={key} className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ background: color }}></span>
                <span className="text-xs text-[var(--text-primary)] flex-1">{label}</span>
                <input
                  type="number"
                  value={bandCfg[key]}
                  onChange={(e) => setBandCfg({ ...bandCfg, [key]: parseInt(e.target.value) || 0 })}
                  className="w-14 px-2 py-1 rounded bg-[var(--surface-2)] border border-[var(--border)] text-xs text-center"
                />
              </div>
            ))}
            <div className="flex items-center gap-2 pt-2 border-t border-[var(--border)]">
              <span className="text-xs text-[var(--text-primary)] flex-1">Manifest Threshold</span>
              <input
                type="number"
                value={manifestThreshold}
                onChange={(e) => setManifestThreshold(parseInt(e.target.value) || 50)}
                className="w-14 px-2 py-1 rounded bg-[var(--surface-2)] border border-[var(--border)] text-xs text-center"
              />
            </div>
          </div>
        </details>
      </div>
    </div>
  );
}
