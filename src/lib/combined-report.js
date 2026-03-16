import { COGNITIVE_DOMAINS, NEURO_DOMAINS, BAND_COLORS, DEFAULT_BAND_CFG, ARCHETYPES } from '@/data/game-config';
import { getClassification, percentileToSten } from '@/lib/data-processor';
import { DISCLAIMER_HTML } from '@/data/disclaimer';
import { READING_GUIDE_HTML } from '@/data/reading-guide';
import {
  coverPage, pageHeader, pageFooter, radarChartConfig, svgDonutChart,
  classify, fmt, pct, badgeHtml, stenBarHtml, bellCurveSVG, domainRow,
  comparisonTableHtml, gapRecommendationsHtml, stenBadge, cutoffResultPage
} from '@/lib/report-utils';
import { evaluateParticipant } from '@/lib/cutoff-evaluator';

// ── Combined Summary Report ──

export function generateCombinedReport({
  cognitiveParticipant, neuroParticipant, personalityParticipant,
  allCogNeuroParticipants, allPersonalityParticipants,
  isIndividual, cutoff, bandCfg = DEFAULT_BAND_CFG, batchNorms
}) {
  if (isIndividual) {
    return generateIndividualCombined(
      cognitiveParticipant, neuroParticipant, personalityParticipant,
      allCogNeuroParticipants, allPersonalityParticipants, cutoff, bandCfg, batchNorms
    );
  }
  return generateBatchCombined(
    allCogNeuroParticipants, allPersonalityParticipants, bandCfg, batchNorms
  );
}

// ── Helper: get all domain scores as sorted array ──
function getAllDomainScores(cog) {
  const items = [];
  if (!cog?.domains) return items;
  for (const [k, cfg] of Object.entries(COGNITIVE_DOMAINS)) {
    const v = cog.domains[k];
    if (v !== undefined) items.push({ key: k, label: cfg.label, pct: v, sten: percentileToSten(v), type: 'cognitive', color: cfg.color });
  }
  for (const [k, cfg] of Object.entries(NEURO_DOMAINS)) {
    const v = cog.domains[k];
    if (v !== undefined) items.push({ key: k, label: cfg.label, pct: v, sten: percentileToSten(v), type: 'neuro', color: cfg.color });
  }
  return items;
}

// ── Helper: work role recommendations ──
function getWorkRoleRecommendations(cog, pers) {
  const d = cog?.domains || {};
  const b5 = pers?.bigFive || {};
  const roles = [];

  const s = (key) => d[key] || 0;
  const p = (key) => b5[key] || 50;

  roles.push({
    role: 'Project Management & Leadership',
    icon: '🎯',
    fit: Math.round((s('executiveFunction') * 0.35 + s('strategicPlanning') * 0.35 + p('conscientiousness') * 0.3)),
    desc: 'Strategic planning, resource allocation, team coordination, and goal-driven execution.',
    drivers: ['Executive Function', 'Strategic Planning', 'Conscientiousness'],
  });
  roles.push({
    role: 'Data Analysis & Research',
    icon: '📊',
    fit: Math.round((s('workingMemory') * 0.3 + s('attention') * 0.3 + s('visualReasoning') * 0.2 + p('openness') * 0.2)),
    desc: 'Pattern recognition, systematic analysis, hypothesis testing, and evidence-based insights.',
    drivers: ['Working Memory', 'Attention', 'Visual Reasoning'],
  });
  roles.push({
    role: 'Customer Relations & HR',
    icon: '🤝',
    fit: Math.round((s('emotionRecognition') * 0.35 + p('agreeableness') * 0.3 + p('extraversion') * 0.2 + p('emotionalStability') * 0.15)),
    desc: 'Interpersonal communication, conflict resolution, empathy-driven engagement.',
    drivers: ['Emotion Recognition', 'Agreeableness', 'Extraversion'],
  });
  roles.push({
    role: 'Innovation & R&D',
    icon: '💡',
    fit: Math.round((s('cognitiveFlexibility') * 0.3 + s('riskTaking') * 0.2 + p('openness') * 0.3 + s('visualReasoning') * 0.2)),
    desc: 'Creative problem-solving, experimentation, adaptive thinking, and novel solution design.',
    drivers: ['Cognitive Flexibility', 'Risk Taking', 'Openness'],
  });
  roles.push({
    role: 'Technical Operations',
    icon: '⚙️',
    fit: Math.round((s('spatialProcessing') * 0.3 + s('psychomotorSpeed') * 0.25 + s('perceptualSpeed') * 0.25 + p('conscientiousness') * 0.2)),
    desc: 'Precision execution, technical troubleshooting, hands-on operational tasks.',
    drivers: ['Spatial Processing', 'Psychomotor Speed', 'Perceptual Speed'],
  });
  roles.push({
    role: 'Quality Assurance',
    icon: '🔍',
    fit: Math.round((s('attention') * 0.35 + s('perceptualSpeed') * 0.25 + p('conscientiousness') * 0.25 + s('workingMemory') * 0.15)),
    desc: 'Detail-oriented inspection, systematic verification, error detection and prevention.',
    drivers: ['Attention', 'Perceptual Speed', 'Conscientiousness'],
  });

  return roles.sort((a, b) => b.fit - a.fit);
}

// ── Helper: communication/social profile ──
function getSocialProfile(cog, pers) {
  const d = cog?.domains || {};
  const b5 = pers?.bigFive || {};

  const ext = b5.extraversion || 50;
  const agr = b5.agreeableness || 50;
  const con = b5.conscientiousness || 50;
  const emo = b5.emotionalStability || 50;
  const ope = b5.openness || 50;
  const emRec = d.emotionRecognition || 50;
  const exFn = d.executiveFunction || 50;
  const stPl = d.strategicPlanning || 50;

  const commStyle = ext >= 65
    ? { label: 'Expressive Communicator', desc: 'Naturally outgoing and articulate. Prefers verbal discussions, brainstorming sessions, and open dialogue. May need to practice active listening in group settings.' }
    : ext >= 40
    ? { label: 'Balanced Communicator', desc: 'Adapts communication style to the situation. Comfortable in both group discussions and one-on-one settings. Good balance between speaking and listening.' }
    : { label: 'Reflective Communicator', desc: 'Prefers thoughtful, written communication. Excels in one-on-one conversations and detailed analysis. May benefit from opportunities to contribute ideas in writing first.' };

  const teamRole = con >= 65 && exFn >= 60
    ? { label: 'Coordinator / Organizer', desc: 'Natural organizer who ensures team stays on track. Sets priorities, delegates effectively, and monitors progress systematically.' }
    : ope >= 65
    ? { label: 'Innovator / Ideator', desc: 'Brings creative perspectives and novel approaches. Excels at brainstorming and challenging conventional thinking.' }
    : agr >= 65 && emRec >= 60
    ? { label: 'Harmonizer / Supporter', desc: 'Maintains team cohesion and morale. Skilled at reading group dynamics and resolving interpersonal tensions.' }
    : { label: 'Specialist / Contributor', desc: 'Focuses on individual contributions and expertise. Provides reliable, high-quality work within their area of competence.' };

  const conflictStyle = agr >= 65 && emo >= 60
    ? { label: 'Collaborative', desc: 'Seeks win-win solutions. Approaches conflict with empathy and a desire to understand all perspectives before proposing resolution.' }
    : emo >= 65 && agr < 50
    ? { label: 'Assertive', desc: 'Addresses conflict directly and firmly. Values clarity and resolution over avoidance. Effective in situations requiring decisive action.' }
    : agr >= 50 && emo >= 40
    ? { label: 'Compromising', desc: 'Willing to find middle ground. Balances own needs with others\' concerns. Practical approach to resolution.' }
    : { label: 'Avoidant / Accommodating', desc: 'Tends to minimize conflict. May benefit from assertiveness training to ensure own needs are expressed.' };

  const leaderStyle = ext >= 65 && stPl >= 60
    ? { label: 'Visionary Leader', desc: 'Inspires through big-picture thinking and enthusiasm. Excels at rallying teams around shared goals and driving change.' }
    : con >= 65 && exFn >= 60
    ? { label: 'Structured Leader', desc: 'Leads through organization, clear expectations, and systematic processes. Reliable and consistent in management approach.' }
    : emRec >= 65 && agr >= 60
    ? { label: 'Servant Leader', desc: 'Leads through empathy and support. Focuses on developing team members and creating psychologically safe environments.' }
    : { label: 'Emerging Leader', desc: 'Leadership potential developing. Benefits from mentorship and structured leadership development opportunities.' };

  return { commStyle, teamRole, conflictStyle, leaderStyle };
}

// ── Individual Combined Report ──

function generateIndividualCombined(cog, neuro, pers, allCN, allPers, cutoff, bandCfg, batchNorms) {
  const name = cog?.name || pers?.name || 'Participant';
  const id = cog?.id || pers?.id || '';
  const pages = [];
  let pageNum = 0;
  const totalPages = 12;

  const cogOverall = cog?.domains?.overall;
  const neuroOverall = cog?.domains?.neuroOverall;
  const cogSten = cogOverall ? percentileToSten(cogOverall) : null;
  const neuroSten = neuroOverall ? percentileToSten(neuroOverall) : null;

  const scores = [cogSten, neuroSten].filter(s => s !== null);
  const combinedSten = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
  const combinedLabel = combinedSten ? classify(combinedSten * 10, bandCfg) : '';

  const archetype = pers?.archetype ? ARCHETYPES[pers.archetype] : null;
  const allDomains = getAllDomainScores(cog);
  const allSorted = [...allDomains].sort((a, b) => b.pct - a.pct);
  const strengths = allSorted.slice(0, 3);
  const weaknesses = [...allDomains].sort((a, b) => a.pct - b.pct).slice(0, 3);

  const evaluation = cutoff?.applied ? evaluateParticipant(cog, cutoff) : null;
  const qualifiedStatus = evaluation ? (evaluation.qualified ? 'Qualified' : 'Not Qualified') : 'Qualified';
  const qualifiedColor = qualifiedStatus === 'Qualified' ? '#198038' : '#da1e28';

  // ─── Page 1: Cover ───
  pages.push(coverPage({
    title: 'Combined Assessment Report',
    subtitle: 'Comprehensive Game-Based Assessment Summary',
    participantName: name,
    participantId: id,
    overallSten: combinedSten,
    overallLabel: combinedLabel,
    color: '#1e40af',
    qualified: evaluation?.qualified,
  }));

  // ─── Page 2: How to Read This Report ───
  pages.push(READING_GUIDE_HTML);

  // ─── Page 3: Demographics + Executive Overview ───
  pageNum = 2;

  pages.push(`
    <div class="page">
      ${pageHeader('Executive Overview', pageNum, 'Combined Assessment Report', '#1e40af')}

      <div class="cd" style="margin-bottom:16px;">
        <div style="display:flex; gap:16px; align-items:center;">
          <div style="width:56px; height:56px; border-radius:12px; background:linear-gradient(135deg,#1e40af,#3b82f6); display:flex; align-items:center; justify-content:center; color:white; font-size:22px; font-weight:800;">
            ${name.charAt(0)}
          </div>
          <div style="flex:1;">
            <div style="font-size:16px; font-weight:700; color:#1e293b;">${name}</div>
            <div style="font-size:11px; color:#64748b;">${id ? `ID: ${id}` : ''}</div>
          </div>
          ${archetype ? `<div style="text-align:right;">
            <div style="font-size:24px;">${archetype.emoji}</div>
            <div style="font-size:10px; font-weight:700; color:${archetype.color};">${archetype.name}</div>
          </div>` : ''}
        </div>
      </div>

      <div class="hdr" style="background:linear-gradient(135deg,#1e40af,#3b82f6); font-size:14px;">
        Assessment Score Summary
      </div>

      <div class="g3" style="margin-bottom:16px;">
        ${cogSten !== null ? `
        <div class="cd" style="text-align:center; border-left:4px solid #6366f1;">
          <div style="font-size:10px; color:#64748b; font-weight:600; text-transform:uppercase; letter-spacing:0.5px;">Cognitive</div>
          <div style="font-size:32px; font-weight:800; color:#6366f1; margin:4px 0;">${cogSten}</div>
          <div style="font-size:10px; color:#64748b;">STEN</div>
          <div style="margin-top:4px;">${badgeHtml(classify(cogOverall, bandCfg), BAND_COLORS[classify(cogOverall, bandCfg)] || '#64748b')}</div>
        </div>` : '<div class="cd" style="text-align:center; opacity:0.5;"><div style="font-size:10px; color:#94a3b8;">Cognitive</div><div style="font-size:14px; color:#94a3b8; margin:8px 0;">No Data</div></div>'}

        ${neuroSten !== null ? `
        <div class="cd" style="text-align:center; border-left:4px solid #059669;">
          <div style="font-size:10px; color:#64748b; font-weight:600; text-transform:uppercase; letter-spacing:0.5px;">Neuroscience</div>
          <div style="font-size:32px; font-weight:800; color:#059669; margin:4px 0;">${neuroSten}</div>
          <div style="font-size:10px; color:#64748b;">STEN</div>
          <div style="margin-top:4px;">${badgeHtml(classify(neuroOverall, bandCfg), BAND_COLORS[classify(neuroOverall, bandCfg)] || '#64748b')}</div>
        </div>` : '<div class="cd" style="text-align:center; opacity:0.5;"><div style="font-size:10px; color:#94a3b8;">Neuroscience</div><div style="font-size:14px; color:#94a3b8; margin:8px 0;">No Data</div></div>'}

        ${pers ? `
        <div class="cd" style="text-align:center; border-left:4px solid #7c3aed;">
          <div style="font-size:10px; color:#64748b; font-weight:600; text-transform:uppercase; letter-spacing:0.5px;">Personality</div>
          <div style="font-size:20px; font-weight:800; color:#7c3aed; margin:4px 0;">${archetype ? archetype.emoji : '🎭'}</div>
          <div style="font-size:10px; color:#64748b;">${archetype ? archetype.name : 'N/A'}</div>
          <div style="margin-top:4px;"><span class="bd" style="background:#7c3aed;">${pers.archetype ? pers.archetype.charAt(0).toUpperCase() + pers.archetype.slice(1) : 'N/A'}</span></div>
        </div>` : '<div class="cd" style="text-align:center; opacity:0.5;"><div style="font-size:10px; color:#94a3b8;">Personality</div><div style="font-size:14px; color:#94a3b8; margin:8px 0;">No Data</div></div>'}
      </div>

      <div class="cd" style="background:#eff6ff; border:1px solid #bfdbfe;">
        <div style="font-size:12px; font-weight:700; color:#1e40af; margin-bottom:6px;">What is a Combined Assessment?</div>
        <p style="font-size:11px; color:#334155; margin:0; line-height:1.6;">
          This report integrates results from three complementary assessments: <strong>Cognitive</strong> (intellectual capabilities),
          <strong>Neuroscience</strong> (behavioral and neurological patterns), and <strong>Personality</strong> (character traits and interpersonal style).
          Together, these provide a holistic view of the individual's strengths, development areas, and job fitness.
        </p>
      </div>

      ${pageFooter(pageNum, totalPages, name)}
    </div>
  `);

  // ─── Page: Disclaimer ───
  pages.push(DISCLAIMER_HTML);

  // ─── Page 4: Cognitive Domain Summary ───
  pageNum = 4;
  if (cog && cog.domains) {
    const cogDomainLabels = [];
    const cogDomainStens = [];
    const cogBatchAvgs = [];

    let cogDomainRows = '';
    for (const [key, cfg] of Object.entries(COGNITIVE_DOMAINS)) {
      const pctVal = cog.domains[key];
      if (pctVal === undefined) continue;
      const sten = percentileToSten(pctVal);
      const label = classify(pctVal, bandCfg);
      cogDomainLabels.push(cfg.label);
      cogDomainStens.push(sten);
      cogBatchAvgs.push(batchNorms?.[key]?.mean || 5);

      cogDomainRows += `
        <div style="display:flex; align-items:center; gap:8px; padding:6px 0; border-bottom:1px solid #f1f5f9;">
          <div style="width:6px; height:6px; border-radius:50%; background:${cfg.color};"></div>
          <div style="flex:1; font-size:11px; font-weight:600;">${cfg.label}</div>
          <div style="font-size:11px; font-weight:700; color:${cfg.color};">STEN ${sten}</div>
          <div>${badgeHtml(label, BAND_COLORS[label] || '#64748b')}</div>
        </div>
      `;
    }

    pages.push(`
      <div class="page">
        ${pageHeader('Cognitive Assessment Summary', pageNum, 'Combined Assessment Report', '#6366f1')}

        <div class="g2">
          <div>
            <div style="font-size:12px; font-weight:700; color:#1e293b; margin-bottom:8px;">Domain Performance</div>
            <div class="cd" style="padding:12px;">
              ${cogDomainRows}
            </div>
          </div>
          <div>
            <div style="font-size:12px; font-weight:700; color:#1e293b; margin-bottom:8px;">Cognitive Radar Profile</div>
            <div class="cd" style="text-align:center; padding:12px;">
              <canvas width="280" height="240" data-chart='${radarChartConfig(cogDomainLabels, cogDomainStens, cogBatchAvgs, name)}'></canvas>
            </div>
          </div>
        </div>

        <div class="g2" style="margin-top:12px;">
          <div class="sum-box green">
            <div style="font-size:11px; font-weight:700; color:#166534; margin-bottom:6px;">Key Strengths</div>
            <ul style="margin:0; padding-left:16px; font-size:11px; color:#334155;">
              ${Object.entries(COGNITIVE_DOMAINS)
                .filter(([k]) => cog.domains[k] !== undefined)
                .sort((a, b) => (cog.domains[b[0]] || 0) - (cog.domains[a[0]] || 0))
                .slice(0, 3)
                .map(([k, c]) => `<li><strong>${c.label}</strong> — STEN ${percentileToSten(cog.domains[k])} (${classify(cog.domains[k], bandCfg)})</li>`)
                .join('')}
            </ul>
          </div>
          <div class="sum-box orange">
            <div style="font-size:11px; font-weight:700; color:#92400e; margin-bottom:6px;">Development Areas</div>
            <ul style="margin:0; padding-left:16px; font-size:11px; color:#334155;">
              ${Object.entries(COGNITIVE_DOMAINS)
                .filter(([k]) => cog.domains[k] !== undefined)
                .sort((a, b) => (cog.domains[a[0]] || 0) - (cog.domains[b[0]] || 0))
                .slice(0, 3)
                .map(([k, c]) => `<li><strong>${c.label}</strong> — STEN ${percentileToSten(cog.domains[k])} (${classify(cog.domains[k], bandCfg)})</li>`)
                .join('')}
            </ul>
          </div>
        </div>

        ${pageFooter(pageNum, totalPages, name)}
      </div>
    `);
  }

  // ─── Page 5: Neuro Domain Summary ───
  pageNum++;
  if (cog && cog.domains) {
    const neuroDomainLabels = [];
    const neuroDomainStens = [];
    const neuroBatchAvgs = [];

    let neuroDomainRows = '';
    for (const [key, cfg] of Object.entries(NEURO_DOMAINS)) {
      const pctVal = cog.domains[key];
      if (pctVal === undefined) continue;
      const sten = percentileToSten(pctVal);
      const label = classify(pctVal, bandCfg);
      neuroDomainLabels.push(cfg.label);
      neuroDomainStens.push(sten);
      neuroBatchAvgs.push(batchNorms?.[key]?.mean || 5);

      neuroDomainRows += `
        <div style="display:flex; align-items:center; gap:8px; padding:6px 0; border-bottom:1px solid #f1f5f9;">
          <div style="width:6px; height:6px; border-radius:50%; background:${cfg.color};"></div>
          <div style="flex:1; font-size:11px; font-weight:600;">${cfg.label}</div>
          <div style="font-size:11px; font-weight:700; color:${cfg.color};">STEN ${sten}</div>
          <div>${badgeHtml(label, BAND_COLORS[label] || '#64748b')}</div>
        </div>
      `;
    }

    if (neuroDomainLabels.length > 0) {
      pages.push(`
        <div class="page">
          ${pageHeader('Neuroscience Assessment Summary', pageNum, 'Combined Assessment Report', '#059669')}

          <div class="g2">
            <div>
              <div style="font-size:12px; font-weight:700; color:#1e293b; margin-bottom:8px;">Domain Performance</div>
              <div class="cd" style="padding:12px;">
                ${neuroDomainRows}
              </div>
            </div>
            <div>
              <div style="font-size:12px; font-weight:700; color:#1e293b; margin-bottom:8px;">Neuroscience Radar Profile</div>
              <div class="cd" style="text-align:center; padding:12px;">
                <canvas width="280" height="240" data-chart='${radarChartConfig(neuroDomainLabels, neuroDomainStens, neuroBatchAvgs, name)}'></canvas>
              </div>
            </div>
          </div>

          <div class="g2" style="margin-top:12px;">
            <div class="sum-box green">
              <div style="font-size:11px; font-weight:700; color:#166534; margin-bottom:6px;">Key Strengths</div>
              <ul style="margin:0; padding-left:16px; font-size:11px; color:#334155;">
                ${Object.entries(NEURO_DOMAINS)
                  .filter(([k]) => cog.domains[k] !== undefined)
                  .sort((a, b) => (cog.domains[b[0]] || 0) - (cog.domains[a[0]] || 0))
                  .slice(0, 3)
                  .map(([k, c]) => `<li><strong>${c.label}</strong> — STEN ${percentileToSten(cog.domains[k])} (${classify(cog.domains[k], bandCfg)})</li>`)
                  .join('')}
              </ul>
            </div>
            <div class="sum-box orange">
              <div style="font-size:11px; font-weight:700; color:#92400e; margin-bottom:6px;">Development Areas</div>
              <ul style="margin:0; padding-left:16px; font-size:11px; color:#334155;">
                ${Object.entries(NEURO_DOMAINS)
                  .filter(([k]) => cog.domains[k] !== undefined)
                  .sort((a, b) => (cog.domains[a[0]] || 0) - (cog.domains[b[0]] || 0))
                  .slice(0, 3)
                  .map(([k, c]) => `<li><strong>${c.label}</strong> — STEN ${percentileToSten(cog.domains[k])} (${classify(cog.domains[k], bandCfg)})</li>`)
                  .join('')}
              </ul>
            </div>
          </div>

          ${pageFooter(pageNum, totalPages, name)}
        </div>
      `);
    }
  }

  // ─── Page 6: Personality Summary ───
  pageNum++;
  if (pers) {
    const b5Order = ['openness', 'conscientiousness', 'extraversion', 'agreeableness', 'emotionalStability'];
    const b5Labels = ['Openness', 'Conscientiousness', 'Extraversion', 'Agreeableness', 'Emotional Stability'];
    const b5Colors = ['#9b59b6', '#4169e1', '#ff4757', '#2ecc71', '#f39c12'];

    const persLevelMap = (score) => {
      if (score >= 80) return { label: 'Very High', color: '#0f62fe' };
      if (score >= 65) return { label: 'High', color: '#198038' };
      if (score >= 40) return { label: 'Moderate', color: '#b28600' };
      if (score >= 25) return { label: 'Low', color: '#8a3800' };
      return { label: 'Very Low', color: '#da1e28' };
    };

    let persRows = '';
    const persScores = [];
    b5Order.forEach((key, i) => {
      const score = pers.bigFive?.[key];
      if (score === undefined) return;
      const lvl = persLevelMap(score);
      persScores.push(score);

      persRows += `
        <div style="display:flex; align-items:center; gap:8px; padding:8px 0; border-bottom:1px solid #f1f5f9;">
          <div style="width:6px; height:6px; border-radius:50%; background:${b5Colors[i]};"></div>
          <div style="flex:1; font-size:11px; font-weight:600;">${b5Labels[i]}</div>
          <div style="width:120px; height:8px; background:#f1f5f9; border-radius:4px; overflow:hidden;">
            <div style="width:${score}%; height:100%; background:${b5Colors[i]}; border-radius:4px;"></div>
          </div>
          <div style="font-size:11px; font-weight:700; color:${b5Colors[i]}; width:30px; text-align:right;">${score}</div>
          <div>${badgeHtml(lvl.label, lvl.color)}</div>
        </div>
      `;
    });

    pages.push(`
      <div class="page">
        ${pageHeader('Personality Assessment Summary', pageNum, 'Combined Assessment Report', '#7c3aed')}

        ${archetype ? `
        <div class="cd" style="background:linear-gradient(135deg,#1e1b4b,#312e81); color:white; border:none; padding:20px; margin-bottom:16px; text-align:center;">
          <div style="font-size:36px; margin-bottom:4px;">${archetype.emoji}</div>
          <div style="font-size:18px; font-weight:800;">${archetype.name}</div>
          <div style="font-size:11px; opacity:0.7; margin-top:4px;">${archetype.tagline}</div>
        </div>` : ''}

        <div style="font-size:12px; font-weight:700; color:#1e293b; margin-bottom:8px;">Big Five Profile</div>
        <div class="cd" style="padding:12px;">
          ${persRows}
        </div>

        <div class="cd" style="text-align:center; margin-top:12px; padding:12px;">
          <canvas width="300" height="240" data-chart='${radarChartConfig(b5Labels, persScores, [50, 50, 50, 50, 50], name, 100)}'></canvas>
        </div>

        ${pageFooter(pageNum, totalPages, name)}
      </div>
    `);
  }

  // ─── Page 7: Integrated Cross-Assessment Analysis ───
  pageNum++;
  {
    const cogDoms = Object.entries(COGNITIVE_DOMAINS).filter(([k]) => cog?.domains?.[k] !== undefined);
    const neuroDoms = Object.entries(NEURO_DOMAINS).filter(([k]) => cog?.domains?.[k] !== undefined);
    const allDoms = [...cogDoms.map(([k, c]) => ({ key: k, label: c.label, pct: cog.domains[k], sten: percentileToSten(cog.domains[k]), color: c.color, type: 'Cognitive' })),
                     ...neuroDoms.map(([k, c]) => ({ key: k, label: c.label, pct: cog.domains[k], sten: percentileToSten(cog.domains[k]), color: c.color, type: 'Neuro' }))];

    const stens = allDoms.map(d => d.sten);
    const avgSten = stens.length > 0 ? stens.reduce((a, b) => a + b, 0) / stens.length : 0;
    const sdSten = stens.length > 1 ? Math.sqrt(stens.reduce((s, v) => s + (v - avgSten) ** 2, 0) / stens.length) : 0;
    const consistency = sdSten <= 1.0 ? 'Highly Consistent' : sdSten <= 2.0 ? 'Moderately Consistent' : 'Variable';
    const consistencyColor = sdSten <= 1.0 ? '#198038' : sdSten <= 2.0 ? '#b28600' : '#da1e28';

    pages.push(`
      <div class="page">
        ${pageHeader('Integrated Assessment Analysis', pageNum, 'Combined Assessment Report', '#1e40af')}

        <!-- All domain bars -->
        <div style="font-size:12px; font-weight:700; color:#1e293b; margin-bottom:8px;">Cross-Domain Performance Map</div>
        <div class="cd" style="padding:12px;">
          ${allDoms.map(d => `
            <div style="display:flex; align-items:center; gap:6px; padding:4px 0; border-bottom:1px solid #f8fafc;">
              <div style="width:110px; font-size:10px; font-weight:600; color:#1e293b;">${d.label}</div>
              <div style="width:40px; font-size:9px; color:#64748b; text-align:center;">${d.type}</div>
              <div style="flex:1; height:14px; background:#f1f5f9; border-radius:3px; overflow:hidden;">
                <div style="width:${d.pct}%; height:100%; background:${d.color}; border-radius:3px;"></div>
              </div>
              <div style="width:28px; font-size:10px; font-weight:700; text-align:right; color:${d.color};">${d.sten}</div>
            </div>
          `).join('')}
        </div>

        <!-- Profile consistency -->
        <div class="g2" style="margin-top:12px;">
          <div class="cd" style="border-left:4px solid ${consistencyColor};">
            <div style="font-size:11px; font-weight:700; color:#1e293b; margin-bottom:4px;">Profile Consistency</div>
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
              ${badgeHtml(consistency, consistencyColor)}
              <span style="font-size:10px; color:#64748b;">SD: ${fmt(sdSten)}</span>
            </div>
            <p style="font-size:10px; color:#475569; margin:0; line-height:1.5;">
              ${sdSten <= 1.0
                ? 'Performance is very even across all domains, indicating a well-rounded profile with no significant peaks or valleys.'
                : sdSten <= 2.0
                ? 'Some variation across domains indicates distinct strengths and development areas. This specialization can be leveraged for role matching.'
                : 'Significant variation across domains reveals clear peaks and valleys. Strategic development should focus on critical gaps while leveraging standout strengths.'}
            </p>
          </div>
          <div class="cd">
            <div style="font-size:11px; font-weight:700; color:#1e293b; margin-bottom:6px;">Quick Stats</div>
            <div style="font-size:10px; color:#475569; line-height:1.8;">
              <div>Average STEN: <strong style="color:#1e293b;">${fmt(avgSten)}</strong></div>
              <div>Highest: <strong style="color:#198038;">${allSorted[0]?.label || '-'}</strong> (STEN ${allSorted[0]?.sten || '-'})</div>
              <div>Lowest: <strong style="color:#da1e28;">${weaknesses[0]?.label || '-'}</strong> (STEN ${weaknesses[0]?.sten || '-'})</div>
              <div>Total Domains: <strong>${allDoms.length}</strong></div>
              <div>Above Avg (≥7): <strong style="color:#198038;">${allDoms.filter(d => d.sten >= 7).length}</strong></div>
              <div>Needs Dev (≤4): <strong style="color:#da1e28;">${allDoms.filter(d => d.sten <= 4).length}</strong></div>
            </div>
          </div>
        </div>

        ${pageFooter(pageNum, totalPages, name)}
      </div>
    `);
  }

  // ─── Page 8: Work Role Recommendations ───
  pageNum++;
  {
    const roles = getWorkRoleRecommendations(cog, pers);
    const topRoles = roles.slice(0, 6);

    pages.push(`
      <div class="page">
        ${pageHeader('Work Role Recommendations', pageNum, 'Combined Assessment Report', '#1e40af')}

        <p style="font-size:11px; color:#475569; margin:0 0 12px; line-height:1.5;">
          Based on the integrated assessment of cognitive abilities, neuroscience profile, and personality traits,
          the following work roles have been identified as potential fits. Fit scores are calculated from relevant domain performance.
        </p>

        <div class="g2">
          ${topRoles.map(r => {
            const fitColor = r.fit >= 70 ? '#198038' : r.fit >= 50 ? '#b28600' : '#8a3800';
            const fitLabel = r.fit >= 70 ? 'Strong Fit' : r.fit >= 50 ? 'Moderate Fit' : 'Developing';
            return `
            <div class="cd" style="border-left:4px solid ${fitColor}; margin-bottom:0;">
              <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
                <span style="font-size:18px;">${r.icon}</span>
                <div style="flex:1;">
                  <div style="font-size:11px; font-weight:700; color:#1e293b;">${r.role}</div>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:16px; font-weight:800; color:${fitColor};">${r.fit}%</div>
                  <div style="font-size:8px; color:#64748b;">${fitLabel}</div>
                </div>
              </div>
              <p style="font-size:10px; color:#475569; margin:0 0 4px; line-height:1.4;">${r.desc}</p>
              <div style="font-size:9px; color:#94a3b8;">Key drivers: ${r.drivers.join(', ')}</div>
            </div>`;
          }).join('')}
        </div>

        <div class="cd" style="background:#eff6ff; border:1px solid #bfdbfe; margin-top:12px;">
          <p style="font-size:10px; color:#334155; margin:0; line-height:1.5;">
            <strong>Note:</strong> Role recommendations are based on cognitive and behavioral assessment data. Actual role suitability
            should also consider experience, technical skills, motivation, and organizational context. These recommendations serve as
            a starting point for career discussions and development planning.
          </p>
        </div>

        ${pageFooter(pageNum, totalPages, name)}
      </div>
    `);
  }

  // ─── Page 9: Social & Team Compatibility ───
  pageNum++;
  {
    const social = getSocialProfile(cog, pers);
    const profiles = [
      { icon: '💬', title: 'Communication Style', ...social.commStyle },
      { icon: '👥', title: 'Team Role', ...social.teamRole },
      { icon: '⚖️', title: 'Conflict Resolution', ...social.conflictStyle },
      { icon: '👑', title: 'Leadership Style', ...social.leaderStyle },
    ];

    const b5 = pers?.bigFive || {};
    const traitBars = [
      { label: 'Extraversion', score: b5.extraversion || 50, color: '#ff4757' },
      { label: 'Agreeableness', score: b5.agreeableness || 50, color: '#2ecc71' },
      { label: 'Emotional Stability', score: b5.emotionalStability || 50, color: '#f39c12' },
      { label: 'Emotion Recognition', score: cog?.domains?.emotionRecognition || 50, color: '#e91e63' },
    ];

    pages.push(`
      <div class="page">
        ${pageHeader('Social & Team Compatibility', pageNum, 'Combined Assessment Report', '#7c3aed')}

        <div class="g2" style="margin-bottom:12px;">
          ${profiles.map(p => `
          <div class="cd" style="margin-bottom:0;">
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
              <span style="font-size:18px;">${p.icon}</span>
              <div>
                <div style="font-size:10px; color:#64748b; font-weight:600;">${p.title}</div>
                <div style="font-size:12px; font-weight:700; color:#1e293b;">${p.label}</div>
              </div>
            </div>
            <p style="font-size:10px; color:#475569; margin:0; line-height:1.5;">${p.desc}</p>
          </div>`).join('')}
        </div>

        <!-- Key social indicators -->
        <div class="cd" style="padding:12px;">
          <div style="font-size:11px; font-weight:700; color:#1e293b; margin-bottom:8px;">Key Social Indicators</div>
          ${traitBars.map(t => `
            <div style="display:flex; align-items:center; gap:8px; padding:4px 0;">
              <div style="width:120px; font-size:10px; font-weight:600; color:#1e293b;">${t.label}</div>
              <div style="flex:1; height:10px; background:#f1f5f9; border-radius:5px; overflow:hidden;">
                <div style="width:${t.score}%; height:100%; background:${t.color}; border-radius:5px;"></div>
              </div>
              <div style="width:30px; font-size:10px; font-weight:700; color:${t.color}; text-align:right;">${Math.round(t.score)}</div>
            </div>
          `).join('')}
        </div>

        <!-- Best team composition -->
        <div class="sum-box green" style="margin-top:12px;">
          <div style="font-size:11px; font-weight:700; color:#166534; margin-bottom:4px;">Ideal Team Composition</div>
          <p style="font-size:10px; color:#334155; margin:0; line-height:1.5;">
            ${(b5.extraversion || 50) >= 60
              ? `<strong>${name}</strong> thrives in collaborative, communicative teams. Pair with detail-oriented colleagues who complement the participant's big-picture thinking.`
              : `<strong>${name}</strong> works best in smaller, focused teams with clear roles. Pair with outgoing colleagues who can facilitate group communication.`}
            ${(b5.conscientiousness || 50) >= 60
              ? ' High conscientiousness makes them a natural anchor for team accountability and process management.'
              : ' Benefits from teammates who provide structure and follow-through on project timelines.'}
            ${(cog?.domains?.emotionRecognition || 50) >= 60
              ? ' Strong emotion recognition supports team harmony and conflict prevention.'
              : ' Benefits from explicit communication norms to prevent misunderstandings.'}
          </p>
        </div>

        ${pageFooter(pageNum, totalPages, name)}
      </div>
    `);
  }

  // ─── Page 10: Risk & Resilience Profile ───
  pageNum++;
  {
    const riskScore = cog?.domains?.riskTaking || 50;
    const decScore = cog?.domains?.decisionMaking || 50;
    const emoStab = pers?.bigFive?.emotionalStability || 50;
    const motScore = cog?.domains?.effortMotivation || 50;

    const overallResilience = Math.round((emoStab * 0.35 + decScore * 0.3 + motScore * 0.2 + (100 - Math.abs(riskScore - 50)) * 0.15));
    const resLabel = overallResilience >= 70 ? 'High Resilience' : overallResilience >= 50 ? 'Moderate Resilience' : 'Developing Resilience';
    const resColor = overallResilience >= 70 ? '#198038' : overallResilience >= 50 ? '#b28600' : '#da1e28';

    const riskProfile = riskScore >= 70
      ? { label: 'Risk-Seeking', desc: 'Comfortable with uncertainty and willing to take calculated risks. May need guardrails in high-stakes situations.', color: '#0f62fe' }
      : riskScore >= 40
      ? { label: 'Balanced Risk Taker', desc: 'Weighs risks and rewards proportionally. Makes measured decisions in uncertain environments.', color: '#198038' }
      : { label: 'Risk-Averse', desc: 'Prefers certainty and established procedures. May miss opportunities but provides stability in volatile situations.', color: '#8a3800' };

    const stressResponse = emoStab >= 70
      ? { label: 'Resilient Under Pressure', desc: 'Maintains composure and cognitive function during stressful situations. Recovery from setbacks is rapid.', strategies: ['Leverage calm demeanor to support stressed teammates', 'Take on high-pressure assignments confidently', 'Maintain current stress management practices'] }
      : emoStab >= 45
      ? { label: 'Moderate Stress Tolerance', desc: 'Handles routine stress effectively but may be affected by prolonged or intense pressure. Has functional coping mechanisms.', strategies: ['Build stress resilience through progressive exposure', 'Develop mindfulness and breathing techniques', 'Create support systems for high-pressure periods'] }
      : { label: 'Stress-Sensitive', desc: 'May experience difficulty maintaining performance under pressure. Benefits from structured support and predictable environments.', strategies: ['Prioritize predictable work environments', 'Develop stress management toolkit (meditation, exercise)', 'Seek support proactively during challenging periods', 'Break complex tasks into manageable steps'] };

    pages.push(`
      <div class="page">
        ${pageHeader('Risk & Resilience Profile', pageNum, 'Combined Assessment Report', '#dc2626')}

        <!-- Overall resilience -->
        <div class="cd" style="text-align:center; border-top:4px solid ${resColor}; margin-bottom:12px;">
          <div style="font-size:10px; color:#64748b; font-weight:600; text-transform:uppercase; margin-bottom:2px;">Overall Resilience Score</div>
          <div style="font-size:36px; font-weight:800; color:${resColor};">${overallResilience}</div>
          <div>${badgeHtml(resLabel, resColor)}</div>
        </div>

        <div class="g2" style="margin-bottom:12px;">
          <!-- Risk profile -->
          <div class="cd" style="border-left:4px solid ${riskProfile.color};">
            <div style="font-size:10px; color:#64748b; font-weight:600;">Risk Profile</div>
            <div style="font-size:12px; font-weight:700; color:#1e293b; margin:4px 0;">${riskProfile.label}</div>
            <p style="font-size:10px; color:#475569; margin:0; line-height:1.5;">${riskProfile.desc}</p>
            <div style="margin-top:6px;">
              <div style="font-size:9px; color:#64748b; margin-bottom:2px;">Risk Taking: ${Math.round(riskScore)}</div>
              <div style="height:6px; background:#f1f5f9; border-radius:3px; overflow:hidden;">
                <div style="width:${riskScore}%; height:100%; background:${riskProfile.color}; border-radius:3px;"></div>
              </div>
            </div>
          </div>

          <!-- Stress response -->
          <div class="cd" style="border-left:4px solid ${emoStab >= 70 ? '#198038' : emoStab >= 45 ? '#b28600' : '#da1e28'};">
            <div style="font-size:10px; color:#64748b; font-weight:600;">Stress Response</div>
            <div style="font-size:12px; font-weight:700; color:#1e293b; margin:4px 0;">${stressResponse.label}</div>
            <p style="font-size:10px; color:#475569; margin:0; line-height:1.5;">${stressResponse.desc}</p>
            <div style="margin-top:6px;">
              <div style="font-size:9px; color:#64748b; margin-bottom:2px;">Emotional Stability: ${Math.round(emoStab)}</div>
              <div style="height:6px; background:#f1f5f9; border-radius:3px; overflow:hidden;">
                <div style="width:${emoStab}%; height:100%; background:${emoStab >= 70 ? '#198038' : emoStab >= 45 ? '#b28600' : '#da1e28'}; border-radius:3px;"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Contributing factors -->
        <div class="cd" style="padding:12px;">
          <div style="font-size:11px; font-weight:700; color:#1e293b; margin-bottom:6px;">Contributing Factors</div>
          ${[
            { label: 'Decision Making', score: decScore, color: '#6366f1' },
            { label: 'Effort Motivation', score: motScore, color: '#059669' },
            { label: 'Emotional Stability', score: emoStab, color: '#f39c12' },
            { label: 'Risk Calibration', score: 100 - Math.abs(riskScore - 50), color: '#e91e63' },
          ].map(f => `
            <div style="display:flex; align-items:center; gap:6px; padding:3px 0;">
              <div style="width:110px; font-size:10px; font-weight:600;">${f.label}</div>
              <div style="flex:1; height:8px; background:#f1f5f9; border-radius:4px; overflow:hidden;">
                <div style="width:${f.score}%; height:100%; background:${f.color}; border-radius:4px;"></div>
              </div>
              <div style="width:28px; font-size:10px; font-weight:700; color:${f.color}; text-align:right;">${Math.round(f.score)}</div>
            </div>
          `).join('')}
        </div>

        <!-- Coping strategies -->
        <div class="sum-box ${emoStab >= 60 ? 'green' : 'orange'}" style="margin-top:8px;">
          <div style="font-size:11px; font-weight:700; color:${emoStab >= 60 ? '#166534' : '#92400e'}; margin-bottom:4px;">Recommended Coping Strategies</div>
          <ul style="margin:0; padding-left:16px; font-size:10px; color:#334155; line-height:1.6;">
            ${stressResponse.strategies.map(s => `<li>${s}</li>`).join('')}
          </ul>
        </div>

        ${pageFooter(pageNum, totalPages, name)}
      </div>
    `);
  }

  // ─── Page 11: Personal Development Roadmap ───
  pageNum++;
  {
    const critical = weaknesses.filter(d => d.sten <= 3);
    const moderate = weaknesses.filter(d => d.sten > 3 && d.sten <= 5);
    const leverageStrengths = strengths.filter(d => d.sten >= 7);

    const devActions = {
      workingMemory: ['Dual n-back training (15 min/day)', 'Information chunking strategies', 'Spaced repetition for retention'],
      attention: ['Mindfulness meditation (10 min/day)', 'Pomodoro technique implementation', 'Environmental distraction audit'],
      visualReasoning: ['Pattern recognition puzzles', 'Data visualization practice', 'Logic game training'],
      spatialProcessing: ['Mental rotation exercises', '3D modeling or design tasks', 'Spatial navigation challenges'],
      executiveFunction: ['Project management frameworks', 'Priority matrix practice', 'Goal decomposition exercises'],
      cognitiveFlexibility: ['Task-switching exercises', 'Cross-functional collaboration', 'New skill learning rotation'],
      riskTaking: ['Controlled risk simulation', 'Decision-making frameworks', 'Progressive exposure to uncertainty'],
      strategicPlanning: ['Scenario planning exercises', 'Chess / strategy games', 'Long-term project planning'],
      effortMotivation: ['Progressive challenge setting', 'Intrinsic motivation development', 'Reward structuring'],
      decisionMaking: ['Decision journaling', 'Pros-cons analysis practice', 'Probabilistic thinking training'],
      psychomotorSpeed: ['Fine motor skill exercises', 'Reaction time training games', 'Coordination activities'],
      perceptualSpeed: ['Visual discrimination tasks', 'Speed reading exercises', 'Pattern matching drills'],
      emotionRecognition: ['Empathy training modules', 'Facial expression study', 'Active listening practice'],
    };

    pages.push(`
      <div class="page">
        ${pageHeader('Personal Development Roadmap', pageNum, 'Combined Assessment Report', '#059669')}

        <!-- Phase 1: Short-term -->
        <div class="cd" style="border-left:4px solid #da1e28; margin-bottom:10px;">
          <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
            <span style="font-size:16px;">🔴</span>
            <div>
              <div style="font-size:12px; font-weight:700; color:#1e293b;">Phase 1: Foundation (Month 1-3)</div>
              <div style="font-size:9px; color:#64748b;">Focus: Critical gap remediation</div>
            </div>
          </div>
          ${weaknesses.slice(0, 3).map(d => `
            <div style="padding:4px 0 4px 24px; border-bottom:1px solid #f8fafc;">
              <div style="font-size:10px; font-weight:600; color:#1e293b;">${d.label} <span style="color:#94a3b8;">(STEN ${d.sten})</span></div>
              <ul style="margin:2px 0 0; padding-left:14px; font-size:9px; color:#475569; line-height:1.5;">
                ${(devActions[d.key] || ['Structured skill training', 'Mentored practice sessions', 'Progress tracking']).map(a => `<li>${a}</li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </div>

        <!-- Phase 2: Medium-term -->
        <div class="cd" style="border-left:4px solid #b28600; margin-bottom:10px;">
          <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
            <span style="font-size:16px;">🟡</span>
            <div>
              <div style="font-size:12px; font-weight:700; color:#1e293b;">Phase 2: Growth (Month 3-6)</div>
              <div style="font-size:9px; color:#64748b;">Focus: Moderate gap development + skill integration</div>
            </div>
          </div>
          <div style="font-size:10px; color:#475569; padding:0 0 4px 24px; line-height:1.6;">
            <ul style="margin:0; padding-left:14px;">
              <li>Continue Phase 1 activities with increased complexity</li>
              <li>Cross-domain integration exercises linking cognitive and behavioral skills</li>
              <li>Progressive challenge assignments in identified moderate-gap areas</li>
              ${allDomains.filter(d => d.sten >= 4 && d.sten <= 6).slice(0, 2).map(d =>
                `<li>Targeted development: <strong>${d.label}</strong> (STEN ${d.sten})</li>`
              ).join('')}
              <li>Mid-point assessment to evaluate progress and adjust plan</li>
            </ul>
          </div>
        </div>

        <!-- Phase 3: Long-term -->
        <div class="cd" style="border-left:4px solid #198038; margin-bottom:10px;">
          <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
            <span style="font-size:16px;">🟢</span>
            <div>
              <div style="font-size:12px; font-weight:700; color:#1e293b;">Phase 3: Mastery (Month 6-12)</div>
              <div style="font-size:9px; color:#64748b;">Focus: Strength leverage + leadership development</div>
            </div>
          </div>
          <div style="font-size:10px; color:#475569; padding:0 0 4px 24px; line-height:1.6;">
            <ul style="margin:0; padding-left:14px;">
              ${leverageStrengths.map(d =>
                `<li>Leverage <strong>${d.label}</strong> (STEN ${d.sten}) for mentoring and team contribution</li>`
              ).join('') || '<li>Identify emerging strengths for advanced development</li>'}
              <li>Leadership opportunities aligned with personality profile</li>
              <li>Stretch assignments combining multiple skill domains</li>
              <li>Comprehensive reassessment to measure growth trajectory</li>
            </ul>
          </div>
        </div>

        <!-- Assessment timeline -->
        <div class="cd" style="background:#f0fdf4; border:1px solid #bbf7d0;">
          <div style="font-size:10px; font-weight:700; color:#166534; margin-bottom:4px;">Reassessment Schedule</div>
          <div style="display:flex; gap:12px; font-size:9px; color:#334155;">
            <div style="flex:1; text-align:center;"><strong>Month 3</strong><br/>Progress check</div>
            <div style="flex:1; text-align:center;"><strong>Month 6</strong><br/>Mid-term assessment</div>
            <div style="flex:1; text-align:center;"><strong>Month 12</strong><br/>Full reassessment</div>
          </div>
        </div>

        ${pageFooter(pageNum, totalPages, name)}
      </div>
    `);
  }

  // ─── Page 12: Fitness-to-Role & Final Recommendations ───
  pageNum++;
  const fitnessItems = [];

  if (cog && cog.domains) {
    const cogPct = cog.domains.overall || 50;
    const cogLvl = classify(cogPct, bandCfg);
    fitnessItems.push({
      area: 'Cognitive Capability',
      score: percentileToSten(cogPct),
      level: cogLvl,
      color: '#6366f1',
      summary: cogLvl === 'Superior' || cogLvl === 'High Average'
        ? 'Strong intellectual capability; able to handle complex analytical tasks and learn new skills efficiently.'
        : cogLvl === 'Average'
        ? 'Adequate cognitive capability for standard role requirements; may need additional support for highly complex tasks.'
        : 'Cognitive capability below expectations; structured training and mentoring recommended.'
    });
  }

  if (cog && cog.domains && cog.domains.neuroOverall !== undefined) {
    const neuroPct = cog.domains.neuroOverall;
    const neuroLvl = classify(neuroPct, bandCfg);
    fitnessItems.push({
      area: 'Neuroscience Profile',
      score: percentileToSten(neuroPct),
      level: neuroLvl,
      color: '#059669',
      summary: neuroLvl === 'Superior' || neuroLvl === 'High Average'
        ? 'Excellent behavioral and neurological profile; strong decision-making, risk management, and emotional regulation.'
        : neuroLvl === 'Average'
        ? 'Adequate neuroscience profile; performs within normal range for behavioral tasks.'
        : 'Neuroscience profile indicates areas requiring development in behavioral regulation and decision-making.'
    });
  }

  if (pers && pers.bigFive) {
    const topTrait = Object.entries(pers.bigFive).sort((a, b) => b[1] - a[1])[0];
    fitnessItems.push({
      area: 'Personality Fit',
      score: topTrait ? topTrait[1] : 50,
      level: archetype ? archetype.name : 'N/A',
      color: '#7c3aed',
      summary: archetype
        ? `Dominant trait: ${archetype.name} — ${archetype.tagline}. Consider role alignment with this behavioral profile.`
        : 'Personality data available; review Big Five scores for detailed trait analysis.'
    });
  }

  pages.push(`
    <div class="page">
      ${pageHeader('Fitness-to-Role & Final Recommendations', pageNum, 'Combined Assessment Report', '#1e40af')}

      <div class="cd" style="text-align:center; margin-bottom:16px; padding:20px; border:2px solid ${qualifiedColor};">
        <div style="font-size:14px; font-weight:800; color:${qualifiedColor};">${qualifiedStatus}</div>
        <div style="font-size:10px; color:#64748b; margin-top:4px;">Based on configured cutoff criteria</div>
      </div>

      <div style="font-size:12px; font-weight:700; color:#1e293b; margin-bottom:8px;">Assessment Area Fitness</div>
      ${fitnessItems.map(item => `
        <div class="cd" style="border-left:4px solid ${item.color}; margin-bottom:8px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <span style="font-size:12px; font-weight:700; color:#1e293b;">${item.area}</span>
            <span>${badgeHtml(item.level, BAND_COLORS[item.level] || item.color)}</span>
          </div>
          <p style="font-size:11px; color:#475569; margin:0; line-height:1.5;">${item.summary}</p>
        </div>
      `).join('')}

      <div class="sum-box ${qualifiedStatus === 'Qualified' ? 'green' : 'red'}" style="margin-top:16px;">
        <div style="font-size:12px; font-weight:700; color:${qualifiedColor}; margin-bottom:6px;">Overall Recommendation</div>
        <p style="font-size:11px; color:#334155; margin:0; line-height:1.6;">
          ${qualifiedStatus === 'Qualified'
            ? `Based on the comprehensive assessment of cognitive abilities, neuroscience profile, and personality traits, <strong>${name}</strong> demonstrates a profile that meets the established criteria. Strengths identified across multiple assessment areas suggest readiness for role responsibilities. Development areas have been identified for continuous growth.`
            : `Based on the comprehensive assessment, <strong>${name}</strong> does not meet the minimum criteria established for this role. Specific development areas have been identified across the assessment domains. A structured development program is recommended before reassessment.`
          }
        </p>
      </div>

      <div style="font-size:12px; font-weight:700; color:#1e293b; margin:16px 0 8px;">Development Priorities</div>
      <div class="g3">
        <div class="cd" style="text-align:center; padding:12px;">
          <div style="font-size:20px; margin-bottom:4px;">📚</div>
          <div style="font-size:10px; font-weight:700; color:#1e293b;">Short-term (0-3 months)</div>
          <p style="font-size:10px; color:#64748b; margin:4px 0 0;">Focus on identified critical gaps. Structured training and coaching for lowest-scoring domains.</p>
        </div>
        <div class="cd" style="text-align:center; padding:12px;">
          <div style="font-size:20px; margin-bottom:4px;">🎯</div>
          <div style="font-size:10px; font-weight:700; color:#1e293b;">Medium-term (3-6 months)</div>
          <p style="font-size:10px; color:#64748b; margin:4px 0 0;">Build on strengths while addressing moderate gaps. Progressive challenge assignments.</p>
        </div>
        <div class="cd" style="text-align:center; padding:12px;">
          <div style="font-size:20px; margin-bottom:4px;">🚀</div>
          <div style="font-size:10px; font-weight:700; color:#1e293b;">Long-term (6-12 months)</div>
          <p style="font-size:10px; color:#64748b; margin:4px 0 0;">Leadership development leveraging natural strengths. Reassessment to track progress.</p>
        </div>
      </div>

      ${pageFooter(pageNum, totalPages, name)}
    </div>
  `);

  if (cutoff?.applied && evaluation) {
    pages.push(cutoffResultPage(evaluation, cutoff, name, '#1e40af'));
  }

  return pages.join('');
}

// ── Batch Combined Report ──

function generateBatchCombined(allCN, allPers, bandCfg, batchNorms) {
  const pages = [];
  const cnList = Object.values(allCN || {});
  const persList = Object.values(allPers || {});
  const totalParticipants = Math.max(cnList.length, persList.length);
  const totalPages = 7;

  const mean = arr => arr.length ? (arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
  const sd = arr => {
    if (arr.length < 2) return 0;
    const m = mean(arr);
    return Math.sqrt(arr.reduce((s, v) => s + (v - m) ** 2, 0) / (arr.length - 1));
  };

  // Page 1: Cover
  pages.push(coverPage({
    title: 'Combined Batch Report',
    subtitle: `Cohort Overview — ${totalParticipants} Participants`,
    color: '#1e40af',
  }));

  // Precompute
  const cogStens = cnList.filter(p => p.domains?.overall).map(p => percentileToSten(p.domains.overall));
  const neuroStens = cnList.filter(p => p.domains?.neuroOverall).map(p => percentileToSten(p.domains.neuroOverall));

  const cogBands = { 'Superior': 0, 'High Average': 0, 'Average': 0, 'Low Average': 0, 'Below Average': 0 };
  cnList.forEach(p => {
    if (p.domains?.overall) {
      const label = classify(p.domains.overall, bandCfg);
      if (cogBands[label] !== undefined) cogBands[label]++;
    }
  });

  const neuroBands = { 'Superior': 0, 'High Average': 0, 'Average': 0, 'Low Average': 0, 'Below Average': 0 };
  cnList.forEach(p => {
    if (p.domains?.neuroOverall) {
      const label = classify(p.domains.neuroOverall, bandCfg);
      if (neuroBands[label] !== undefined) neuroBands[label]++;
    }
  });

  const archDist = {};
  persList.forEach(p => {
    if (p.archetype) {
      const arch = ARCHETYPES[p.archetype];
      const nm = arch ? arch.name : p.archetype;
      archDist[nm] = (archDist[nm] || 0) + 1;
    }
  });

  const archSegments = Object.entries(archDist).map(([nm, count]) => {
    const archEntry = Object.values(ARCHETYPES).find(a => a.name === nm);
    return { label: `${nm} (${count})`, value: count, color: archEntry?.color || '#94a3b8' };
  });

  // Page 2: Cohort Overview
  pages.push(`
    <div class="page">
      ${pageHeader('Cohort Overview', 2, 'Combined Batch Report', '#1e40af')}

      <div class="g3" style="margin-bottom:16px;">
        <div class="cd" style="text-align:center; border-top:3px solid #6366f1;">
          <div style="font-size:10px; color:#64748b; font-weight:600;">Cognitive Avg STEN</div>
          <div style="font-size:28px; font-weight:800; color:#6366f1;">${fmt(mean(cogStens))}</div>
          <div style="font-size:10px; color:#94a3b8;">SD: ${fmt(sd(cogStens))}</div>
        </div>
        <div class="cd" style="text-align:center; border-top:3px solid #059669;">
          <div style="font-size:10px; color:#64748b; font-weight:600;">Neuro Avg STEN</div>
          <div style="font-size:28px; font-weight:800; color:#059669;">${fmt(mean(neuroStens))}</div>
          <div style="font-size:10px; color:#94a3b8;">SD: ${fmt(sd(neuroStens))}</div>
        </div>
        <div class="cd" style="text-align:center; border-top:3px solid #7c3aed;">
          <div style="font-size:10px; color:#64748b; font-weight:600;">Personality Profiles</div>
          <div style="font-size:28px; font-weight:800; color:#7c3aed;">${persList.length}</div>
          <div style="font-size:10px; color:#94a3b8;">${Object.keys(archDist).length} archetypes</div>
        </div>
      </div>

      <div class="g2" style="margin-bottom:16px;">
        <div>
          <div style="font-size:11px; font-weight:700; color:#1e293b; margin-bottom:6px;">Cognitive Band Distribution</div>
          ${Object.entries(cogBands).map(([band, count]) => {
            const pctW = cnList.length > 0 ? (count / cnList.length * 100) : 0;
            return `<div style="display:flex; align-items:center; gap:6px; margin-bottom:3px;">
              <div style="width:80px; font-size:9px; color:#64748b; text-align:right;">${band}</div>
              <div style="flex:1; height:14px; background:#f1f5f9; border-radius:3px; overflow:hidden;">
                <div style="width:${pctW}%; height:100%; background:${BAND_COLORS[band]}; border-radius:3px;"></div>
              </div>
              <div style="width:24px; font-size:9px; font-weight:700; color:#475569;">${count}</div>
            </div>`;
          }).join('')}
        </div>
        <div>
          <div style="font-size:11px; font-weight:700; color:#1e293b; margin-bottom:6px;">Neuro Band Distribution</div>
          ${Object.entries(neuroBands).map(([band, count]) => {
            const pctW = cnList.length > 0 ? (count / cnList.length * 100) : 0;
            return `<div style="display:flex; align-items:center; gap:6px; margin-bottom:3px;">
              <div style="width:80px; font-size:9px; color:#64748b; text-align:right;">${band}</div>
              <div style="flex:1; height:14px; background:#f1f5f9; border-radius:3px; overflow:hidden;">
                <div style="width:${pctW}%; height:100%; background:${BAND_COLORS[band]}; border-radius:3px;"></div>
              </div>
              <div style="width:24px; font-size:9px; font-weight:700; color:#475569;">${count}</div>
            </div>`;
          }).join('')}
        </div>
      </div>

      ${archSegments.length > 0 ? `
      <div style="font-size:11px; font-weight:700; color:#1e293b; margin-bottom:6px;">Personality Archetype Distribution</div>
      <div class="cd" style="display:flex; align-items:center; justify-content:center; gap:24px;">
        ${svgDonutChart(archSegments, 160, 50)}
      </div>` : ''}

      ${pageFooter(2, totalPages, '')}
    </div>
  `);

  // Page 3: Domain Performance Comparison
  pages.push(`
    <div class="page">
      ${pageHeader('Domain Performance Analysis', 3, 'Combined Batch Report', '#1e40af')}

      <div style="font-size:12px; font-weight:700; color:#1e293b; margin-bottom:8px;">Cognitive Domain Statistics</div>
      <table style="width:100%; border-collapse:collapse; font-size:10px; margin-bottom:14px;">
        <thead>
          <tr style="background:#f8fafc; border-bottom:2px solid #e2e8f0;">
            <th style="padding:6px; text-align:left; color:#64748b;">Domain</th>
            <th style="padding:6px; text-align:center; color:#64748b;">Mean</th>
            <th style="padding:6px; text-align:center; color:#64748b;">SD</th>
            <th style="padding:6px; text-align:center; color:#64748b;">Min</th>
            <th style="padding:6px; text-align:center; color:#64748b;">Max</th>
            <th style="padding:6px; text-align:center; color:#64748b;">% Below Avg</th>
          </tr>
        </thead>
        <tbody>
          ${Object.entries(COGNITIVE_DOMAINS).map(([k, d]) => {
            const vals = cnList.map(p => p.domains?.[k]).filter(v => v !== undefined);
            const stens = vals.map(v => percentileToSten(v));
            const m = mean(stens);
            const s = sd(stens);
            const belowCount = vals.filter(v => classify(v, bandCfg) === 'Below Average' || classify(v, bandCfg) === 'Low Average').length;
            const belowPct = vals.length > 0 ? (belowCount / vals.length * 100).toFixed(0) : 0;
            return `
              <tr style="border-bottom:1px solid #f1f5f9;">
                <td style="padding:5px 6px; font-weight:600; color:#1e293b;">${d.label}</td>
                <td style="padding:5px 6px; text-align:center; font-weight:700; color:#6366f1;">${fmt(m)}</td>
                <td style="padding:5px 6px; text-align:center; color:#64748b;">${fmt(s)}</td>
                <td style="padding:5px 6px; text-align:center;">${stens.length > 0 ? Math.min(...stens) : '-'}</td>
                <td style="padding:5px 6px; text-align:center;">${stens.length > 0 ? Math.max(...stens) : '-'}</td>
                <td style="padding:5px 6px; text-align:center; color:${belowPct > 30 ? '#da1e28' : '#64748b'}; font-weight:${belowPct > 30 ? '700' : '400'};">${belowPct}%</td>
              </tr>`;
          }).join('')}
        </tbody>
      </table>

      <div style="font-size:12px; font-weight:700; color:#1e293b; margin-bottom:8px;">Neuroscience Domain Statistics</div>
      <table style="width:100%; border-collapse:collapse; font-size:10px;">
        <thead>
          <tr style="background:#f8fafc; border-bottom:2px solid #e2e8f0;">
            <th style="padding:6px; text-align:left; color:#64748b;">Domain</th>
            <th style="padding:6px; text-align:center; color:#64748b;">Mean</th>
            <th style="padding:6px; text-align:center; color:#64748b;">SD</th>
            <th style="padding:6px; text-align:center; color:#64748b;">Min</th>
            <th style="padding:6px; text-align:center; color:#64748b;">Max</th>
            <th style="padding:6px; text-align:center; color:#64748b;">% Below Avg</th>
          </tr>
        </thead>
        <tbody>
          ${Object.entries(NEURO_DOMAINS).map(([k, d]) => {
            const vals = cnList.map(p => p.domains?.[k]).filter(v => v !== undefined);
            const stens = vals.map(v => percentileToSten(v));
            const m = mean(stens);
            const s = sd(stens);
            const belowCount = vals.filter(v => classify(v, bandCfg) === 'Below Average' || classify(v, bandCfg) === 'Low Average').length;
            const belowPct = vals.length > 0 ? (belowCount / vals.length * 100).toFixed(0) : 0;
            return `
              <tr style="border-bottom:1px solid #f1f5f9;">
                <td style="padding:5px 6px; font-weight:600; color:#1e293b;">${d.label}</td>
                <td style="padding:5px 6px; text-align:center; font-weight:700; color:#059669;">${fmt(m)}</td>
                <td style="padding:5px 6px; text-align:center; color:#64748b;">${fmt(s)}</td>
                <td style="padding:5px 6px; text-align:center;">${stens.length > 0 ? Math.min(...stens) : '-'}</td>
                <td style="padding:5px 6px; text-align:center;">${stens.length > 0 ? Math.max(...stens) : '-'}</td>
                <td style="padding:5px 6px; text-align:center; color:${belowPct > 30 ? '#da1e28' : '#64748b'}; font-weight:${belowPct > 30 ? '700' : '400'};">${belowPct}%</td>
              </tr>`;
          }).join('')}
        </tbody>
      </table>

      ${pageFooter(3, totalPages, '')}
    </div>
  `);

  // Page 4: Talent Map (quadrants)
  {
    const hiCogHiNeuro = [];
    const hiCogLoNeuro = [];
    const loCogHiNeuro = [];
    const loCogLoNeuro = [];

    const cogMedian = cogStens.length > 0 ? [...cogStens].sort((a, b) => a - b)[Math.floor(cogStens.length / 2)] : 5;
    const neuroMedian = neuroStens.length > 0 ? [...neuroStens].sort((a, b) => a - b)[Math.floor(neuroStens.length / 2)] : 5;

    cnList.forEach(p => {
      const cS = p.domains?.overall ? percentileToSten(p.domains.overall) : null;
      const nS = p.domains?.neuroOverall ? percentileToSten(p.domains.neuroOverall) : null;
      if (cS === null || nS === null) return;
      const nm = p.name?.length > 15 ? p.name.slice(0, 15) + '…' : (p.name || p.id);
      if (cS >= cogMedian && nS >= neuroMedian) hiCogHiNeuro.push(nm);
      else if (cS >= cogMedian && nS < neuroMedian) hiCogLoNeuro.push(nm);
      else if (cS < cogMedian && nS >= neuroMedian) loCogHiNeuro.push(nm);
      else loCogLoNeuro.push(nm);
    });

    pages.push(`
      <div class="page">
        ${pageHeader('Talent Map', 4, 'Combined Batch Report', '#1e40af')}

        <p style="font-size:11px; color:#475569; margin:0 0 12px; line-height:1.5;">
          Participants mapped into quadrants based on cognitive (median STEN ${cogMedian}) and neuroscience (median STEN ${neuroMedian}) performance.
        </p>

        <div class="g2" style="margin-bottom:12px;">
          <div class="cd" style="border-top:3px solid #198038; background:#f0fdf4;">
            <div style="font-size:11px; font-weight:700; color:#166534; margin-bottom:4px;">High Cognitive + High Neuro (${hiCogHiNeuro.length})</div>
            <div style="font-size:10px; color:#334155; line-height:1.6;">${hiCogHiNeuro.join(', ') || 'None'}</div>
            <div style="font-size:9px; color:#64748b; margin-top:4px;">Top performers — ready for advanced roles and leadership opportunities</div>
          </div>
          <div class="cd" style="border-top:3px solid #6366f1; background:#eef2ff;">
            <div style="font-size:11px; font-weight:700; color:#3730a3; margin-bottom:4px;">High Cognitive + Low Neuro (${hiCogLoNeuro.length})</div>
            <div style="font-size:10px; color:#334155; line-height:1.6;">${hiCogLoNeuro.join(', ') || 'None'}</div>
            <div style="font-size:9px; color:#64748b; margin-top:4px;">Strong analytical skills — behavioral development recommended</div>
          </div>
        </div>

        <div class="g2" style="margin-bottom:12px;">
          <div class="cd" style="border-top:3px solid #059669; background:#ecfdf5;">
            <div style="font-size:11px; font-weight:700; color:#047857; margin-bottom:4px;">Low Cognitive + High Neuro (${loCogHiNeuro.length})</div>
            <div style="font-size:10px; color:#334155; line-height:1.6;">${loCogHiNeuro.join(', ') || 'None'}</div>
            <div style="font-size:9px; color:#64748b; margin-top:4px;">Strong behavioral profile — cognitive skill-building recommended</div>
          </div>
          <div class="cd" style="border-top:3px solid #da1e28; background:#fef2f2;">
            <div style="font-size:11px; font-weight:700; color:#991b1b; margin-bottom:4px;">Low Cognitive + Low Neuro (${loCogLoNeuro.length})</div>
            <div style="font-size:10px; color:#334155; line-height:1.6;">${loCogLoNeuro.join(', ') || 'None'}</div>
            <div style="font-size:9px; color:#64748b; margin-top:4px;">Comprehensive development needed — structured support program recommended</div>
          </div>
        </div>

        <!-- Batch characteristics -->
        <div class="cd" style="background:#eff6ff; border:1px solid #bfdbfe;">
          <div style="font-size:11px; font-weight:700; color:#1e40af; margin-bottom:4px;">Batch Characteristics</div>
          <div style="font-size:10px; color:#334155; line-height:1.6;">
            <strong>${Math.round(hiCogHiNeuro.length / Math.max(cnList.length, 1) * 100)}%</strong> of the batch shows strong performance across both assessment areas.
            ${loCogLoNeuro.length > cnList.length * 0.3 ? `<strong style="color:#da1e28;">Warning:</strong> ${Math.round(loCogLoNeuro.length / cnList.length * 100)}% of participants need comprehensive development.` : ''}
            The batch shows a ${sd(cogStens) <= 1.5 ? 'homogeneous' : 'heterogeneous'} cognitive profile (SD ${fmt(sd(cogStens))}) and
            a ${sd(neuroStens) <= 1.5 ? 'homogeneous' : 'heterogeneous'} neuroscience profile (SD ${fmt(sd(neuroStens))}).
          </div>
        </div>

        ${pageFooter(4, totalPages, '')}
      </div>
    `);
  }

  // Page 5: Archetype × Performance Analysis
  if (persList.length > 0 && cnList.length > 0) {
    const cnMap = {};
    cnList.forEach(p => { cnMap[p.id] = p; });

    const archPerf = {};
    persList.forEach(ps => {
      if (!ps.archetype) return;
      const arch = ARCHETYPES[ps.archetype];
      const nm = arch ? arch.name : ps.archetype;
      if (!archPerf[nm]) archPerf[nm] = { cogStens: [], neuroStens: [], emoji: arch?.emoji || '🎭', color: arch?.color || '#94a3b8' };
      const cn = cnMap[ps.id];
      if (cn?.domains?.overall) archPerf[nm].cogStens.push(percentileToSten(cn.domains.overall));
      if (cn?.domains?.neuroOverall) archPerf[nm].neuroStens.push(percentileToSten(cn.domains.neuroOverall));
    });

    pages.push(`
      <div class="page">
        ${pageHeader('Archetype × Performance', 5, 'Combined Batch Report', '#7c3aed')}

        <p style="font-size:11px; color:#475569; margin:0 0 12px; line-height:1.5;">
          Analysis of how personality archetypes correlate with cognitive and neuroscience performance across the batch.
        </p>

        <table style="width:100%; border-collapse:collapse; font-size:10px; margin-bottom:16px;">
          <thead>
            <tr style="background:#f8fafc; border-bottom:2px solid #e2e8f0;">
              <th style="padding:6px; text-align:left; color:#64748b;">Archetype</th>
              <th style="padding:6px; text-align:center; color:#64748b;">N</th>
              <th style="padding:6px; text-align:center; color:#64748b;">Cog Avg</th>
              <th style="padding:6px; text-align:center; color:#64748b;">Neuro Avg</th>
              <th style="padding:6px; text-align:center; color:#64748b;">Combined</th>
            </tr>
          </thead>
          <tbody>
            ${Object.entries(archPerf).sort((a, b) => {
              const aAvg = (mean(a[1].cogStens) + mean(a[1].neuroStens)) / 2;
              const bAvg = (mean(b[1].cogStens) + mean(b[1].neuroStens)) / 2;
              return bAvg - aAvg;
            }).map(([nm, data]) => {
              const cogAvg = mean(data.cogStens);
              const neuroAvg = mean(data.neuroStens);
              const combined = (cogAvg + neuroAvg) / 2;
              const n = Math.max(data.cogStens.length, data.neuroStens.length);
              return `
              <tr style="border-bottom:1px solid #f1f5f9;">
                <td style="padding:5px 6px; font-weight:600; color:#1e293b;">${data.emoji} ${nm}</td>
                <td style="padding:5px 6px; text-align:center;">${n}</td>
                <td style="padding:5px 6px; text-align:center; font-weight:700; color:#6366f1;">${data.cogStens.length > 0 ? fmt(cogAvg) : '-'}</td>
                <td style="padding:5px 6px; text-align:center; font-weight:700; color:#059669;">${data.neuroStens.length > 0 ? fmt(neuroAvg) : '-'}</td>
                <td style="padding:5px 6px; text-align:center; font-weight:700; color:#1e40af;">${n > 0 ? fmt(combined) : '-'}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>

        <!-- Visual bars -->
        <div style="font-size:11px; font-weight:700; color:#1e293b; margin-bottom:8px;">Performance by Archetype</div>
        ${Object.entries(archPerf).map(([nm, data]) => {
          const cogAvg = mean(data.cogStens);
          const neuroAvg = mean(data.neuroStens);
          return `
          <div style="margin-bottom:8px;">
            <div style="font-size:10px; font-weight:600; color:#1e293b; margin-bottom:3px;">${data.emoji} ${nm}</div>
            <div style="display:flex; gap:4px; align-items:center; margin-bottom:2px;">
              <div style="width:50px; font-size:9px; color:#6366f1;">Cognitive</div>
              <div style="flex:1; height:10px; background:#f1f5f9; border-radius:3px; overflow:hidden;">
                <div style="width:${cogAvg * 10}%; height:100%; background:#6366f1; border-radius:3px;"></div>
              </div>
              <div style="width:24px; font-size:9px; font-weight:700; color:#6366f1; text-align:right;">${fmt(cogAvg)}</div>
            </div>
            <div style="display:flex; gap:4px; align-items:center;">
              <div style="width:50px; font-size:9px; color:#059669;">Neuro</div>
              <div style="flex:1; height:10px; background:#f1f5f9; border-radius:3px; overflow:hidden;">
                <div style="width:${neuroAvg * 10}%; height:100%; background:#059669; border-radius:3px;"></div>
              </div>
              <div style="width:24px; font-size:9px; font-weight:700; color:#059669; text-align:right;">${fmt(neuroAvg)}</div>
            </div>
          </div>`;
        }).join('')}

        ${pageFooter(5, totalPages, '')}
      </div>
    `);
  }

  // Page 6: Batch Strengths & Improvement Areas
  {
    const cogDomMeans = Object.entries(COGNITIVE_DOMAINS).map(([k, d]) => {
      const vals = cnList.map(p => p.domains?.[k]).filter(v => v !== undefined);
      const stens = vals.map(v => percentileToSten(v));
      return { key: k, label: d.label, mean: mean(stens), type: 'Cognitive', color: '#6366f1' };
    });
    const neuroDomMeans = Object.entries(NEURO_DOMAINS).map(([k, d]) => {
      const vals = cnList.map(p => p.domains?.[k]).filter(v => v !== undefined);
      const stens = vals.map(v => percentileToSten(v));
      return { key: k, label: d.label, mean: mean(stens), type: 'Neuro', color: '#059669' };
    });
    const allDomMeans = [...cogDomMeans, ...neuroDomMeans].sort((a, b) => b.mean - a.mean);
    const batchStrengths = allDomMeans.slice(0, 4);
    const batchWeaknesses = [...allDomMeans].sort((a, b) => a.mean - b.mean).slice(0, 4);

    pages.push(`
      <div class="page">
        ${pageHeader('Batch Strengths & Improvement', 6, 'Combined Batch Report', '#1e40af')}

        <div class="g2" style="margin-bottom:12px;">
          <div class="sum-box green">
            <div style="font-size:11px; font-weight:700; color:#166534; margin-bottom:6px;">Batch Strengths (Top Domains)</div>
            ${batchStrengths.map(d => `
              <div style="display:flex; align-items:center; gap:6px; padding:3px 0; border-bottom:1px solid #dcfce7;">
                <div style="flex:1; font-size:10px; font-weight:600; color:#1e293b;">${d.label}</div>
                <div style="font-size:9px; color:#64748b;">${d.type}</div>
                <div style="font-size:10px; font-weight:700; color:${d.color};">${fmt(d.mean)}</div>
              </div>
            `).join('')}
          </div>
          <div class="sum-box red">
            <div style="font-size:11px; font-weight:700; color:#991b1b; margin-bottom:6px;">Improvement Areas (Bottom Domains)</div>
            ${batchWeaknesses.map(d => `
              <div style="display:flex; align-items:center; gap:6px; padding:3px 0; border-bottom:1px solid #fee2e2;">
                <div style="flex:1; font-size:10px; font-weight:600; color:#1e293b;">${d.label}</div>
                <div style="font-size:9px; color:#64748b;">${d.type}</div>
                <div style="font-size:10px; font-weight:700; color:${d.color};">${fmt(d.mean)}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- All domains ranked -->
        <div style="font-size:11px; font-weight:700; color:#1e293b; margin-bottom:8px;">Complete Domain Ranking (by mean STEN)</div>
        <div class="cd" style="padding:10px;">
          ${allDomMeans.map((d, i) => `
            <div style="display:flex; align-items:center; gap:6px; padding:3px 0;${i < allDomMeans.length - 1 ? ' border-bottom:1px solid #f8fafc;' : ''}">
              <div style="width:18px; font-size:9px; color:#94a3b8; font-weight:700;">#${i + 1}</div>
              <div style="flex:1; font-size:10px; font-weight:600;">${d.label}</div>
              <div style="width:40px; font-size:9px; color:#64748b; text-align:center;">${d.type}</div>
              <div style="width:80px; height:8px; background:#f1f5f9; border-radius:4px; overflow:hidden;">
                <div style="width:${d.mean * 10}%; height:100%; background:${d.color}; border-radius:4px;"></div>
              </div>
              <div style="width:24px; font-size:10px; font-weight:700; color:${d.color}; text-align:right;">${fmt(d.mean)}</div>
            </div>
          `).join('')}
        </div>

        ${pageFooter(6, totalPages, '')}
      </div>
    `);
  }

  // Page 7: Participant Summary Table
  const allIds = new Set([...cnList.map(p => p.id), ...persList.map(p => p.id)]);
  const cnMap = {};
  cnList.forEach(p => { cnMap[p.id] = p; });
  const persMap = {};
  persList.forEach(p => { persMap[p.id] = p; });

  let tableRows = '';
  let rank = 0;
  const sortedIds = [...allIds].sort((a, b) => {
    const sa = cnMap[a]?.domains?.overall || 0;
    const sb = cnMap[b]?.domains?.overall || 0;
    return sb - sa;
  });

  sortedIds.forEach(id => {
    rank++;
    const cn = cnMap[id];
    const ps = persMap[id];
    const nm = cn?.name || ps?.name || id;
    const cogS = cn?.domains?.overall ? percentileToSten(cn.domains.overall) : '-';
    const neuroS = cn?.domains?.neuroOverall ? percentileToSten(cn.domains.neuroOverall) : '-';
    const arch = ps?.archetype ? (ARCHETYPES[ps.archetype]?.name || ps.archetype) : '-';
    const band = cn?.domains?.overall ? classify(cn.domains.overall, bandCfg) : '-';

    tableRows += `
      <tr style="border-bottom:1px solid #f1f5f9;">
        <td style="padding:4px 6px; font-size:10px; color:#94a3b8;">${rank}</td>
        <td style="padding:4px 6px; font-size:10px; font-weight:600;">${nm}</td>
        <td style="padding:4px 6px; font-size:10px; text-align:center; font-weight:700; color:#6366f1;">${cogS}</td>
        <td style="padding:4px 6px; font-size:10px; text-align:center; font-weight:700; color:#059669;">${neuroS}</td>
        <td style="padding:4px 6px; font-size:10px; text-align:center;">${band !== '-' ? `<span class="bd" style="background:${BAND_COLORS[band] || '#94a3b8'};">${band}</span>` : '-'}</td>
        <td style="padding:4px 6px; font-size:10px; text-align:center;">${arch}</td>
      </tr>
    `;
  });

  pages.push(`
    <div class="page">
      ${pageHeader('Participant Summary', 7, 'Combined Batch Report', '#1e40af')}

      <table style="width:100%; border-collapse:collapse;">
        <thead>
          <tr style="background:#f8fafc; border-bottom:2px solid #e2e8f0;">
            <th style="padding:6px; font-size:10px; color:#64748b; text-align:left; width:24px;">#</th>
            <th style="padding:6px; font-size:10px; color:#64748b; text-align:left;">Name</th>
            <th style="padding:6px; font-size:10px; color:#64748b; text-align:center;">Cog</th>
            <th style="padding:6px; font-size:10px; color:#64748b; text-align:center;">Neuro</th>
            <th style="padding:6px; font-size:10px; color:#64748b; text-align:center;">Band</th>
            <th style="padding:6px; font-size:10px; color:#64748b; text-align:center;">Archetype</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>

      ${pageFooter(7, totalPages, '')}
    </div>
  `);

  return pages.join('');
}
