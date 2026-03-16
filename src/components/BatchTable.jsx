import { useState, useMemo } from 'react';
import { COGNITIVE_DOMAINS, NEURO_DOMAINS } from '@/data/game-config';
import { getClassification } from '@/lib/data-processor';
import { evaluateParticipant } from '@/lib/cutoff-evaluator';

const COG_SHORT = {
  workingMemory: 'WM',
  attention: 'ATT',
  visualReasoning: 'VR',
  spatialProcessing: 'SP',
  executiveFunction: 'EF',
  cognitiveFlexibility: 'CF',
};

const NEURO_SHORT = {
  riskTaking: 'RISK',
  strategicPlanning: 'PLAN',
  effortMotivation: 'EFFORT',
  decisionMaking: 'DECIDE',
  psychomotorSpeed: 'PSYMO',
  perceptualSpeed: 'PERC',
  emotionRecognition: 'EMOT',
};

function getScoreColor(pct, bandCfg) {
  if (pct === undefined || pct === null) return null;
  const cls = getClassification(pct, bandCfg);
  return cls.color;
}

function computeHMLM(p) {
  let hm = 0, lm = 0;
  const cogScores = p.cognitiveScores || {};
  for (const [, pct] of Object.entries(cogScores)) {
    if (pct === undefined || pct === null) continue;
    if (pct > 65) hm++;
    else if (pct < 35) lm++;
  }
  return { hm, lm };
}

export default function BatchTable({ data, personalityData, manifestThreshold, cutoff, onSelectParticipant, bandCfg }) {
  const [sortKey, setSortKey] = useState('overallCognitive');
  const [sortDir, setSortDir] = useState('desc');
  const [search, setSearch] = useState('');

  const participants = useMemo(() => {
    if (!data?.participants) return [];
    let list = Object.values(data.participants);

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q));
    }

    list.sort((a, b) => {
      let va, vb;
      if (sortKey === 'name') {
        va = a.name; vb = b.name;
        return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
      }
      if (sortKey === 'overallCognitive') { va = a.overallCognitive || 0; vb = b.overallCognitive || 0; }
      else if (sortKey === 'overallNeuro') { va = a.overallNeuro || 0; vb = b.overallNeuro || 0; }
      else if (sortKey.startsWith('cog_')) { const k = sortKey.slice(4); va = a.cognitiveScores?.[k] || 0; vb = b.cognitiveScores?.[k] || 0; }
      else if (sortKey.startsWith('neu_')) { const k = sortKey.slice(4); va = a.neuroScores?.[k] || 0; vb = b.neuroScores?.[k] || 0; }
      else if (sortKey === 'hm') {
        const ha = computeHMLM(a); const hb = computeHMLM(b);
        va = ha.hm; vb = hb.hm;
      }
      else if (sortKey === 'qualified') {
        const ea = evaluateParticipant(a, cutoff);
        const eb = evaluateParticipant(b, cutoff);
        va = ea.qualified === true ? 1 : ea.qualified === false ? 0 : 0.5;
        vb = eb.qualified === true ? 1 : eb.qualified === false ? 0 : 0.5;
      }
      else { va = 0; vb = 0; }
      return sortDir === 'asc' ? va - vb : vb - va;
    });

    return list;
  }, [data, search, sortKey, sortDir, manifestThreshold, cutoff]);

  const handleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const cogDomainKeys = Object.keys(COGNITIVE_DOMAINS);
  const neuroDomainKeys = Object.keys(NEURO_DOMAINS);
  const totalParticipants = Object.keys(data?.participants || {}).length;
  const isApplied = cutoff?.applied;

  // Count qualified
  const qualifiedCount = useMemo(() => {
    if (!isApplied || !data?.participants) return null;
    let q = 0;
    for (const p of Object.values(data.participants)) {
      const ev = evaluateParticipant(p, cutoff);
      if (ev.qualified) q++;
    }
    return q;
  }, [data, cutoff, isApplied]);

  const exportCSV = () => {
    const cogKeys = Object.keys(COGNITIVE_DOMAINS);
    const neuKeys = Object.keys(NEURO_DOMAINS);

    const headers = [
      'No', 'ID', 'Name',
      ...(isApplied ? ['Status'] : []),
      'COG Overall',
      ...cogKeys.map(k => COG_SHORT[k]),
      'NEURO Overall',
      ...neuKeys.map(k => NEURO_SHORT[k]),
      'HM', 'LM',
    ];

    const rows = participants.map((p, idx) => {
      const { hm, lm } = computeHMLM(p);
      const ev = isApplied ? evaluateParticipant(p, cutoff) : null;
      return [
        idx + 1,
        p.id,
        p.name,
        ...(isApplied ? [ev?.qualified === true ? 'Qualified' : ev?.qualified === false ? 'Not Qualified' : '-'] : []),
        p.overallCognitive != null ? Math.round(p.overallCognitive) : '',
        ...cogKeys.map(k => p.cognitiveScores?.[k] != null ? Math.round(p.cognitiveScores[k]) : ''),
        p.overallNeuro != null ? Math.round(p.overallNeuro) : '',
        ...neuKeys.map(k => p.neuroScores?.[k] != null ? Math.round(p.neuroScores[k]) : ''),
        hm, lm,
      ];
    });

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `participants_${totalParticipants}pax.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!data?.participants) return null;

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            Participants <span className="text-[var(--muted)] font-normal">({totalParticipants})</span>
          </h2>
          {isApplied && qualifiedCount !== null && (
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[var(--accent-green)]/15 text-[var(--accent-green)]">
              {qualifiedCount} Qualified
            </span>
          )}
          {isApplied && qualifiedCount !== null && (
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[var(--accent-red)]/15 text-[var(--accent-red)]">
              {totalParticipants - qualifiedCount} Not Qualified
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={exportCSV}
            className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs font-semibold text-[var(--muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-2)] transition-colors"
          >
            Export CSV
          </button>
          <input
            type="text"
            placeholder="Search by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-sm text-[var(--text-primary)] placeholder:text-[var(--muted)] w-56"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-[var(--surface-2)] border-b border-[var(--border)]">
              <th className="px-2 py-2.5 text-center font-semibold text-[var(--muted)] w-8">#</th>
              <ColHeader label="NAME" sortKey="name" current={sortKey} dir={sortDir} onClick={handleSort} align="left" minW="120px" sticky />
              {isApplied && (
                <ColHeader label="STATUS" sortKey="qualified" current={sortKey} dir={sortDir} onClick={handleSort} />
              )}
              <ColHeader label="COG" sortKey="overallCognitive" current={sortKey} dir={sortDir} onClick={handleSort} highlight />
              {cogDomainKeys.map(k => (
                <ColHeader key={k} label={COG_SHORT[k] || k} sortKey={`cog_${k}`} current={sortKey} dir={sortDir} onClick={handleSort} />
              ))}
              <ColHeader label="NEURO" sortKey="overallNeuro" current={sortKey} dir={sortDir} onClick={handleSort} highlight />
              {neuroDomainKeys.map(k => (
                <ColHeader key={k} label={NEURO_SHORT[k] || k} sortKey={`neu_${k}`} current={sortKey} dir={sortDir} onClick={handleSort} />
              ))}
              <ColHeader label="HM/LM" sortKey="hm" current={sortKey} dir={sortDir} onClick={handleSort} />
              <th className="px-2 py-2.5 text-center font-semibold text-[var(--muted)] uppercase text-[10px] tracking-wider">Report</th>
            </tr>
          </thead>
          <tbody>
            {participants.map((p, idx) => {
              const { hm, lm } = computeHMLM(p);
              const evaluation = isApplied ? evaluateParticipant(p, cutoff) : null;
              const domFail = evaluation?.domainFailures || {};

              return (
                <tr key={p.id} className={`border-t border-[var(--border)] hover:bg-[var(--surface-2)]/40 transition-colors ${
                  evaluation?.qualified === false ? 'bg-[var(--accent-red)]/3' : ''
                }`}>
                  <td className="px-2 py-2 text-center text-[var(--muted)] font-medium">{idx + 1}</td>
                  <td className="px-3 py-2 font-semibold text-[var(--text-primary)] whitespace-nowrap sticky left-0 bg-[var(--surface)] z-10">
                    {p.name}
                  </td>
                  {isApplied && (
                    <td className="px-2 py-2 text-center">
                      {evaluation?.qualified === true && (
                        <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--accent-green)]/15 text-[var(--accent-green)]">
                          Qualified
                        </span>
                      )}
                      {evaluation?.qualified === false && (
                        <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--accent-red)]/15 text-[var(--accent-red)]" title={evaluation.failures.join('\n')}>
                          Not Qualified
                        </span>
                      )}
                      {evaluation?.qualified === null && (
                        <span className="text-[var(--muted)] text-[10px]">—</span>
                      )}
                    </td>
                  )}
                  <ScoreCell pct={p.overallCognitive} sten={p.overallCognitiveSten} bandCfg={bandCfg} bold fail={isApplied && cutoff.cogMin > 0 && p.overallCognitive < cutoff.cogMin} />
                  {cogDomainKeys.map(k => (
                    <ScoreCell key={k} pct={p.cognitiveScores?.[k]} sten={p.cognitiveSten?.[k]} bandCfg={bandCfg} fail={domFail[k]} />
                  ))}
                  <ScoreCell pct={p.overallNeuro} sten={p.overallNeuroSten} bandCfg={bandCfg} bold fail={isApplied && cutoff.neuroMin > 0 && p.overallNeuro < cutoff.neuroMin} />
                  {neuroDomainKeys.map(k => (
                    <ScoreCell key={k} pct={p.neuroScores?.[k]} sten={p.neuroSten?.[k]} bandCfg={bandCfg} fail={domFail[k]} />
                  ))}
                  <td className="px-2 py-2 text-center whitespace-nowrap">
                    {(hm > 0 || lm > 0) ? (
                      <>
                        <span className="inline-block min-w-[22px] px-1 py-0.5 rounded text-[10px] font-bold text-green-400 bg-green-400/10">{hm}H</span>
                        {' '}
                        <span className="inline-block min-w-[22px] px-1 py-0.5 rounded text-[10px] font-bold text-red-400 bg-red-400/10">{lm}L</span>
                      </>
                    ) : (
                      <span className="text-[var(--muted)]">—</span>
                    )}
                  </td>
                  <td className="px-2 py-2 text-center">
                    <button
                      onClick={() => onSelectParticipant(p.id)}
                      className="px-2.5 py-1 rounded-md bg-[var(--brand)]/10 text-[var(--brand)] text-[10px] font-bold uppercase tracking-wide hover:bg-[var(--brand)]/20 transition-colors"
                    >
                      View
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ColHeader({ label, sortKey, current, dir, onClick, sticky, highlight, align = 'center', minW }) {
  const isActive = current === sortKey;
  return (
    <th
      onClick={() => onClick(sortKey)}
      className={`px-2 py-2.5 font-semibold cursor-pointer select-none whitespace-nowrap transition-colors uppercase text-[10px] tracking-wider hover:text-[var(--brand)] ${
        align === 'left' ? 'text-left' : 'text-center'
      } ${isActive ? 'text-[var(--brand)]' : 'text-[var(--muted)]'} ${
        sticky ? 'sticky left-0 bg-[var(--surface-2)] z-10 px-3' : ''
      } ${highlight ? 'bg-[var(--brand)]/5' : ''}`}
      style={minW ? { minWidth: minW } : undefined}
    >
      {label}
      {isActive && <span className="ml-0.5">{dir === 'asc' ? '↑' : '↓'}</span>}
    </th>
  );
}

function ScoreCell({ sten, pct, bandCfg, bold, fail }) {
  if (pct === undefined || pct === null) {
    return (
      <td className="px-1 py-2 text-center">
        <span className="inline-block min-w-[28px] px-1.5 py-0.5 rounded-md bg-[var(--surface-3)]/50 text-[var(--muted)] text-xs font-medium">
          —
        </span>
      </td>
    );
  }

  const color = getScoreColor(pct, bandCfg);
  return (
    <td className="px-1 py-2 text-center">
      <span
        className={`inline-block min-w-[28px] px-1.5 py-0.5 rounded-md text-white text-xs ${bold ? 'font-extrabold' : 'font-semibold'}`}
        style={{
          backgroundColor: color || '#64748b',
          outline: fail ? '2px solid var(--accent-red)' : 'none',
          outlineOffset: '1px',
        }}
        title={`Percentile: ${Math.round(pct)} | STEN: ${sten || '-'}`}
      >
        {Math.round(pct)}
      </span>
    </td>
  );
}
