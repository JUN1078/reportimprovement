import * as XLSX from 'xlsx';
import { ARCHETYPES } from '@/data/game-config';

const FACET_COLUMNS = {
  intellect: ['Intelect%', 'Intellect%', 'Intelect'],
  inquisitiveness: ['Inquisitiveness%', 'Inquisitiveness'],
  orderliness: ['Orderliness%', 'Orderliness'],
  selfDiscipline: ['Self-discipline%', 'Self-Discipline%', 'SelfDiscipline%'],
  assertiveness: ['Assertiveness%', 'Assertiveness'],
  sociability: ['Sociability%', 'Sociability'],
  empathy: ['Empathy%', 'Empathy'],
  altruism: ['Altruism%', 'Altruism'],
  emotionalStability: ['Emotional Stability%', 'EmotionalStability%', 'Emotional_Stability%'],
};

const BIG_FIVE = {
  openness: { facets: ['intellect', 'inquisitiveness'], label: 'Openness' },
  conscientiousness: { facets: ['orderliness', 'selfDiscipline'], label: 'Conscientiousness' },
  extraversion: { facets: ['assertiveness', 'sociability'], label: 'Extraversion' },
  agreeableness: { facets: ['empathy', 'altruism'], label: 'Agreeableness' },
  emotionalStability: { facets: ['emotionalStability'], label: 'Emotional Stability' },
};

function getAbsoluteLevel(score) {
  if (score >= 80) return { label: 'Very High', color: '#0f62fe' };
  if (score >= 65) return { label: 'High', color: '#198038' };
  if (score >= 40) return { label: 'Moderate', color: '#b28600' };
  if (score >= 25) return { label: 'Low', color: '#8a3800' };
  return { label: 'Very Low', color: '#da1e28' };
}

function findColumn(row, candidates) {
  for (const c of candidates) {
    if (row[c] !== undefined && row[c] !== null) return c;
    const key = Object.keys(row).find(k => k.toLowerCase().trim() === c.toLowerCase().trim());
    if (key) return key;
  }
  return null;
}

export async function processPersonalityFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target.result, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(ws, { defval: null });

        const participants = {};
        const participantList = [];

        for (const row of rows) {
          // Extract participant info
          const idCol = findColumn(row, ['Partisipan ID', 'Participant ID', 'ID', 'No']);
          const nameCol = findColumn(row, ['Participant Name', 'Name', 'Nama']);

          const id = idCol ? String(row[idCol]).trim() : `P${participantList.length + 1}`;
          const name = nameCol ? String(row[nameCol]).trim() : id;

          // Extract facet scores (0-1 scale → convert to 0-100)
          const facets = {};
          for (const [facetKey, candidates] of Object.entries(FACET_COLUMNS)) {
            const col = findColumn(row, candidates);
            if (col) {
              let val = parseFloat(row[col]);
              if (!isNaN(val)) {
                facets[facetKey] = val <= 1 ? val * 100 : val; // normalize to 0-100
              }
            }
          }

          // Compute Big Five domain scores
          const bigFive = {};
          for (const [domKey, domDef] of Object.entries(BIG_FIVE)) {
            const facetVals = domDef.facets
              .map(f => facets[f])
              .filter(v => v !== undefined);
            if (facetVals.length > 0) {
              bigFive[domKey] = +(facetVals.reduce((a, b) => a + b, 0) / facetVals.length).toFixed(1);
            }
          }

          // Determine archetype (highest Big Five score)
          const domainOrder = ['openness', 'conscientiousness', 'extraversion', 'agreeableness', 'emotionalStability'];
          let dominant = domainOrder[0];
          let highest = bigFive[dominant] || 0;
          let second = domainOrder[1];
          let lowest = domainOrder[0];
          let lowestVal = bigFive[lowest] || 100;

          for (const dk of domainOrder) {
            const val = bigFive[dk] || 0;
            if (val > highest) {
              second = dominant;
              dominant = dk;
              highest = val;
            }
            if (val < lowestVal) {
              lowest = dk;
              lowestVal = val;
            }
          }

          const archetype = ARCHETYPES[dominant] || ARCHETYPES.openness;
          const overallScore = Object.values(bigFive).reduce((a, b) => a + b, 0) / Object.values(bigFive).length;

          const participant = {
            id, name, facets, bigFive,
            dominantTrait: dominant,
            secondTrait: second,
            lowestTrait: lowest,
            archetype: { ...archetype, trait: dominant },
            levels: {},
            overallScore: +overallScore.toFixed(1),
          };

          // Compute levels per domain
          for (const [dk, val] of Object.entries(bigFive)) {
            participant.levels[dk] = getAbsoluteLevel(val);
          }

          participants[id] = participant;
          participantList.push({ id, name });
        }

        resolve({
          participants,
          participantList,
          participantCount: participantList.length,
        });
      } catch (err) {
        reject(new Error(`Personality processing failed: ${err.message}`));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read personality file'));
    reader.readAsArrayBuffer(file);
  });
}
