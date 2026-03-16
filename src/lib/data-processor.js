import * as XLSX from 'xlsx';
import {
  ALL_GAMES, COGNITIVE_DOMAINS, NEURO_DOMAINS,
  STEN_BOUNDS, DEFAULT_BAND_CFG, BAND_COLORS
} from '@/data/game-config';

// ── Scoring Functions ──

export function computePercentile(allScores, value) {
  const valid = allScores.filter(s => !isNaN(s) && s !== null);
  if (valid.length === 0) return 50;
  const below = valid.filter(s => s < value).length;
  const equal = valid.filter(s => s === value).length;
  return Math.min(99, Math.max(1,
    Math.round(((below + 0.5 * equal) / valid.length) * 100)
  ));
}

export function percentileToSten(pct) {
  for (let i = 0; i < STEN_BOUNDS.length; i++) {
    if (pct < STEN_BOUNDS[i]) return i + 1;
  }
  return 10;
}

export function getClassification(pct, bandCfg = DEFAULT_BAND_CFG) {
  if (pct >= bandCfg.t1) return { label: 'Superior', color: '#0f62fe', bg: '#eef4ff' };
  if (pct >= bandCfg.t2) return { label: 'High Average', color: '#198038', bg: '#f0fdf4' };
  if (pct >= bandCfg.t3) return { label: 'Average', color: '#b28600', bg: '#fffbeb' };
  if (pct >= bandCfg.t4) return { label: 'Low Average', color: '#8a3800', bg: '#fff7ed' };
  return { label: 'Below Average', color: '#da1e28', bg: '#fef2f2' };
}

// ── XLSX Parsing ──

function parseXLSX(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target.result, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(ws, { defval: null });
        resolve(rows);
      } catch (err) {
        reject(new Error(`Failed to parse XLSX: ${err.message}`));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
}

function getGameKeyFromFilename(filename) {
  const match = filename.match(/raw_scores_(\w+?)_\d/);
  return match ? match[1] : null;
}

// ── Score Extraction ──

function findColumn(row, candidates) {
  for (const c of candidates) {
    if (row[c] !== undefined && row[c] !== null) return c;
    // Case-insensitive exact match
    const exactKey = Object.keys(row).find(k => k.toLowerCase().trim() === c.toLowerCase().trim());
    if (exactKey) return exactKey;
  }
  // Partial match fallback: find columns that START with any candidate
  for (const c of candidates) {
    const cLow = c.toLowerCase().trim();
    const partialKey = Object.keys(row).find(k => k.toLowerCase().trim().startsWith(cLow));
    if (partialKey) return partialKey;
  }
  // Contains match fallback
  for (const c of candidates) {
    const cLow = c.toLowerCase().trim();
    const containsKey = Object.keys(row).find(k => k.toLowerCase().includes(cLow));
    if (containsKey) return containsKey;
  }
  return null;
}

function groupByParticipant(rows) {
  const groups = {};
  let currentId = null;
  let currentName = null;
  let currentEmail = null;
  let currentCompany = null;

  for (const row of rows) {
    const idCol = findColumn(row, ['Partisipan ID', 'Participant ID', 'ParticipantID']);
    const nameCol = findColumn(row, ['Participant Name', 'Name']);
    const emailCol = findColumn(row, ['Participant Email', 'Email']);
    const companyCol = findColumn(row, ['Participant Company', 'Company']);

    if (idCol && row[idCol]) currentId = String(row[idCol]).trim();
    if (nameCol && row[nameCol]) currentName = String(row[nameCol]).trim();
    if (emailCol && row[emailCol]) currentEmail = String(row[emailCol]).trim();
    if (companyCol && row[companyCol]) currentCompany = String(row[companyCol]).trim();

    if (!currentId) continue;

    if (!groups[currentId]) {
      groups[currentId] = {
        id: currentId,
        name: currentName || currentId,
        email: currentEmail || '',
        company: currentCompany || '',
        rows: [],
      };
    }
    groups[currentId].rows.push(row);
  }
  return groups;
}

function extractPrimaryScore(rows, gameConfig) {
  const col = gameConfig.primaryColumn;
  const altCols = gameConfig.altColumns || [];
  const allCandidates = [col, ...altCols];

  if (gameConfig.extraction === 'lastNonNull') {
    for (let i = rows.length - 1; i >= 0; i--) {
      const colName = findColumn(rows[i], allCandidates);
      if (colName && rows[i][colName] !== null && rows[i][colName] !== '') {
        const val = parseFloat(rows[i][colName]);
        if (!isNaN(val)) return val;
      }
    }
    return null;
  }

  if (gameConfig.extraction === 'computeIGT') {
    // Try Net Score first
    for (let i = rows.length - 1; i >= 0; i--) {
      const colName = findColumn(rows[i], ['Net Score', 'NetScore']);
      if (colName && rows[i][colName] !== null) {
        const val = parseFloat(rows[i][colName]);
        if (!isNaN(val)) return val;
      }
    }
    // Fallback: compute from Total Gain - Total Loss
    for (let i = rows.length - 1; i >= 0; i--) {
      const gainCol = findColumn(rows[i], ['Total Gain']);
      const lossCol = findColumn(rows[i], ['Total Loss']);
      if (gainCol && lossCol && rows[i][gainCol] !== null && rows[i][lossCol] !== null) {
        const gain = parseFloat(rows[i][gainCol]);
        const loss = parseFloat(rows[i][lossCol]);
        if (!isNaN(gain) && !isNaN(loss)) return gain - Math.abs(loss);
      }
    }
    // Fallback: compute from deck choice counts (C+D) - (A+B)
    for (let i = rows.length - 1; i >= 0; i--) {
      const deckC = findColumn(rows[i], ['Total Klik Deck C']);
      const deckD = findColumn(rows[i], ['Total Klik Deck D']);
      const deckA = findColumn(rows[i], ['Total Klik Deck A']);
      const deckB = findColumn(rows[i], ['Total Klik Deck B']);
      if (deckC && deckD && deckA && deckB) {
        const c = parseFloat(rows[i][deckC]) || 0;
        const d = parseFloat(rows[i][deckD]) || 0;
        const a = parseFloat(rows[i][deckA]) || 0;
        const b = parseFloat(rows[i][deckB]) || 0;
        if (c + d + a + b > 0) return (c + d) - (a + b);
      }
    }
    return null;
  }

  if (gameConfig.extraction === 'computeAccuracy') {
    for (let i = rows.length - 1; i >= 0; i--) {
      const colName = findColumn(rows[i], ['Accuracy', 'Accuracy %', 'Akurasi', 'Akurasi (Proporsi)', ...altCols]);
      if (colName && rows[i][colName] !== null && rows[i][colName] !== '') {
        const val = parseFloat(rows[i][colName]);
        if (!isNaN(val)) return val > 1 ? val : val * 100;
      }
    }
    // Fallback: compute from Correct/Total
    for (let i = rows.length - 1; i >= 0; i--) {
      const correctCol = findColumn(rows[i], ['Correct', 'Jumlah Jawaban Benar']);
      const totalCol = findColumn(rows[i], ['Total', 'Total Soal']);
      if (correctCol && totalCol) {
        const correct = parseFloat(rows[i][correctCol]);
        const total = parseFloat(rows[i][totalCol]);
        if (!isNaN(correct) && !isNaN(total) && total > 0) return (correct / total) * 100;
      }
    }
    return null;
  }

  if (gameConfig.extraction === 'computeHardProportion') {
    for (let i = rows.length - 1; i >= 0; i--) {
      const colName = findColumn(rows[i], ['Hard Proportion', 'HardProportion', 'Hard Task Proportion', 'Proporsi memilih Hard Task', ...altCols]);
      if (colName && rows[i][colName] !== null && rows[i][colName] !== '') {
        const val = parseFloat(rows[i][colName]);
        if (!isNaN(val)) return val > 1 ? val : val * 100;
      }
    }
    // Fallback: compute from frequency
    for (let i = rows.length - 1; i >= 0; i--) {
      const hardCol = findColumn(rows[i], ['Frekuensi memilih Hard Task']);
      const easyCol = findColumn(rows[i], ['Frekuensi memilih Easy Task']);
      if (hardCol && easyCol) {
        const hard = parseFloat(rows[i][hardCol]);
        const easy = parseFloat(rows[i][easyCol]);
        if (!isNaN(hard) && !isNaN(easy) && (hard + easy) > 0) return (hard / (hard + easy)) * 100;
      }
    }
    return null;
  }

  return null;
}

function extractSecondaryMetrics(rows, gameConfig) {
  const metrics = {};
  if (!gameConfig.secondaryMetrics) return metrics;

  for (const metricDef of gameConfig.secondaryMetrics) {
    for (let i = rows.length - 1; i >= 0; i--) {
      const colName = findColumn(rows[i], [metricDef.column]);
      if (colName && rows[i][colName] !== null) {
        const val = parseFloat(rows[i][colName]);
        if (!isNaN(val)) {
          metrics[metricDef.key] = val;
          break;
        }
      }
    }
  }
  return metrics;
}

// ── Main Processing Pipeline ──

export async function processFiles(files) {
  // files: Record<gameKey, File>
  const participantMap = {}; // id -> ParticipantData
  const gameData = {};       // gameKey -> { scores: Record<id, number>, ... }

  // Parse each game file
  for (const [gameKey, file] of Object.entries(files)) {
    const config = ALL_GAMES[gameKey];
    if (!config) {
      console.warn(`Unknown game key: ${gameKey}`);
      continue;
    }

    const rows = await parseXLSX(file);
    const groups = groupByParticipant(rows);

    gameData[gameKey] = { scores: {}, metrics: {} };

    for (const [pid, group] of Object.entries(groups)) {
      // Ensure participant exists in map
      if (!participantMap[pid]) {
        participantMap[pid] = createEmptyParticipant(pid, group.name, group.email, group.company);
      }

      // Extract primary score
      const score = extractPrimaryScore(group.rows, config);
      if (score !== null) {
        participantMap[pid].metrics[gameKey] = { primaryScore: score };
        gameData[gameKey].scores[pid] = score;

        // Extract secondary metrics
        const secondary = extractSecondaryMetrics(group.rows, config);
        Object.assign(participantMap[pid].metrics[gameKey], secondary);
        gameData[gameKey].metrics[pid] = secondary;
      }
    }
  }

  // Compute percentiles per game
  for (const [gameKey, gd] of Object.entries(gameData)) {
    const allScores = Object.values(gd.scores);
    for (const [pid, score] of Object.entries(gd.scores)) {
      const pct = computePercentile(allScores, score);
      const sten = percentileToSten(pct);
      participantMap[pid].percentiles[gameKey] = pct;
      participantMap[pid].stens[gameKey] = sten;
    }
  }

  // Compute domain scores
  for (const pid of Object.keys(participantMap)) {
    computeDomainScores(participantMap[pid]);
  }

  // Compute batch norms
  const batchNorms = computeBatchNorms(participantMap);

  return {
    participants: participantMap,
    batchNorms,
    gameData,
    participantCount: Object.keys(participantMap).length,
  };
}

function createEmptyParticipant(id, name, email, company) {
  return {
    id, name, email, company,
    metrics: {},
    percentiles: {},
    stens: {},
    cognitiveScores: {},
    neuroScores: {},
    cognitiveSten: {},
    neuroSten: {},
    overallCognitive: 0,
    overallCognitiveSten: 0,
    overallNeuro: 0,
    overallNeuroSten: 0,
  };
}

function computeDomainScores(participant) {
  // Cognitive domains
  const cogDomainPcts = [];
  for (const [domKey, domConfig] of Object.entries(COGNITIVE_DOMAINS)) {
    const gamePcts = domConfig.games
      .map(g => participant.percentiles[g])
      .filter(p => p !== undefined);
    if (gamePcts.length > 0) {
      const domPct = Math.round(gamePcts.reduce((a, b) => a + b, 0) / gamePcts.length);
      participant.cognitiveScores[domKey] = domPct;
      participant.cognitiveSten[domKey] = percentileToSten(domPct);
      cogDomainPcts.push(domPct);
    }
  }
  if (cogDomainPcts.length > 0) {
    participant.overallCognitive = Math.round(cogDomainPcts.reduce((a, b) => a + b, 0) / cogDomainPcts.length);
    participant.overallCognitiveSten = percentileToSten(participant.overallCognitive);
  }

  // Neuro domains
  const neuroDomainPcts = [];
  for (const [domKey, domConfig] of Object.entries(NEURO_DOMAINS)) {
    const gamePcts = domConfig.games
      .map(g => participant.percentiles[g])
      .filter(p => p !== undefined);
    if (gamePcts.length > 0) {
      const domPct = Math.round(gamePcts.reduce((a, b) => a + b, 0) / gamePcts.length);
      participant.neuroScores[domKey] = domPct;
      participant.neuroSten[domKey] = percentileToSten(domPct);
      neuroDomainPcts.push(domPct);
    }
  }
  if (neuroDomainPcts.length > 0) {
    participant.overallNeuro = Math.round(neuroDomainPcts.reduce((a, b) => a + b, 0) / neuroDomainPcts.length);
    participant.overallNeuroSten = percentileToSten(participant.overallNeuro);
  }
}

function computeBatchNorms(participants) {
  const pList = Object.values(participants);
  const norms = { cognitive: {}, neuro: {} };

  for (const domKey of Object.keys(COGNITIVE_DOMAINS)) {
    const vals = pList.map(p => p.cognitiveSten[domKey]).filter(v => v !== undefined);
    if (vals.length > 0) {
      const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
      const sd = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length);
      norms.cognitive[domKey] = { mean: +mean.toFixed(2), sd: +sd.toFixed(2), n: vals.length };
    }
  }

  for (const domKey of Object.keys(NEURO_DOMAINS)) {
    const vals = pList.map(p => p.neuroSten[domKey]).filter(v => v !== undefined);
    if (vals.length > 0) {
      const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
      const sd = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length);
      norms.neuro[domKey] = { mean: +mean.toFixed(2), sd: +sd.toFixed(2), n: vals.length };
    }
  }

  return norms;
}
