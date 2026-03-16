import { COGNITIVE_DOMAINS, NEURO_DOMAINS } from '@/data/game-config';

// Band name → minimum percentile threshold
const BAND_THRESHOLDS = {
  'Superior': 91,
  'High Average': 75,
  'Average': 25,
  'Low Average': 10,
};

/**
 * Evaluate a single participant against cutoff criteria.
 * Returns { qualified: boolean, failures: string[], cogPass, neuroPass, domainFailures: { key: true } }
 */
export function evaluateParticipant(participant, cutoff) {
  if (!cutoff || !cutoff.applied) return { qualified: null, failures: [], domainFailures: {} };

  const failures = [];
  const domainFailures = {};
  const checks = [];

  // 1. Overall cognitive minimum
  if (cutoff.cogMin > 0 && participant.overallCognitive !== undefined) {
    const pass = participant.overallCognitive >= cutoff.cogMin;
    if (!pass) failures.push(`Overall Cognitive ${Math.round(participant.overallCognitive)} < ${cutoff.cogMin}`);
    checks.push(pass);
  }

  // 2. Overall neuro minimum
  if (cutoff.neuroMin > 0 && participant.overallNeuro !== undefined) {
    const pass = participant.overallNeuro >= cutoff.neuroMin;
    if (!pass) failures.push(`Overall Neuro ${Math.round(participant.overallNeuro)} < ${cutoff.neuroMin}`);
    checks.push(pass);
  }

  // 3. Per-domain minimum classification
  if (cutoff.domainMins) {
    for (const [domainKey, requiredBand] of Object.entries(cutoff.domainMins)) {
      if (!requiredBand) continue;
      const minPct = BAND_THRESHOLDS[requiredBand];
      if (minPct === undefined) continue;

      // Check cognitive domains
      if (COGNITIVE_DOMAINS[domainKey]) {
        const pct = participant.cognitiveScores?.[domainKey];
        if (pct !== undefined && pct !== null) {
          const pass = pct >= minPct;
          if (!pass) {
            failures.push(`${COGNITIVE_DOMAINS[domainKey].label}: ${Math.round(pct)} < ${minPct} (${requiredBand})`);
            domainFailures[domainKey] = true;
          }
          checks.push(pass);
        }
      }

      // Check neuro domains
      if (NEURO_DOMAINS[domainKey]) {
        const pct = participant.neuroScores?.[domainKey];
        if (pct !== undefined && pct !== null) {
          const pass = pct >= minPct;
          if (!pass) {
            failures.push(`${NEURO_DOMAINS[domainKey].label}: ${Math.round(pct)} < ${minPct} (${requiredBand})`);
            domainFailures[domainKey] = true;
          }
          checks.push(pass);
        }
      }
    }
  }

  // If no checks were configured, everyone qualifies
  if (checks.length === 0) return { qualified: null, failures: [], domainFailures: {} };

  // Apply logic (AND = all must pass, OR = any can pass)
  const logic = cutoff.logic || 'AND';
  const qualified = logic === 'AND'
    ? checks.every(c => c)
    : checks.some(c => c);

  return { qualified, failures, domainFailures };
}

/**
 * Evaluate all participants. Returns Map<id, evaluation>
 */
export function evaluateAll(participants, cutoff) {
  const results = {};
  for (const [id, p] of Object.entries(participants)) {
    results[id] = evaluateParticipant(p, cutoff);
  }
  return results;
}
