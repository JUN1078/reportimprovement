import { useState, useRef } from 'react';
import { COGNITIVE_GAMES, NEURO_GAMES, COGNITIVE_DOMAINS, NEURO_DOMAINS } from '@/data/game-config';

// Game icons (emoji placeholders matching the screenshot style)
const GAME_ICONS = {
  target_shooter: '🎯',
  reverse_retention: '🧩',
  mallet_math: '🔨',
  odd_one_out: '🔍',
  object_turn: '💎',
  match_blast: '💥',
  speed_sorting: '📋',
  balloon: '🎈',
  card_game: '🃏',
  face_game: '😀',
  hard_or_easy_task: '💪',
  keypress_game: '⌨',
  length_game: '📏',
  tower: '🗼',
};

function getDomainLabel(gameKey, games) {
  const game = games[gameKey];
  if (!game) return '';
  const domainKey = game.domain;
  const domains = game.category === 'cognitive' ? COGNITIVE_DOMAINS : NEURO_DOMAINS;
  return domains[domainKey]?.label || domainKey;
}

export default function UploadPanel({
  files, personalityFile, addFiles, removeFile,
  process, analyzeFlags, setAnalyzeFlags, processing, error, canProcess
}) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef();

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    addFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const cogCount = Object.keys(COGNITIVE_GAMES).filter(k => files[k]).length;
  const neuroCount = Object.keys(NEURO_GAMES).filter(k => files[k]).length;
  const persCount = personalityFile ? 1 : 0;
  const totalUploaded = Object.keys(files).length + persCount;

  return (
    <div className="space-y-6">
      {/* Analyze Toggle Bar */}
      <div className="flex items-center justify-center gap-4">
        <span className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider">Analyze:</span>
        <AnalyzeToggle
          label="Cognitive"
          count={`${cogCount}/7`}
          color="#ed9e72"
          active={analyzeFlags.cognitive}
          onChange={(v) => setAnalyzeFlags({ ...analyzeFlags, cognitive: v })}
        />
        <AnalyzeToggle
          label="Neuro"
          count={`${neuroCount}/7`}
          color="#acc673"
          active={analyzeFlags.neuro}
          onChange={(v) => setAnalyzeFlags({ ...analyzeFlags, neuro: v })}
        />
        <AnalyzeToggle
          label="Personality"
          count={`${persCount}/1`}
          color="#879ac1"
          active={analyzeFlags.personality}
          onChange={(v) => setAnalyzeFlags({ ...analyzeFlags, personality: v })}
        />
      </div>

      {/* Drop Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={() => setDragOver(false)}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
          dragOver
            ? 'border-[var(--brand)] bg-[var(--brand)]/5 scale-[1.005]'
            : 'border-[var(--border)] hover:border-[var(--brand-light)] hover:bg-[var(--surface-2)]'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".xlsx"
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />
        <div className="flex flex-col items-center">
          <div className="text-5xl mb-4">📂</div>
          <p className="text-lg font-bold text-[var(--text-primary)]">
            Drop all XLSX files here
          </p>
          <p className="text-xs text-[var(--muted)] mt-2">
            Game files <code className="px-1.5 py-0.5 rounded bg-[var(--surface-2)] text-[10px] font-mono">raw_scores_GAME_DATE.xlsx</code> + Personality <code className="px-1.5 py-0.5 rounded bg-[var(--surface-2)] text-[10px] font-mono">Scoring Personality.xlsx</code>
          </p>

          {/* Counter badges */}
          <div className="flex items-center gap-4 mt-5">
            <CountBadge value={cogCount} total={7} label="Cognitive" color="#ed9e72" />
            <CountBadge value={neuroCount} total={7} label="Neuro" color="#acc673" />
            <CountBadge value={persCount} total={1} label="Personality" color="#879ac1" />
            <CountBadge value={totalUploaded} total={15} label="Total" color="var(--brand)" ring />
          </div>
        </div>
      </div>

      {/* Cognitive Games Grid */}
      <div>
        <SectionLabel emoji="🧠" color="#ed9e72" label={`COGNITIVE GAMES (${cogCount}/7)`} />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {Object.entries(COGNITIVE_GAMES).map(([key, cfg]) => (
            <GameCard
              key={key}
              icon={GAME_ICONS[key] || '🎮'}
              name={cfg.label}
              domain={getDomainLabel(key, COGNITIVE_GAMES)}
              loaded={!!files[key]}
              onRemove={() => removeFile(key)}
            />
          ))}
        </div>
      </div>

      {/* Neuro Games Grid */}
      <div>
        <SectionLabel emoji="🧬" color="#acc673" label={`NEURO / PSYCHOMETRIC GAMES (${neuroCount}/7)`} />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {Object.entries(NEURO_GAMES).map(([key, cfg]) => (
            <GameCard
              key={key}
              icon={GAME_ICONS[key] || '🎮'}
              name={cfg.label}
              domain={getDomainLabel(key, NEURO_GAMES)}
              loaded={!!files[key]}
              onRemove={() => removeFile(key)}
            />
          ))}
        </div>
      </div>

      {/* Personality */}
      <div>
        <SectionLabel emoji="🎭" color="#879ac1" label="PERSONALITY SCORING" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          <GameCard
            icon="📊"
            name="Scoring Personality.xlsx"
            domain={personalityFile ? 'Uploaded' : 'Not uploaded — drop above'}
            loaded={!!personalityFile}
            onRemove={() => removeFile('personality')}
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-[var(--accent-red)]/10 border border-[var(--accent-red)]/20 rounded-xl p-4 text-[var(--accent-red)] text-sm flex items-center gap-3">
          <span className="text-lg">⚠</span>
          <span>{error}</span>
        </div>
      )}

      {/* Process Button */}
      <div className="flex justify-center">
        <button
          onClick={process}
          disabled={!canProcess || processing}
          className={`px-12 py-3.5 rounded-2xl font-bold text-base transition-all flex items-center gap-2 ${
            canProcess && !processing
              ? 'bg-[var(--brand)] text-white hover:opacity-90 active:scale-[0.98] shadow-lg'
              : 'bg-[var(--surface-3)] text-[var(--muted)] cursor-not-allowed'
          }`}
        >
          {processing ? (
            <>
              <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
                <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="opacity-75" />
              </svg>
              Processing...
            </>
          ) : (
            <>🚀 Process</>
          )}
        </button>
      </div>
    </div>
  );
}

function AnalyzeToggle({ label, count, color, active, onChange }) {
  return (
    <button
      onClick={() => onChange(!active)}
      className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all border ${
        active
          ? 'border-current bg-[var(--surface-2)]'
          : 'border-[var(--border)] text-[var(--muted)] opacity-50'
      }`}
      style={active ? { color } : undefined}
    >
      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color, opacity: active ? 1 : 0.3 }} />
      {label}
      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--surface-3)] text-[var(--muted)]">{count}</span>
    </button>
  );
}

function CountBadge({ value, total, label, color, ring }) {
  return (
    <div className={`flex items-center gap-1.5 text-xs font-semibold ${ring ? 'px-3 py-1 rounded-full border border-[var(--border)]' : ''}`}>
      <span className="font-bold" style={{ color }}>{value}</span>
      <span className="text-[var(--muted)]">/ {total} {label}</span>
    </div>
  );
}

function SectionLabel({ emoji, color, label }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <span>{emoji}</span>
      <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color }}>{label}</span>
    </div>
  );
}

function GameCard({ icon, name, domain, loaded, onRemove }) {
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all group ${
      loaded
        ? 'bg-[var(--surface-2)] border-[var(--accent-green)]/30'
        : 'bg-[var(--surface-2)] border-[var(--border)]'
    }`}>
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg flex-shrink-0 ${
        loaded ? 'bg-[var(--accent-green)]/15' : 'bg-[var(--surface-3)]/50'
      }`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-xs font-bold truncate ${loaded ? 'text-[var(--text-primary)]' : 'text-[var(--muted)]'}`}>{name}</p>
        <p className="text-[10px] text-[var(--muted)] truncate">{domain}</p>
      </div>
      {loaded ? (
        <button onClick={(e) => { e.stopPropagation(); onRemove(); }} className="text-[var(--muted)] hover:text-[var(--accent-red)] text-xs opacity-0 group-hover:opacity-100 transition-opacity">✕</button>
      ) : (
        <span className="text-[var(--muted)] text-xs">—</span>
      )}
    </div>
  );
}
