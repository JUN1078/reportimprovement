import { COGNITIVE_DOMAINS, COGNITIVE_GAMES, DEFAULT_BAND_CFG, BAND_COLORS } from '@/data/game-config';
import { getClassification, percentileToSten } from '@/lib/data-processor';
import { DISCLAIMER_HTML } from '@/data/disclaimer';
import { READING_GUIDE_HTML } from '@/data/reading-guide';
import { COGNITIVE_NARRATIVES, COGNITIVE_RECOMMENDATIONS, COGNITIVE_MANIFEST, COGNITIVE_GAME_SPECS } from '@/data/cognitive-narratives';
import {
  coverPage, pageHeader, pageFooter, bellCurveSVG, stenBarHtml,
  domainRow, radarChartConfig, comparisonTableHtml, gapRecommendationsHtml,
  classify, fmt, pct, badgeHtml, stenBadge, cutoffResultPage
} from '@/lib/report-utils';
import { evaluateParticipant } from '@/lib/cutoff-evaluator';

export function generateCognitiveReport(participant, allParticipants, isIndividual, cutoff, bandCfg = DEFAULT_BAND_CFG, manifestThreshold = 50, batchNorms = null) {
  if (isIndividual && participant) {
    return generateIndividualReport(participant, allParticipants, bandCfg, manifestThreshold, batchNorms, cutoff);
  }
  return generateBatchReport(allParticipants, bandCfg);
}

function generateIndividualReport(p, allParticipants, bandCfg, manifestThreshold, batchNorms, cutoff) {
  const totalPages = 7 + Object.keys(COGNITIVE_DOMAINS).length;
  const pAll = Object.values(allParticipants || {});
  const n = pAll.length;
  const overallCls = classify(p.overallCognitive, bandCfg);
  const evaluation = cutoff?.applied ? evaluateParticipant(p, cutoff) : null;

  let pages = '';

  // Page 0: Cover
  pages += coverPage({
    title: 'Cognitive Hero Assessment',
    subtitle: 'Laporan Asesmen Kognitif Berbasis Game',
    participantName: p.name,
    participantId: p.id,
    overallSten: p.overallCognitiveSten,
    overallLabel: overallCls.label,
    color: '#2563eb',
    qualified: evaluation?.qualified,
  });

  // Page 1: How to Read This Report
  pages += READING_GUIDE_HTML;

  // Page 2: Demographics
  pages += generateDemographicsPage(p, n, bandCfg);

  // Page 3: Disclaimer
  pages += DISCLAIMER_HTML;

  // Page 3: Executive Summary
  pages += generateSummaryPage(p, allParticipants, bandCfg, batchNorms);

  // Pages 4-9: Domain Details
  let pageNum = 4;
  for (const [domKey, domConfig] of Object.entries(COGNITIVE_DOMAINS)) {
    pages += generateDomainPage(p, domKey, domConfig, bandCfg, manifestThreshold, pageNum, totalPages);
    pageNum++;
  }

  // Page: Batch Comparison
  pages += generateComparisonPage(p, allParticipants, batchNorms, bandCfg);

  // Page: Gap-Based Recommendations
  pages += generateRecommendationsPage(p, batchNorms, bandCfg);

  // Page: Cutoff Evaluation (only if cutoff is applied)
  if (cutoff?.applied && evaluation) {
    pages += cutoffResultPage(evaluation, cutoff, p.name, '#2563eb');
  }

  return pages;
}

function generateDemographicsPage(p, n, bandCfg) {
  const domains = Object.entries(COGNITIVE_DOMAINS);
  return `
    <div class="page">
      ${pageHeader('Demografi & Informasi Asesmen', 2, 'Cognitive Hero Assessment', '#2563eb')}

      <div class="cd" style="margin-bottom:16px;">
        <table style="width:100%; font-size:12px; border-collapse:collapse;">
          <tr><td style="padding:6px 0; color:#64748b; width:40%;">Nama</td><td style="padding:6px 0; font-weight:600;">${p.name}</td></tr>
          <tr><td style="padding:6px 0; color:#64748b;">Email</td><td style="padding:6px 0;">${p.email || '-'}</td></tr>
          <tr><td style="padding:6px 0; color:#64748b;">Company</td><td style="padding:6px 0;">${p.company || '-'}</td></tr>
          <tr><td style="padding:6px 0; color:#64748b;">Total Subtests</td><td style="padding:6px 0;">7 games (${domains.length} domains)</td></tr>
          <tr><td style="padding:6px 0; color:#64748b;">Scoring Method</td><td style="padding:6px 0;">STEN + Persentil (Capitani, 1997)</td></tr>
          <tr><td style="padding:6px 0; color:#64748b;">Norming Reference</td><td style="padding:6px 0;">Intra-sample (N=${n})</td></tr>
        </table>
      </div>

      <!-- Assessment Definition -->
      <div style="background:#eff6ff; border:1px solid #bfdbfe; border-radius:10px; padding:16px; margin-bottom:16px;">
        <h4 style="margin:0 0 8px; font-size:13px; color:#1e40af; font-weight:700;">ℹ Apa itu Cognitive Assessment?</h4>
        <p style="margin:0; font-size:11px; color:#1e3a5f; line-height:1.6;">
          Cognitive Assessment mengukur kemampuan kognitif peserta melalui game interaktif berbasis teori CHC (Cattell-Horn-Carroll).
          Asesmen ini mengevaluasi ${domains.length} domain kognitif melalui 7 game yang dirancang berdasarkan paradigma psikometri yang tervalidasi secara ilmiah.
          Setiap domain mencerminkan aspek fundamental dari kemampuan berpikir, memproses informasi, dan menyelesaikan masalah.
        </p>
      </div>

      <!-- Domain Overview -->
      <h4 style="font-size:13px; font-weight:700; color:#1e293b; margin:0 0 8px;">Domain yang Diukur</h4>
      <div class="g2">
        ${domains.map(([k, d]) => `
          <div style="padding:10px; background:#f8fafc; border-radius:8px; border-left:3px solid ${d.color};">
            <div style="font-size:11px; font-weight:700; color:${d.color};">${d.label}</div>
            <div style="font-size:10px; color:#64748b; margin-top:2px;">${d.description}</div>
          </div>
        `).join('')}
      </div>

      <!-- Important Notes -->
      <div style="background:#fefce8; border:1px solid #fde68a; border-radius:10px; padding:16px; margin-top:16px;">
        <h4 style="margin:0 0 8px; font-size:12px; color:#92400e; font-weight:700;">⚠ Catatan Penting</h4>
        <ul style="margin:0; padding-left:16px; font-size:10px; color:#78350f; line-height:1.6;">
          <li>Skor mencerminkan performa relatif terhadap kelompok asesmen (batch) saat ini.</li>
          <li>Interpretasi harus dilakukan oleh profesional berkualifikasi dan dikontekstualisasikan dengan data lain.</li>
          <li>Hasil asesmen merupakan salah satu bahan pertimbangan, bukan satu-satunya dasar keputusan.</li>
        </ul>
      </div>

      ${pageFooter(2, '~', p.name)}
    </div>
  `;
}

function generateSummaryPage(p, allParticipants, bandCfg, batchNorms) {
  const domains = Object.entries(COGNITIVE_DOMAINS);

  // Find top 2 strengths and development areas
  const sorted = domains
    .map(([k, d]) => ({ key: k, label: d.label, sten: p.cognitiveSten[k] || 0, pct: p.cognitiveScores[k] || 0 }))
    .sort((a, b) => b.sten - a.sten);

  const strengths = sorted.slice(0, 2);
  const devAreas = sorted.slice(-2).reverse();

  // Radar chart data
  const labels = domains.map(([, d]) => d.label);
  const pData = domains.map(([k]) => p.cognitiveSten[k] || 0);
  const batchData = domains.map(([k]) => batchNorms?.cognitive?.[k]?.mean || 5);
  const chartCfg = radarChartConfig(labels, pData, batchData, p.name);

  return `
    <div class="page">
      ${pageHeader('Executive Summary', 4, 'Cognitive Hero Assessment', '#2563eb')}

      <!-- Key Metrics -->
      <div class="cd" style="margin-bottom:16px;">
        <div class="mr" style="flex-wrap:wrap;">
          <div style="flex:1; min-width:120px; text-align:center; padding:16px; background:#f8fafc; border-radius:8px;">
            <div style="font-size:28px; font-weight:800; color:#2563eb;">${p.overallCognitiveSten}</div>
            <div style="font-size:10px; color:#64748b;">Overall STEN</div>
          </div>
          <div style="flex:1; min-width:120px; text-align:center; padding:16px; background:#f8fafc; border-radius:8px;">
            <div style="font-size:28px; font-weight:800; color:#1e293b;">${pct(p.overallCognitive)}</div>
            <div style="font-size:10px; color:#64748b;">Percentile</div>
          </div>
          <div style="flex:1; min-width:120px; text-align:center; padding:16px; background:#f8fafc; border-radius:8px;">
            <div style="font-size:18px; font-weight:800; color:${classify(p.overallCognitive, bandCfg).color};">${classify(p.overallCognitive, bandCfg).label}</div>
            <div style="font-size:10px; color:#64748b;">Classification</div>
          </div>
        </div>
      </div>

      <!-- Radar Chart — prominent placement -->
      <div style="text-align:center; margin-bottom:16px;">
        <canvas data-chart='${chartCfg}' width="440" height="340"></canvas>
      </div>

      <div class="g2" style="margin-bottom:16px;">
        <!-- Strengths -->
        <div class="sum-box green">
          <h4 style="font-size:12px; font-weight:700; color:#198038; margin:0 0 8px;">✓ Top Strengths</h4>
          ${strengths.map(s => `
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
              ${stenBadge(s.sten)}
              <span style="font-size:12px; font-weight:600; color:#1e293b;">${s.label}</span>
              <span style="font-size:10px; color:#64748b;">${classify(s.pct, bandCfg).label}</span>
            </div>
          `).join('')}
        </div>
        <!-- Development Areas -->
        <div class="sum-box orange">
          <h4 style="font-size:12px; font-weight:700; color:#b28600; margin:0 0 8px;">↑ Development Areas</h4>
          ${devAreas.map(s => `
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
              ${stenBadge(s.sten)}
              <span style="font-size:12px; font-weight:600; color:#1e293b;">${s.label}</span>
              <span style="font-size:10px; color:#64748b;">${classify(s.pct, bandCfg).label}</span>
            </div>
          `).join('')}
        </div>
      </div>

      ${pageFooter(4, '~', p.name)}
    </div>

    <!-- Page 4b: Domain Profile -->
    <div class="page">
      ${pageHeader('Domain Profile', 5, 'Cognitive Hero Assessment', '#2563eb')}
      <div class="cd">
        <h4 style="font-size:13px; font-weight:700; color:#1e293b; margin:0 0 12px;">Cognitive Domain Breakdown</h4>
        ${domains.map(([k, d]) => domainRow(d.label, d.games.map(g => COGNITIVE_GAMES[g]?.label).join(', '), p.cognitiveScores[k] || 0, d.color, p.cognitiveSten[k] || 0)).join('')}
      </div>

      <!-- Bell Curve -->
      <div class="cd" style="margin-top:16px;">
        <h4 style="font-size:12px; font-weight:700; color:#1e293b; margin:0 0 8px;">Overall Position Distribution</h4>
        <div style="text-align:center;">${bellCurveSVG(p.overallCognitive, 500, 160)}</div>
        <p style="font-size:10px; color:#64748b; text-align:center; margin-top:8px;">
          ${p.name} berada pada persentil ke-${Math.round(p.overallCognitive)}, artinya performanya lebih baik dari ${Math.round(p.overallCognitive)}% populasi referensi.
        </p>
      </div>

      <!-- STEN bars -->
      <div class="cd" style="margin-top:16px;">
        <h4 style="font-size:12px; font-weight:700; color:#1e293b; margin:0 0 10px;">STEN Score Profile</h4>
        ${domains.map(([k, d]) => `
          <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
            <div style="width:130px; font-size:11px; font-weight:600; color:#1e293b;">${d.label}</div>
            <div style="flex:1;">${stenBarHtml(p.cognitiveSten[k] || 0)}</div>
          </div>
        `).join('')}
      </div>

      ${pageFooter(5, '~', p.name)}
    </div>
  `;
}

function generateDomainPage(p, domKey, domConfig, bandCfg, manifestThreshold, pageNum, totalPages) {
  const domPct = p.cognitiveScores[domKey] || 0;
  const domSten = p.cognitiveSten[domKey] || 0;
  const cls = classify(domPct, bandCfg);
  const narratives = COGNITIVE_NARRATIVES[domKey] || {};
  const narrative = narratives[cls.label] || '';

  // Manifest classification — use three tiers: High (>65), Medium (35-65), Low (<35)
  const manifestLevel = domPct > 65 ? 'high' : domPct >= 35 ? 'medium' : 'low';
  const manifest = COGNITIVE_MANIFEST[domConfig.games[0]] || { high: [], low: [] };
  const gameSpec = COGNITIVE_GAME_SPECS[domConfig.games[0]] || {};
  const manifestColors = { high: { bg: '#f0fdf4', border: '#bbf7d0', color: '#198038', label: 'High Manifest' }, medium: { bg: '#fffbeb', border: '#fde68a', color: '#b28600', label: 'Medium Manifest' }, low: { bg: '#fef2f2', border: '#fecaca', color: '#da1e28', label: 'Low Manifest' } };
  const mf = manifestColors[manifestLevel];

  return `
    <div class="page">
      ${pageHeader(domConfig.label, pageNum, 'Cognitive Hero Assessment', domConfig.color)}

      <!-- Game Description -->
      ${gameSpec.description ? `
      <div style="background:#f8fafc; border-left:3px solid ${domConfig.color}; padding:10px 14px; margin-bottom:14px; border-radius:0 8px 8px 0;">
        <div style="font-size:10px; font-weight:600; color:${domConfig.color}; margin-bottom:2px;">${gameSpec.construct || ''}</div>
        <div style="font-size:11px; color:#475569; line-height:1.5;">${gameSpec.description}</div>
      </div>` : ''}

      <!-- Score Summary -->
      <div class="cd" style="margin-bottom:14px;">
        <div style="display:flex; align-items:center; gap:16px; margin-bottom:12px;">
          <div style="text-align:center; min-width:80px;">
            <div style="font-size:36px; font-weight:800; color:${domConfig.color};">${domSten}</div>
            <div style="font-size:10px; color:#64748b;">STEN</div>
          </div>
          <div style="flex:1;">
            ${stenBarHtml(domSten)}
            <div style="display:flex; justify-content:space-between; margin-top:6px;">
              <span style="font-size:10px; color:#64748b;">Percentile: ${pct(domPct)}</span>
              ${badgeHtml(cls.label, cls.color)}
            </div>
          </div>
        </div>
      </div>

      <!-- Bell Curve -->
      <div class="cd" style="text-align:center; margin-bottom:14px;">
        <h4 style="font-size:11px; font-weight:600; color:#64748b; margin:0 0 8px;">Distribution Position</h4>
        ${bellCurveSVG(domPct, 360, 120)}
      </div>

      <!-- Game Metrics -->
      <div class="cd" style="margin-bottom:14px;">
        <h4 style="font-size:11px; font-weight:700; color:#1e293b; margin:0 0 8px;">Game Metrics</h4>
        ${domConfig.games.map(gameKey => {
          const game = COGNITIVE_GAMES[gameKey];
          const gamePct = p.percentiles[gameKey];
          const gameSten = p.stens[gameKey];
          const primaryScore = p.metrics[gameKey]?.primaryScore;
          return `
            <div style="display:flex; align-items:center; gap:12px; padding:6px 0; border-bottom:1px solid #f1f5f9;">
              <div style="width:140px;">
                <div style="font-size:11px; font-weight:600;">${game.label}</div>
                <div style="font-size:9px; color:#94a3b8;">${game.chc}</div>
              </div>
              <div style="font-size:11px; color:#64748b;">Raw: ${primaryScore !== undefined ? fmt(primaryScore, 0) : 'N/A'}</div>
              <div style="font-size:11px; color:#64748b;">Pct: ${gamePct !== undefined ? pct(gamePct) : 'N/A'}</div>
              <div>${gameSten !== undefined ? stenBadge(gameSten) : '<span style="color:#94a3b8;">—</span>'}</div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Manifest Profile (Three-Tier from Test Specification) -->
      <div class="cd" style="margin-bottom:14px;">
        <h4 style="font-size:11px; font-weight:700; color:#1e293b; margin:0 0 8px;">Manifest Profile
          <span style="font-size:10px; font-weight:600; padding:2px 8px; border-radius:10px; background:${mf.bg}; color:${mf.color};">${mf.label}</span>
        </h4>
        <div class="g3">
          <div style="padding:10px; border-radius:8px; border:1px solid ${manifestLevel === 'high' ? '#bbf7d0' : '#e2e8f0'}; background:${manifestLevel === 'high' ? '#f0fdf4' : '#f8fafc'};">
            <div style="font-size:10px; font-weight:700; color:#198038; margin-bottom:4px;">High Manifest</div>
            <p style="margin:0; font-size:9.5px; color:#334155; line-height:1.5;">${gameSpec.highManifest || manifest.high.join('; ')}</p>
          </div>
          <div style="padding:10px; border-radius:8px; border:1px solid ${manifestLevel === 'medium' ? '#fde68a' : '#e2e8f0'}; background:${manifestLevel === 'medium' ? '#fffbeb' : '#f8fafc'};">
            <div style="font-size:10px; font-weight:700; color:#b28600; margin-bottom:4px;">Medium Manifest</div>
            <p style="margin:0; font-size:9.5px; color:#334155; line-height:1.5;">${gameSpec.mediumManifest || 'Performa pada tingkat standar.'}</p>
          </div>
          <div style="padding:10px; border-radius:8px; border:1px solid ${manifestLevel === 'low' ? '#fecaca' : '#e2e8f0'}; background:${manifestLevel === 'low' ? '#fef2f2' : '#f8fafc'};">
            <div style="font-size:10px; font-weight:700; color:#da1e28; margin-bottom:4px;">Low Manifest</div>
            <p style="margin:0; font-size:9.5px; color:#334155; line-height:1.5;">${gameSpec.lowManifest || manifest.low.join('; ')}</p>
          </div>
        </div>
        <div style="font-size:8px; color:#94a3b8; margin-top:6px; font-style:italic;">Source: Schneider & McGrew (2018) — CHC Theory of Cognitive Abilities</div>
      </div>

      <!-- Interpretation -->
      <div class="cd">
        <h4 style="font-size:11px; font-weight:700; color:#1e293b; margin:0 0 6px;">Interpretasi</h4>
        <p style="margin:0; font-size:11px; color:#475569; line-height:1.6; text-align:justify;">${narrative}</p>
      </div>

      ${pageFooter(pageNum, '~', p.name)}
    </div>
  `;
}

function generateComparisonPage(p, allParticipants, batchNorms, bandCfg) {
  const pAll = Object.values(allParticipants || {});
  const n = pAll.length;

  // Overall ranking
  const sorted = pAll.sort((a, b) => (b.overallCognitiveSten || 0) - (a.overallCognitiveSten || 0));
  const rank = sorted.findIndex(x => x.id === p.id) + 1;

  const norms = batchNorms?.cognitive || {};
  const { tableHtml, gaps } = comparisonTableHtml(
    Object.keys(COGNITIVE_DOMAINS),
    p.cognitiveSten,
    norms,
    COGNITIVE_DOMAINS
  );

  // Gap bar chart (SVG)
  const gapChartSvg = generateGapBarChart(gaps);

  return `
    <div class="page">
      ${pageHeader('Perbandingan dengan Batch (N=' + n + ')', 0, 'Cognitive Hero Assessment', '#2563eb')}

      <!-- Ranking Card -->
      <div class="cd" style="text-align:center; margin-bottom:16px;">
        <div style="display:flex; justify-content:center; gap:24px; align-items:center;">
          <div>
            <div style="font-size:36px; font-weight:800; color:#2563eb;">#${rank}</div>
            <div style="font-size:10px; color:#64748b;">of ${n} participants</div>
          </div>
          <div style="width:1px; height:50px; background:#e2e8f0;"></div>
          <div>
            <div style="font-size:14px; font-weight:700; color:#1e293b;">Your STEN: ${stenBadge(p.overallCognitiveSten)}</div>
            <div style="font-size:11px; color:#64748b; margin-top:4px;">Batch Avg: ${norms[Object.keys(COGNITIVE_DOMAINS)[0]]?.mean ? fmt(Object.values(norms).reduce((a, b) => a + b.mean, 0) / Object.values(norms).length) : 'N/A'}</div>
          </div>
        </div>
      </div>

      <!-- Comparison Table -->
      <div class="cd" style="margin-bottom:16px;">
        <h4 style="font-size:12px; font-weight:700; color:#1e293b; margin:0 0 8px;">Per-Domain Comparison</h4>
        ${tableHtml}
      </div>

      <!-- Gap Chart -->
      <div class="cd">
        <h4 style="font-size:12px; font-weight:700; color:#1e293b; margin:0 0 8px;">Gap Visualization</h4>
        ${gapChartSvg}
      </div>

      ${pageFooter(0, '~', p.name)}
    </div>
  `;
}

function generateRecommendationsPage(p, batchNorms, bandCfg) {
  const norms = batchNorms?.cognitive || {};
  const gaps = [];

  for (const [key, config] of Object.entries(COGNITIVE_DOMAINS)) {
    const yourSten = p.cognitiveSten[key];
    const norm = norms[key];
    if (yourSten !== undefined && norm) {
      gaps.push({ key, label: config.label, gap: +(yourSten - norm.mean).toFixed(1), yourSten, batchAvg: norm.mean, batchSD: norm.sd });
    }
  }

  return `
    <div class="page">
      ${pageHeader('Rekomendasi Berbasis Gap', 0, 'Cognitive Hero Assessment', '#2563eb')}
      ${gapRecommendationsHtml(gaps, COGNITIVE_RECOMMENDATIONS)}
      ${pageFooter(0, '~', p.name)}
    </div>
  `;
}

function generateGapBarChart(gaps) {
  if (!gaps || gaps.length === 0) return '<p style="color:#94a3b8; font-size:11px;">No comparison data available.</p>';

  const barH = 24;
  const labelW = 160;
  const chartW = 500;
  const svgH = gaps.length * (barH + 8) + 20;
  const maxGap = Math.max(3, ...gaps.map(g => Math.abs(g.gap)));
  const centerX = labelW + (chartW - labelW) / 2;
  const scaleW = (chartW - labelW) / 2;

  let bars = '';
  gaps.forEach((g, i) => {
    const y = i * (barH + 8) + 10;
    const barWidth = (Math.abs(g.gap) / maxGap) * scaleW;
    const x = g.gap >= 0 ? centerX : centerX - barWidth;
    const color = g.gap > 0 ? '#198038' : g.gap < -1 ? '#da1e28' : '#b28600';

    bars += `
      <text x="${labelW - 8}" y="${y + barH / 2 + 4}" text-anchor="end" font-size="10" font-weight="600" fill="#1e293b">${g.label}</text>
      <rect x="${x}" y="${y}" width="${barWidth}" height="${barH}" rx="4" fill="${color}" opacity="0.8"/>
      <text x="${x + barWidth + (g.gap >= 0 ? 6 : -6)}" y="${y + barH / 2 + 4}" text-anchor="${g.gap >= 0 ? 'start' : 'end'}" font-size="10" font-weight="700" fill="${color}">${g.gap > 0 ? '+' : ''}${g.gap.toFixed(1)}</text>
    `;
  });

  return `
    <svg width="${chartW}" height="${svgH}" viewBox="0 0 ${chartW} ${svgH}">
      <line x1="${centerX}" y1="0" x2="${centerX}" y2="${svgH}" stroke="#e2e8f0" stroke-width="1"/>
      ${bars}
    </svg>
  `;
}

function generateBatchReport(allParticipants, bandCfg) {
  const pAll = Object.values(allParticipants || {});
  const n = pAll.length;
  const totalPages = 7;
  const DOMAINS = COGNITIVE_DOMAINS;
  const domEntries = Object.entries(DOMAINS);

  const mean = arr => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
  const sd = arr => { if (arr.length < 2) return 0; const m = mean(arr); return Math.sqrt(arr.reduce((s, v) => s + (v - m) ** 2, 0) / arr.length); };
  const median = arr => { if (!arr.length) return 0; const s = [...arr].sort((a, b) => a - b); const mid = Math.floor(s.length / 2); return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2; };

  // Precompute domain stats
  const domStats = {};
  for (const [k, d] of domEntries) {
    const stens = pAll.map(p => p.cognitiveSten?.[k]).filter(v => v !== undefined);
    const pcts = pAll.map(p => p.cognitiveScores?.[k]).filter(v => v !== undefined);
    const bands = { Superior: 0, 'High Average': 0, Average: 0, 'Low Average': 0, 'Below Average': 0 };
    pcts.forEach(v => { const c = classify(v, bandCfg).label; if (bands[c] !== undefined) bands[c]++; });
    const topP = [...pAll].filter(p => p.cognitiveSten?.[k] !== undefined).sort((a, b) => (b.cognitiveSten[k] || 0) - (a.cognitiveSten[k] || 0));
    domStats[k] = { label: d.label, color: d.color, stens, pcts, bands, mean: mean(stens), sd: sd(stens), median: median(stens), min: stens.length ? Math.min(...stens) : 0, max: stens.length ? Math.max(...stens) : 0, top3: topP.slice(0, 3), bottom3: topP.slice(-3).reverse(), belowPct: pcts.length > 0 ? ((bands['Below Average'] + bands['Low Average']) / pcts.length * 100) : 0 };
  }

  const overallSorted = [...pAll].sort((a, b) => (b.overallCognitiveSten || 0) - (a.overallCognitiveSten || 0));

  // Cover
  let pages = coverPage({
    title: 'Cognitive Hero Assessment',
    subtitle: `Batch Report — ${n} Participants`,
    color: '#2563eb',
  });

  // Page 2: Cohort Overview
  const overallBands = { Superior: 0, 'High Average': 0, Average: 0, 'Low Average': 0, 'Below Average': 0 };
  pAll.forEach(p => { if (p.overallCognitive !== undefined) { const c = classify(p.overallCognitive, bandCfg).label; if (overallBands[c] !== undefined) overallBands[c]++; } });

  pages += `
    <div class="page">
      ${pageHeader('Cohort Overview', 2, 'Batch Cognitive Report', '#2563eb')}
      <div class="g3" style="margin-bottom:12px;">
        <div class="cd" style="text-align:center; border-top:3px solid #2563eb;">
          <div style="font-size:28px; font-weight:800; color:#2563eb;">${n}</div>
          <div style="font-size:10px; color:#64748b;">Total Participants</div>
        </div>
        <div class="cd" style="text-align:center; border-top:3px solid #198038;">
          <div style="font-size:28px; font-weight:800; color:#198038;">${fmt(mean(pAll.map(p => p.overallCognitiveSten || 0)))}</div>
          <div style="font-size:10px; color:#64748b;">Avg Overall STEN</div>
        </div>
        <div class="cd" style="text-align:center; border-top:3px solid #6366f1;">
          <div style="font-size:28px; font-weight:800; color:#6366f1;">${domEntries.length}</div>
          <div style="font-size:10px; color:#64748b;">Domains Assessed</div>
        </div>
      </div>

      <h4 style="font-size:11px; font-weight:700; color:#1e293b; margin:0 0 6px;">Domain Statistics</h4>
      <table style="width:100%; border-collapse:collapse; font-size:10px; margin-bottom:12px;">
        <thead>
          <tr style="background:#f8fafc; border-bottom:2px solid #e2e8f0;">
            <th style="padding:5px; text-align:left; color:#64748b;">Domain</th>
            <th style="padding:5px; text-align:center; color:#64748b;">Mean</th>
            <th style="padding:5px; text-align:center; color:#64748b;">Median</th>
            <th style="padding:5px; text-align:center; color:#64748b;">SD</th>
            <th style="padding:5px; text-align:center; color:#64748b;">Min</th>
            <th style="padding:5px; text-align:center; color:#64748b;">Max</th>
            <th style="padding:5px; text-align:center; color:#64748b;">% Risk</th>
          </tr>
        </thead>
        <tbody>
          ${domEntries.map(([k]) => {
            const s = domStats[k];
            return `<tr style="border-bottom:1px solid #f1f5f9;">
              <td style="padding:5px; font-weight:600; color:#1e293b;">${s.label}</td>
              <td style="padding:5px; text-align:center; font-weight:700; color:#2563eb;">${fmt(s.mean)}</td>
              <td style="padding:5px; text-align:center;">${fmt(s.median)}</td>
              <td style="padding:5px; text-align:center; color:#64748b;">${fmt(s.sd)}</td>
              <td style="padding:5px; text-align:center;">${s.min}</td>
              <td style="padding:5px; text-align:center;">${s.max}</td>
              <td style="padding:5px; text-align:center; color:${s.belowPct > 30 ? '#da1e28' : '#64748b'}; font-weight:${s.belowPct > 30 ? '700' : '400'};">${s.belowPct.toFixed(0)}%</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>

      <h4 style="font-size:11px; font-weight:700; color:#1e293b; margin:0 0 6px;">Band Distribution per Domain</h4>
      ${domEntries.map(([k]) => {
        const s = domStats[k];
        const total = s.pcts.length || 1;
        return `<div style="margin-bottom:6px;">
          <div style="font-size:9px; font-weight:600; color:#1e293b; margin-bottom:2px;">${s.label}</div>
          <div style="display:flex; height:14px; border-radius:3px; overflow:hidden;">
            ${Object.entries(s.bands).map(([label, count]) => {
              const w = (count / total * 100).toFixed(1);
              return count > 0 ? `<div style="width:${w}%; background:${BAND_COLORS[label]}; display:flex; align-items:center; justify-content:center; font-size:7px; color:white; font-weight:600;" title="${label}: ${count}">${count > 1 ? count : ''}</div>` : '';
            }).join('')}
          </div>
        </div>`;
      }).join('')}
      <div style="display:flex; gap:8px; margin-top:4px; font-size:8px;">
        ${Object.entries(BAND_COLORS).map(([l, c]) => `<div style="display:flex; align-items:center; gap:2px;"><div style="width:8px; height:8px; border-radius:2px; background:${c};"></div>${l}</div>`).join('')}
      </div>

      ${pageFooter(2, totalPages, 'Batch Report')}
    </div>
  `;

  // Page 3: Top & Bottom Performers
  const top5 = overallSorted.slice(0, 5);
  const bottom5 = overallSorted.slice(-5).reverse();

  pages += `
    <div class="page">
      ${pageHeader('Top & Bottom Performers', 3, 'Batch Cognitive Report', '#2563eb')}
      <div class="g2" style="margin-bottom:12px;">
        <div class="cd">
          <h4 style="font-size:11px; font-weight:700; color:#198038; margin:0 0 8px;">Top 5 Performers</h4>
          ${top5.map((p, i) => `
            <div style="display:flex; align-items:center; gap:8px; padding:5px 0; border-bottom:1px solid #f1f5f9;">
              <span style="font-size:13px; font-weight:800; color:#2563eb; min-width:22px;">#${i + 1}</span>
              <span style="flex:1; font-size:10px; font-weight:600;">${p.name}</span>
              ${stenBadge(p.overallCognitiveSten)}
            </div>
          `).join('')}
        </div>
        <div class="cd">
          <h4 style="font-size:11px; font-weight:700; color:#da1e28; margin:0 0 8px;">Bottom 5 Performers</h4>
          ${bottom5.map((p, i) => `
            <div style="display:flex; align-items:center; gap:8px; padding:5px 0; border-bottom:1px solid #f1f5f9;">
              <span style="font-size:13px; font-weight:800; color:#94a3b8; min-width:22px;">#${n - 4 + i}</span>
              <span style="flex:1; font-size:10px; font-weight:600;">${p.name}</span>
              ${stenBadge(p.overallCognitiveSten)}
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Overall Band Distribution -->
      <h4 style="font-size:11px; font-weight:700; color:#1e293b; margin:0 0 8px;">Overall Cognitive Band Distribution</h4>
      <div class="cd" style="padding:12px;">
        ${Object.entries(overallBands).map(([band, count]) => {
          const pctW = n > 0 ? (count / n * 100) : 0;
          return `<div style="display:flex; align-items:center; gap:6px; margin-bottom:4px;">
            <div style="width:80px; font-size:9px; color:#64748b; text-align:right;">${band}</div>
            <div style="flex:1; height:16px; background:#f1f5f9; border-radius:3px; overflow:hidden;">
              <div style="width:${pctW}%; height:100%; background:${BAND_COLORS[band]}; border-radius:3px; display:flex; align-items:center; justify-content:center; font-size:8px; color:white; font-weight:600;">${count > 0 ? count : ''}</div>
            </div>
            <div style="width:32px; font-size:9px; font-weight:700; color:#475569;">${pctW.toFixed(0)}%</div>
          </div>`;
        }).join('')}
      </div>

      ${pageFooter(3, totalPages, 'Batch Report')}
    </div>
  `;

  // Page 4: Participant Ranking Table
  pages += `
    <div class="page">
      ${pageHeader('Participant Rankings', 4, 'Batch Cognitive Report', '#2563eb')}
      <table style="width:100%; border-collapse:collapse; font-size:9px;">
        <thead>
          <tr style="background:#f8fafc; border-bottom:2px solid #e2e8f0;">
            <th style="padding:4px; text-align:left; color:#64748b; width:22px;">#</th>
            <th style="padding:4px; text-align:left; color:#64748b;">Name</th>
            <th style="padding:4px; text-align:center; color:#64748b;">Overall</th>
            <th style="padding:4px; text-align:center; color:#64748b;">Band</th>
            ${domEntries.map(([, d]) => `<th style="padding:4px; text-align:center; color:#64748b; font-size:8px;">${d.label.split(' ')[0]}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${overallSorted.map((p, i) => {
            const bandObj = classify(p.overallCognitive || 0, bandCfg);
            const isTop = i < 3;
            const isBottom = i >= n - 3;
            const bgStyle = isTop ? 'background:#eff6ff;' : isBottom ? 'background:#fef2f2;' : '';
            return `<tr style="border-bottom:1px solid #f1f5f9; ${bgStyle}">
              <td style="padding:3px 4px; font-weight:700; color:${isTop ? '#2563eb' : isBottom ? '#da1e28' : '#94a3b8'};">${i + 1}</td>
              <td style="padding:3px 4px; font-weight:600; color:#1e293b; max-width:100px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${p.name}</td>
              <td style="padding:3px 4px; text-align:center; font-weight:700; color:#2563eb;">${p.overallCognitiveSten || '-'}</td>
              <td style="padding:3px 4px; text-align:center;"><span class="bd" style="background:${BAND_COLORS[bandObj.label] || '#94a3b8'}; font-size:7px;">${bandObj.label}</span></td>
              ${domEntries.map(([k]) => {
                const v = p.cognitiveSten?.[k];
                return `<td style="padding:3px 4px; text-align:center; font-weight:600; color:${v >= 7 ? '#198038' : v <= 3 ? '#da1e28' : '#475569'};">${v || '-'}</td>`;
              }).join('')}
            </tr>`;
          }).join('')}
        </tbody>
      </table>
      ${pageFooter(4, totalPages, 'Batch Report')}
    </div>
  `;

  // Page 5: Domain Deep-Dive
  pages += `
    <div class="page">
      ${pageHeader('Domain Deep-Dive Analysis', 5, 'Batch Cognitive Report', '#2563eb')}
      ${domEntries.map(([k]) => {
        const s = domStats[k];
        const total = s.pcts.length || 1;
        return `
        <div class="cd" style="margin-bottom:8px; padding:8px 10px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
            <span style="font-size:11px; font-weight:700; color:#1e293b;">${s.label}</span>
            <span style="font-size:9px; color:#64748b;">Mean: <strong style="color:#2563eb;">${fmt(s.mean)}</strong> | Med: ${fmt(s.median)} | SD: ${fmt(s.sd)}</span>
          </div>
          <div style="display:flex; height:12px; border-radius:3px; overflow:hidden; margin-bottom:4px;">
            ${Object.entries(s.bands).map(([label, count]) => {
              const w = (count / total * 100).toFixed(1);
              return count > 0 ? `<div style="width:${w}%; background:${BAND_COLORS[label]}; font-size:7px; color:white; display:flex; align-items:center; justify-content:center; font-weight:600;">${count}</div>` : '';
            }).join('')}
          </div>
          <div style="display:flex; gap:12px; font-size:8px; color:#475569;">
            ${Object.entries(s.bands).map(([label, count]) => `<span>${label}: ${(count / total * 100).toFixed(0)}%</span>`).join('')}
          </div>
          <div style="display:flex; gap:16px; margin-top:4px; font-size:9px;">
            <div><span style="color:#198038; font-weight:600;">Top 3:</span> ${s.top3.map(p => `${p.name} (${p.cognitiveSten?.[k]})`).join(', ') || '-'}</div>
            <div><span style="color:#da1e28; font-weight:600;">Bottom 3:</span> ${s.bottom3.map(p => `${p.name} (${p.cognitiveSten?.[k]})`).join(', ') || '-'}</div>
          </div>
        </div>`;
      }).join('')}
      ${pageFooter(5, totalPages, 'Batch Report')}
    </div>
  `;

  // Page 6: Batch Strengths & Weaknesses
  const domRanked = domEntries.map(([k]) => domStats[k]).sort((a, b) => b.mean - a.mean);
  const batchStrengths = domRanked.slice(0, 3);
  const batchWeaknesses = [...domRanked].reverse().slice(0, 3);
  const criticalDomains = domEntries.map(([k]) => domStats[k]).filter(s => s.belowPct > 30);

  pages += `
    <div class="page">
      ${pageHeader('Batch Strengths & Weaknesses', 6, 'Batch Cognitive Report', '#2563eb')}

      <div class="g2" style="margin-bottom:12px;">
        <div class="sum-box green">
          <div style="font-size:11px; font-weight:700; color:#166534; margin-bottom:6px;">Batch Strengths (Top 3 Domains)</div>
          ${batchStrengths.map(s => `
            <div style="display:flex; align-items:center; gap:6px; padding:4px 0; border-bottom:1px solid #dcfce7;">
              <div style="flex:1; font-size:10px; font-weight:600; color:#1e293b;">${s.label}</div>
              <div style="font-size:10px; font-weight:700; color:#198038;">STEN ${fmt(s.mean)}</div>
            </div>
          `).join('')}
        </div>
        <div class="sum-box red">
          <div style="font-size:11px; font-weight:700; color:#991b1b; margin-bottom:6px;">Weakest Areas (Bottom 3 Domains)</div>
          ${batchWeaknesses.map(s => `
            <div style="display:flex; align-items:center; gap:6px; padding:4px 0; border-bottom:1px solid #fee2e2;">
              <div style="flex:1; font-size:10px; font-weight:600; color:#1e293b;">${s.label}</div>
              <div style="font-size:10px; font-weight:700; color:#da1e28;">STEN ${fmt(s.mean)}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Domain ranking bars -->
      <h4 style="font-size:11px; font-weight:700; color:#1e293b; margin:0 0 8px;">Domain Performance Ranking</h4>
      <div class="cd" style="padding:10px;">
        ${domRanked.map((s, i) => `
          <div style="display:flex; align-items:center; gap:6px; padding:3px 0;${i < domRanked.length - 1 ? ' border-bottom:1px solid #f8fafc;' : ''}">
            <div style="width:16px; font-size:9px; color:#94a3b8; font-weight:700;">#${i + 1}</div>
            <div style="width:110px; font-size:10px; font-weight:600;">${s.label}</div>
            <div style="flex:1; height:10px; background:#f1f5f9; border-radius:5px; overflow:hidden;">
              <div style="width:${s.mean * 10}%; height:100%; background:${i < 3 ? '#198038' : i >= domRanked.length - 3 ? '#da1e28' : '#2563eb'}; border-radius:5px;"></div>
            </div>
            <div style="width:28px; font-size:10px; font-weight:700; text-align:right; color:#2563eb;">${fmt(s.mean)}</div>
          </div>
        `).join('')}
      </div>

      ${criticalDomains.length > 0 ? `
      <div class="sum-box orange" style="margin-top:12px;">
        <div style="font-size:11px; font-weight:700; color:#92400e; margin-bottom:4px;">Critical Attention Areas</div>
        <p style="font-size:10px; color:#334155; margin:0 0 6px; line-height:1.5;">The following domains have more than 30% of participants in Below Average or Low Average bands:</p>
        <ul style="margin:0; padding-left:16px; font-size:10px; color:#334155;">
          ${criticalDomains.map(s => `<li><strong>${s.label}</strong> — ${s.belowPct.toFixed(0)}% at risk (Mean STEN: ${fmt(s.mean)})</li>`).join('')}
        </ul>
      </div>` : `
      <div class="sum-box green" style="margin-top:12px;">
        <div style="font-size:11px; font-weight:700; color:#166534; margin-bottom:4px;">No Critical Areas</div>
        <p style="font-size:10px; color:#334155; margin:0;">All domains have less than 30% of participants in at-risk bands. The batch shows generally healthy cognitive performance.</p>
      </div>`}

      ${pageFooter(6, totalPages, 'Batch Report')}
    </div>
  `;

  // Page 7: Individual Position Summary
  const domMeans = domEntries.map(([k]) => ({ key: k, mean: domStats[k].mean }));

  pages += `
    <div class="page">
      ${pageHeader('Individual Position Summary', 7, 'Batch Cognitive Report', '#2563eb')}
      <p style="font-size:9px; color:#64748b; margin:0 0 8px;">Each participant's STEN per domain. <span style="color:#198038;">Green</span> = above batch mean, <span style="color:#da1e28;">Red</span> = below batch mean.</p>
      <table style="width:100%; border-collapse:collapse; font-size:8px;">
        <thead>
          <tr style="background:#f8fafc; border-bottom:2px solid #e2e8f0;">
            <th style="padding:3px; text-align:left; color:#64748b;">Name</th>
            <th style="padding:3px; text-align:center; color:#64748b;">Overall</th>
            ${domEntries.map(([, d]) => `<th style="padding:3px; text-align:center; color:#64748b; font-size:7px;">${d.label.split(' ')[0]}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${overallSorted.map(p => `
            <tr style="border-bottom:1px solid #f1f5f9;">
              <td style="padding:2px 3px; font-weight:600; color:#1e293b; max-width:90px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${p.name}</td>
              <td style="padding:2px 3px; text-align:center; font-weight:700; color:#2563eb;">${p.overallCognitiveSten || '-'}</td>
              ${domEntries.map(([k], di) => {
                const v = p.cognitiveSten?.[k];
                const aboveMean = v >= domMeans[di].mean;
                return `<td style="padding:2px 3px; text-align:center; font-weight:600; color:${v ? (aboveMean ? '#198038' : '#da1e28') : '#94a3b8'};">${v || '-'}</td>`;
              }).join('')}
            </tr>
          `).join('')}
          <tr style="border-top:2px solid #e2e8f0; background:#f8fafc;">
            <td style="padding:3px; font-weight:700; color:#64748b; font-size:8px;">Batch Mean</td>
            <td style="padding:3px; text-align:center; font-weight:700; color:#2563eb;">${fmt(mean(pAll.map(p => p.overallCognitiveSten || 0)))}</td>
            ${domEntries.map(([k]) => `<td style="padding:3px; text-align:center; font-weight:700; color:#64748b;">${fmt(domStats[k].mean)}</td>`).join('')}
          </tr>
        </tbody>
      </table>
      ${pageFooter(7, totalPages, 'Batch Report')}
    </div>
  `;

  return pages;
}
