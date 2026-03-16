import { useState } from 'react';
import { COGNITIVE_DOMAINS, NEURO_DOMAINS, COGNITIVE_GAMES, NEURO_GAMES } from '@/data/game-config';

const BAND_OPTIONS = [
  { value: '', label: '— Any —' },
  { value: 'Superior', label: 'Superior (≥91)' },
  { value: 'High Average', label: 'High Average (≥75)' },
  { value: 'Average', label: 'Average (≥25)' },
  { value: 'Low Average', label: 'Low Average (≥10)' },
];

const COG_THRESHOLD_OPTIONS = [
  { value: 0, label: '— No threshold —' },
  { value: 91, label: 'Superior (≥91)' },
  { value: 75, label: 'High Average (≥75)' },
  { value: 25, label: 'Average (≥25)' },
  { value: 10, label: 'Low Average (≥10)' },
];

const MANIFEST_OPTIONS = [
  { value: '', label: '— Any Manifest —' },
  { value: 'high', label: 'High Manifest (>65)' },
  { value: 'medium', label: 'Medium Manifest (35-65)' },
];

const LOGIC_OPTIONS = [
  { value: 'AND', label: 'AND — All must pass' },
  { value: 'OR', label: 'OR — Any can pass' },
];

// Color dots for domains
const DOMAIN_DOTS = {
  workingMemory: '#e55e5e',
  attention: '#ed9e72',
  visualReasoning: '#435f9c',
  spatialProcessing: '#6f98b2',
  executiveFunction: '#e28383',
  cognitiveFlexibility: '#5769aa',
  riskTaking: '#e55e5e',
  strategicPlanning: '#e28383',
  effortMotivation: '#ed9e72',
  decisionMaking: '#435f9c',
  psychomotorSpeed: '#6f98b2',
  perceptualSpeed: '#5769aa',
  emotionRecognition: '#a48bac',
};

function getGameNames(domainKey, games) {
  return Object.entries(games)
    .filter(([, g]) => g.domain === domainKey)
    .map(([, g]) => g.label)
    .join(' + ');
}

export default function CutoffPanel({ cutoff, setCutoff }) {
  const [collapsed, setCollapsed] = useState(false);

  const update = (patch) => {
    setCutoff({ ...cutoff, ...patch });
  };

  const updateDomainMin = (domainKey, value) => {
    const domainMins = { ...cutoff.domainMins, [domainKey]: value };
    if (!value) delete domainMins[domainKey];
    update({ domainMins });
  };

  const resetAll = () => {
    setCutoff({
      cogMin: 0,
      neuroMin: 0,
      logic: 'AND',
      manifestMin: '',
      domainMins: {},
      domainManifest: {},
      applied: false,
    });
  };

  const applyCutoff = () => {
    setCutoff({ ...cutoff, applied: true });
  };

  const cogDomainKeys = Object.keys(COGNITIVE_DOMAINS);
  const neuroDomainKeys = Object.keys(NEURO_DOMAINS);

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-3 cursor-pointer hover:bg-[var(--surface-2)] transition-colors"
        onClick={() => setCollapsed(!collapsed)}
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">🎯</span>
          <h3 className="text-sm font-bold text-[var(--text-primary)]">Candidate Selection Cut-Off</h3>
        </div>
        <span className="text-xs text-[var(--muted)] font-medium">
          {collapsed ? '▼ expand' : '▲ collapse'}
        </span>
      </div>

      {!collapsed && (
        <div className="px-5 pb-5 space-y-5">
          {/* Top Controls Row */}
          <div className="flex items-end gap-4 flex-wrap">
            <ControlGroup label="MIN. COGNITIVE">
              <select
                value={cutoff.cogMin || 0}
                onChange={(e) => update({ cogMin: Number(e.target.value) })}
                className="select-field"
              >
                {COG_THRESHOLD_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </ControlGroup>

            <ControlGroup label="MIN. NEURO">
              <select
                value={cutoff.neuroMin || 0}
                onChange={(e) => update({ neuroMin: Number(e.target.value) })}
                className="select-field"
              >
                {COG_THRESHOLD_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </ControlGroup>

            <ControlGroup label="MANIFEST CUT-OFF">
              <select
                value={cutoff.manifestMin || ''}
                onChange={(e) => update({ manifestMin: e.target.value })}
                className="select-field accent"
              >
                {MANIFEST_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </ControlGroup>

            <ControlGroup label="LOGIC">
              <select
                value={cutoff.logic || 'AND'}
                onChange={(e) => update({ logic: e.target.value })}
                className="select-field"
              >
                {LOGIC_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </ControlGroup>

            <button
              onClick={resetAll}
              className="px-4 py-2 rounded-lg border border-[var(--border)] text-xs font-semibold text-[var(--muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-2)] transition-colors whitespace-nowrap"
            >
              Reset All
            </button>
          </div>

          {/* Cognitive Domain Min Classification */}
          <div>
            <SectionLabel color="#ed9e72" label="COGNITIVE DOMAIN MIN. CLASSIFICATION" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {cogDomainKeys.map(key => (
                <DomainCard
                  key={key}
                  domainKey={key}
                  domain={COGNITIVE_DOMAINS[key]}
                  games={COGNITIVE_GAMES}
                  value={cutoff.domainMins?.[key] || ''}
                  onChange={(v) => updateDomainMin(key, v)}
                  dotColor={DOMAIN_DOTS[key]}
                />
              ))}
            </div>
          </div>

          {/* Neuro Domain Min Classification */}
          <div>
            <SectionLabel color="#acc673" label="NEURO / PSYCHOMETRIC DOMAIN MIN. CLASSIFICATION" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
              {neuroDomainKeys.map(key => (
                <DomainCard
                  key={key}
                  domainKey={key}
                  domain={NEURO_DOMAINS[key]}
                  games={NEURO_GAMES}
                  value={cutoff.domainMins?.[key] || ''}
                  onChange={(v) => updateDomainMin(key, v)}
                  dotColor={DOMAIN_DOTS[key]}
                />
              ))}
            </div>
          </div>

          {/* Help text */}
          <p className="text-xs text-[var(--muted)] italic">
            Select a minimum classification band per domain. "— Any —" means no threshold. Red-bordered cells in the table indicate scores below the required band.
          </p>

          {/* Apply button */}
          <div className="pt-3 border-t border-[var(--border)] flex items-center gap-3">
            <button
              onClick={applyCutoff}
              className="px-5 py-2 rounded-lg bg-[var(--brand)] text-white text-sm font-bold hover:opacity-90 transition-colors"
            >
              Apply Cut-Off
            </button>
            {cutoff.applied && (
              <span className="text-xs font-semibold text-[var(--accent-green)]">✓ Cut-off applied</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ControlGroup({ label, children }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[10px] font-semibold text-[var(--muted)] uppercase tracking-wider">{label}</span>
      {children}
    </div>
  );
}

function SectionLabel({ color, label }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
      <span className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-wider">{label}</span>
    </div>
  );
}

function DomainCard({ domainKey, domain, games, value, onChange, dotColor }) {
  const gameNames = getGameNames(domainKey, games);

  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-3 space-y-2">
      <div className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: dotColor }} />
        <span className="text-xs font-bold text-[var(--text-primary)] truncate">{domain.label}</span>
      </div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="select-field w-full text-xs"
      >
        {BAND_OPTIONS.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <span className="text-[9px] text-[var(--muted)] block truncate" title={gameNames}>
        {gameNames}
      </span>
    </div>
  );
}
