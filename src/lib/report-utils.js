import { getClassification } from '@/lib/data-processor';
import { BAND_COLORS, DEFAULT_BAND_CFG } from '@/data/game-config';

// ── Formatting ──

export function fmt(v, decimals = 1) {
  if (v === undefined || v === null || isNaN(v)) return 'N/A';
  return Number(v).toFixed(decimals);
}

export function pct(v) {
  if (v === undefined || v === null || isNaN(v)) return 'N/A';
  return `${Math.round(v)}th`;
}

export function classify(percentile, bandCfg = DEFAULT_BAND_CFG) {
  return getClassification(percentile, bandCfg);
}

// ── Badge HTML ──

export function badgeHtml(label, color) {
  return `<span class="bd" style="background:${color}">${label}</span>`;
}

export function stenBadge(sten) {
  const colors = ['', '#da1e28', '#da1e28', '#8a3800', '#b28600', '#b28600', '#b28600', '#198038', '#198038', '#0f62fe', '#0f62fe'];
  return `<span class="bd" style="background:${colors[sten] || '#94a3b8'}">${sten}</span>`;
}

// ── STEN Bar Visualization ──

export function stenBarHtml(stenValue, maxSten = 10) {
  const colors = ['#da1e28', '#da1e28', '#8a3800', '#b28600', '#b28600', '#b28600', '#198038', '#198038', '#0f62fe', '#0f62fe'];
  let html = '<div class="sten">';
  for (let i = 1; i <= maxSten; i++) {
    const active = i <= stenValue;
    html += `<div class="sten-seg ${active ? 'active' : ''}" style="background:${active ? colors[i - 1] : '#e2e8f0'}">${i}</div>`;
  }
  html += '</div>';
  return html;
}

// ── Bell Curve SVG ──

export function bellCurveSVG(percentile, width = 320, height = 120) {
  const padding = 20;
  const curveW = width - padding * 2;
  const curveH = height - 40;

  // Generate normal distribution path
  const points = [];
  for (let x = 0; x <= 100; x += 0.5) {
    const z = (x - 50) / 16.67;
    const y = Math.exp(-0.5 * z * z) / (16.67 * Math.sqrt(2 * Math.PI));
    points.push({ x, y });
  }
  const maxY = Math.max(...points.map(p => p.y));

  const toSVGX = (x) => padding + (x / 100) * curveW;
  const toSVGY = (y) => height - 30 - (y / maxY) * curveH;

  // Curve path
  const curvePath = points.map((p, i) =>
    `${i === 0 ? 'M' : 'L'}${toSVGX(p.x).toFixed(1)},${toSVGY(p.y).toFixed(1)}`
  ).join(' ');

  // Shaded area up to percentile
  const shadePoints = points.filter(p => p.x <= percentile);
  const shadePath = shadePoints.map((p, i) =>
    `${i === 0 ? 'M' : 'L'}${toSVGX(p.x).toFixed(1)},${toSVGY(p.y).toFixed(1)}`
  ).join(' ');
  const shadeClose = `L${toSVGX(percentile).toFixed(1)},${toSVGY(0).toFixed(1)} L${toSVGX(0).toFixed(1)},${toSVGY(0).toFixed(1)} Z`;

  const cls = classify(percentile);
  const markerX = toSVGX(percentile);

  // Band cutoff markers
  const cutoffs = [9, 24, 74, 90];

  return `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <!-- Grid -->
      <line x1="${padding}" y1="${height - 30}" x2="${width - padding}" y2="${height - 30}" stroke="#e2e8f0" stroke-width="1"/>

      <!-- Shaded area -->
      <path d="${shadePath} ${shadeClose}" fill="${cls.color}" opacity="0.15"/>

      <!-- Curve -->
      <path d="${curvePath}" fill="none" stroke="#64748b" stroke-width="1.5"/>

      <!-- Cutoff markers -->
      ${cutoffs.map(c => `<line x1="${toSVGX(c).toFixed(1)}" y1="${height - 30}" x2="${toSVGX(c).toFixed(1)}" y2="${toSVGY(0.001).toFixed(1)}" stroke="#cbd5e1" stroke-width="0.5" stroke-dasharray="3,3"/>`).join('')}

      <!-- Percentile marker -->
      <line x1="${markerX.toFixed(1)}" y1="${height - 30}" x2="${markerX.toFixed(1)}" y2="${toSVGY(maxY * 0.95).toFixed(1)}" stroke="${cls.color}" stroke-width="2"/>
      <circle cx="${markerX.toFixed(1)}" cy="${toSVGY(maxY * 0.95).toFixed(1)}" r="4" fill="${cls.color}"/>

      <!-- Labels -->
      <text x="${markerX.toFixed(1)}" y="${toSVGY(maxY * 0.95).toFixed(1) - 8}" text-anchor="middle" font-size="10" font-weight="700" fill="${cls.color}">${Math.round(percentile)}th</text>
      ${cutoffs.map(c => `<text x="${toSVGX(c).toFixed(1)}" y="${height - 18}" text-anchor="middle" font-size="8" fill="#94a3b8">${c}</text>`).join('')}
      <text x="${toSVGX(50).toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="8" fill="#94a3b8">Percentile</text>
    </svg>
  `;
}

// ── Score Scale Bar ──

export function scoreScaleBar(percentile) {
  const cls = classify(percentile);
  return `
    <div style="position:relative; height:8px; background:linear-gradient(to right, #da1e28, #8a3800, #b28600, #198038, #0f62fe); border-radius:4px; margin:8px 0;">
      <div style="position:absolute; left:${Math.min(98, Math.max(2, percentile))}%; top:-4px; width:12px; height:16px; background:${cls.color}; border:2px solid white; border-radius:3px; transform:translateX(-50%); box-shadow:0 1px 3px rgba(0,0,0,0.2);"></div>
    </div>
  `;
}

// ── Domain Row ──

export function domainRow(label, sublabel, percentile, color, stenValue) {
  const cls = classify(percentile);
  const barWidth = Math.min(100, Math.max(2, percentile));
  return `
    <div style="display:flex; align-items:center; gap:12px; padding:8px 0; border-bottom:1px solid #f1f5f9;">
      <div style="width:160px;">
        <div style="font-weight:600; font-size:12px; color:#1e293b;">${label}</div>
        ${sublabel ? `<div style="font-size:10px; color:#94a3b8;">${sublabel}</div>` : ''}
      </div>
      <div style="flex:1; height:8px; background:#f1f5f9; border-radius:4px; overflow:hidden;">
        <div style="width:${barWidth}%; height:100%; background:${color || cls.color}; border-radius:4px; transition:width 0.5s;"></div>
      </div>
      <div style="width:44px; text-align:center;">
        ${stenBadge(stenValue)}
      </div>
      <div style="width:80px; text-align:right;">
        ${badgeHtml(cls.label, cls.color)}
      </div>
    </div>
  `;
}

// ── Page Structure ──

export function pageHeader(title, pageNum, reportTitle, color = '#6366f1') {
  return `
    <div class="hdr" style="background:linear-gradient(135deg, ${color}, ${adjustColor(color, 30)});">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span>${title}</span>
        <span style="font-size:11px; opacity:0.8;">${reportTitle || ''}</span>
      </div>
    </div>
  `;
}

export function pageFooter(pageNum, totalPages, name) {
  return `
    <div style="position:absolute; bottom:16px; left:48px; right:48px; display:flex; justify-content:space-between; font-size:9px; color:#94a3b8; border-top:1px solid #f1f5f9; padding-top:8px;">
      <span>${name || ''}</span>
      <span>Page ${pageNum} of ${totalPages}</span>
      <span>GBA Report Studio v2.0</span>
    </div>
  `;
}

// ── Cover Page ──

export function coverPage({ title, subtitle, participantName, participantId, date, overallSten, overallLabel, color, logoSrc, secondLogoSrc, qualified }) {
  const baseColor = color || '#27385c';
  const accentColor = adjustColor(baseColor, 50);
  const dateStr = date || new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });

  // Geometric SVG pattern
  const geometricPattern = `
    <svg width="794" height="1123" viewBox="0 0 794 1123" xmlns="http://www.w3.org/2000/svg" style="position:absolute;inset:0;z-index:0;">
      <!-- Large decorative circles -->
      <circle cx="680" cy="200" r="300" fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="1"/>
      <circle cx="680" cy="200" r="220" fill="none" stroke="rgba(255,255,255,0.03)" stroke-width="1"/>
      <circle cx="680" cy="200" r="140" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
      <!-- Bottom left accent -->
      <circle cx="100" cy="950" r="200" fill="none" stroke="rgba(255,255,255,0.03)" stroke-width="1"/>
      <circle cx="100" cy="950" r="120" fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="1"/>
      <!-- Dot grid -->
      ${Array.from({length: 8}, (_, row) =>
        Array.from({length: 5}, (_, col) =>
          `<circle cx="${580 + col * 20}" cy="${500 + row * 20}" r="1.5" fill="rgba(255,255,255,0.08)"/>`
        ).join('')
      ).join('')}
      <!-- Diagonal accent lines -->
      <line x1="0" y1="400" x2="200" y2="200" stroke="rgba(255,255,255,0.03)" stroke-width="60"/>
      <line x1="0" y1="500" x2="300" y2="200" stroke="rgba(255,255,255,0.02)" stroke-width="40"/>
      <!-- Abstract triangle -->
      <polygon points="650,850 750,1050 550,1050" fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="1"/>
      <polygon points="660,870 730,1020 590,1020" fill="none" stroke="rgba(255,255,255,0.03)" stroke-width="1"/>
    </svg>
  `;

  return `
    <div class="page cover-page" style="background:linear-gradient(160deg, ${baseColor} 0%, ${adjustColor(baseColor, 15)} 40%, ${accentColor} 100%); color:white; text-align:left; position:relative;">
      ${geometricPattern}

      <!-- Accent bar at top -->
      <div style="position:absolute; top:0; left:0; right:0; height:4px; background:linear-gradient(90deg, ${accentColor}, rgba(255,255,255,0.3), ${accentColor});"></div>

      <div style="position:relative; z-index:1; padding:60px 56px; height:100%; display:flex; flex-direction:column; justify-content:space-between;">
        <!-- Top: Logo row -->
        <div style="display:flex; align-items:center; justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:16px;">
            ${logoSrc ? `<img src="${logoSrc}" style="height:38px; filter:brightness(0) invert(1);" alt="Logo"/>` : ''}
            <div style="width:1px; height:28px; background:rgba(255,255,255,0.2);"></div>
            <div style="font-size:11px; font-weight:600; opacity:0.6; letter-spacing:2px; text-transform:uppercase;">Assessment Report</div>
          </div>
          ${secondLogoSrc ? `<img src="${secondLogoSrc}" style="height:32px; filter:brightness(0) invert(1);" alt="Logo"/>` : ''}
          ${qualified === true ? `<div style="background:rgba(25,128,56,0.25); border:1px solid rgba(25,128,56,0.5); border-radius:8px; padding:4px 14px; font-size:11px; font-weight:800; letter-spacing:1px;">\u2713 QUALIFIED</div>` :
            qualified === false ? `<div style="background:rgba(218,30,40,0.25); border:1px solid rgba(218,30,40,0.5); border-radius:8px; padding:4px 14px; font-size:11px; font-weight:800; letter-spacing:1px;">\u2717 NOT QUALIFIED</div>` : ''}
        </div>

        <!-- Middle: Main content -->
        <div style="flex:1; display:flex; flex-direction:column; justify-content:center; padding:40px 0;">
          <!-- Report type label -->
          <div style="display:inline-flex; align-items:center; gap:8px; margin-bottom:24px;">
            <div style="width:40px; height:2px; background:rgba(255,255,255,0.5);"></div>
            <span style="font-size:11px; font-weight:700; letter-spacing:3px; text-transform:uppercase; opacity:0.7;">Game-Based Assessment</span>
          </div>

          <!-- Title -->
          <h1 style="font-size:38px; font-weight:800; margin:0 0 12px; letter-spacing:-1px; line-height:1.1;">${title}</h1>
          <p style="font-size:15px; opacity:0.65; margin:0 0 48px; font-weight:400; max-width:480px;">${subtitle || 'Comprehensive Assessment Report'}</p>

          <!-- Score + Participant card -->
          <div style="display:flex; gap:20px; align-items:stretch;">
            ${overallSten !== undefined ? `
            <!-- Score card -->
            <div style="background:rgba(255,255,255,0.08); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.12); border-radius:16px; padding:28px 32px; min-width:160px; text-align:center;">
              <div style="font-size:52px; font-weight:800; line-height:1; letter-spacing:-2px;">${overallSten}</div>
              <div style="font-size:10px; opacity:0.6; margin-top:6px; text-transform:uppercase; letter-spacing:1px;">Overall STEN</div>
              ${overallLabel ? `<div style="margin-top:10px; padding:3px 14px; background:rgba(255,255,255,0.15); border-radius:20px; font-size:11px; font-weight:600; display:inline-block;">${overallLabel}</div>` : ''}
            </div>
            ` : ''}

            <!-- Participant info card -->
            <div style="background:rgba(255,255,255,0.06); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.1); border-radius:16px; padding:28px 32px; flex:1;">
              <div style="font-size:11px; text-transform:uppercase; letter-spacing:1.5px; opacity:0.5; margin-bottom:12px; font-weight:600;">Participant</div>
              <div style="font-size:26px; font-weight:700; letter-spacing:-0.5px;">${participantName || ''}</div>
              ${participantId ? `
              <div style="display:flex; align-items:center; gap:8px; margin-top:10px;">
                <div style="width:6px; height:6px; border-radius:50%; background:rgba(255,255,255,0.3);"></div>
                <span style="font-size:12px; opacity:0.6;">ID: ${participantId}</span>
              </div>` : ''}
              <div style="display:flex; align-items:center; gap:8px; margin-top:6px;">
                <div style="width:6px; height:6px; border-radius:50%; background:rgba(255,255,255,0.3);"></div>
                <span style="font-size:12px; opacity:0.6;">${dateStr}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom: Footer -->
        <div style="display:flex; justify-content:space-between; align-items:flex-end; border-top:1px solid rgba(255,255,255,0.08); padding-top:16px;">
          <div>
            <div style="font-size:9px; opacity:0.35; text-transform:uppercase; letter-spacing:1px;">Confidential</div>
            <div style="font-size:8px; opacity:0.3; margin-top:2px;">This report is intended solely for authorized personnel within the commissioning organization.</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:9px; opacity:0.35;">Powered by</div>
            <div style="font-size:10px; font-weight:700; opacity:0.5;">Level Up GBA Platform</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ── Radar Chart Config (for Chart.js canvas) ──

export function radarChartConfig(labels, participantData, batchAvgData, participantName = 'You', maxVal = 10) {
  return JSON.stringify({
    type: 'radar',
    data: {
      labels,
      datasets: [
        {
          label: participantName,
          data: participantData,
          borderColor: '#6366f1',
          backgroundColor: 'rgba(99,102,241,0.15)',
          borderWidth: 2,
          pointRadius: 4,
          pointBackgroundColor: '#6366f1',
        },
        {
          label: 'Batch Average',
          data: batchAvgData,
          borderColor: '#94a3b8',
          backgroundColor: 'rgba(148,163,184,0.08)',
          borderWidth: 1.5,
          borderDash: [4, 4],
          pointRadius: 3,
          pointBackgroundColor: '#94a3b8',
        },
      ],
    },
    options: {
      responsive: false,
      scales: {
        r: {
          min: 0,
          max: maxVal,
          ticks: { stepSize: 2, font: { size: 9 }, backdropColor: 'transparent' },
          pointLabels: { font: { size: 10, weight: '600' } },
          grid: { color: 'rgba(0,0,0,0.06)' },
        },
      },
      plugins: {
        legend: { position: 'bottom', labels: { font: { size: 10 }, usePointStyle: true, pointStyle: 'circle' } },
      },
    },
  });
}

// ── Batch Comparison Table ──

export function comparisonTableHtml(domains, participantStens, batchNorms, domainConfigs) {
  let rows = '';
  const gaps = [];

  for (const [key, config] of Object.entries(domainConfigs)) {
    const yourSten = participantStens[key];
    const norm = batchNorms[key];
    if (yourSten === undefined || !norm) continue;

    const gap = +(yourSten - norm.mean).toFixed(1);
    gaps.push({ key, label: config.label, gap, yourSten, batchAvg: norm.mean, batchSD: norm.sd });

    const gapColor = gap > 0 ? '#198038' : gap < -1 ? '#da1e28' : gap < 0 ? '#b28600' : '#64748b';
    const posLabel = gap > 0.5 ? 'Above Average' : gap < -0.5 ? 'Below Average' : 'Average';
    const posBg = gap > 0.5 ? '#f0fdf4' : gap < -0.5 ? '#fef2f2' : '#f8fafc';

    rows += `
      <tr style="border-bottom:1px solid #f1f5f9;">
        <td style="padding:8px 12px; font-weight:600; font-size:12px; color:#1e293b;">${config.label}</td>
        <td style="padding:8px 12px; text-align:center;">${stenBadge(yourSten)}</td>
        <td style="padding:8px 12px; text-align:center; font-size:12px; color:#64748b;">${norm.mean.toFixed(1)}</td>
        <td style="padding:8px 12px; text-align:center; font-size:12px; color:#94a3b8;">${norm.sd.toFixed(1)}</td>
        <td style="padding:8px 12px; text-align:center; font-weight:700; font-size:12px; color:${gapColor};">${gap > 0 ? '+' : ''}${gap}</td>
        <td style="padding:8px 12px; text-align:center;">
          <span style="font-size:10px; padding:2px 8px; border-radius:10px; background:${posBg}; color:${gapColor}; font-weight:600;">${posLabel}</span>
        </td>
      </tr>
    `;
  }

  return { tableHtml: `
    <table style="width:100%; border-collapse:collapse; font-size:12px;">
      <thead>
        <tr style="background:#f8fafc; border-bottom:2px solid #e2e8f0;">
          <th style="padding:8px 12px; text-align:left; font-weight:700; color:#64748b;">Domain</th>
          <th style="padding:8px 12px; text-align:center; font-weight:700; color:#64748b;">Your STEN</th>
          <th style="padding:8px 12px; text-align:center; font-weight:700; color:#64748b;">Batch Avg</th>
          <th style="padding:8px 12px; text-align:center; font-weight:700; color:#64748b;">SD</th>
          <th style="padding:8px 12px; text-align:center; font-weight:700; color:#64748b;">Gap</th>
          <th style="padding:8px 12px; text-align:center; font-weight:700; color:#64748b;">Position</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `, gaps };
}

// ── Gap Recommendations ──

export function gapRecommendationsHtml(gaps, domainRecommendations = {}) {
  const critical = gaps.filter(g => g.gap < -1).sort((a, b) => a.gap - b.gap);
  const moderate = gaps.filter(g => g.gap >= -1 && g.gap < 0).sort((a, b) => a.gap - b.gap);
  const strengths = gaps.filter(g => g.gap >= 0).sort((a, b) => b.gap - a.gap);

  let html = '';

  if (critical.length > 0) {
    html += `
      <div class="sum-box red" style="margin-bottom:16px;">
        <h4 style="font-size:13px; font-weight:700; color:#da1e28; margin:0 0 8px;">⚠ Critical Gaps (> 1 STEN below batch)</h4>
        <ul class="dv" style="margin:0; padding-left:16px;">
          ${critical.map(g => `<li><strong>${g.label}</strong> — Gap: ${g.gap.toFixed(1)} (Your: ${g.yourSten}, Avg: ${g.batchAvg.toFixed(1)}). ${domainRecommendations[g.key]?.critical || 'Requires focused development intervention.'}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  if (moderate.length > 0) {
    html += `
      <div class="sum-box orange" style="margin-bottom:16px;">
        <h4 style="font-size:13px; font-weight:700; color:#b28600; margin:0 0 8px;">📋 Moderate Gaps (Slightly below average)</h4>
        <ul class="dv" style="margin:0; padding-left:16px;">
          ${moderate.map(g => `<li><strong>${g.label}</strong> — Gap: ${g.gap.toFixed(1)}. ${domainRecommendations[g.key]?.moderate || 'Monitor and provide supportive resources.'}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  if (strengths.length > 0) {
    html += `
      <div class="sum-box green" style="margin-bottom:16px;">
        <h4 style="font-size:13px; font-weight:700; color:#198038; margin:0 0 8px;">✓ Strengths (Above batch average)</h4>
        <ul class="str" style="margin:0; padding-left:16px;">
          ${strengths.map(g => `<li><strong>${g.label}</strong> — Gap: +${g.gap.toFixed(1)}. ${domainRecommendations[g.key]?.strength || 'Leverage this strength in team assignments and leadership opportunities.'}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  // Development plan
  html += `
    <div class="cd" style="margin-top:16px;">
      <h4 style="font-size:13px; font-weight:700; color:#1e293b; margin:0 0 12px;">Development Plan</h4>
      <div class="g2">
        <div style="padding:12px; background:#fef3c7; border-radius:8px;">
          <div style="font-size:11px; font-weight:700; color:#92400e; margin-bottom:6px;">Short-term (0–3 months)</div>
          <ul style="margin:0; padding-left:14px; font-size:11px; color:#78350f;">
            ${critical.length > 0 ? critical.map(g => `<li>Focus on ${g.label} improvement through targeted exercises</li>`).join('') : '<li>Maintain current performance levels</li>'}
            ${moderate.length > 0 ? `<li>Monitor ${moderate.map(g => g.label).join(', ')}</li>` : ''}
          </ul>
        </div>
        <div style="padding:12px; background:#dbeafe; border-radius:8px;">
          <div style="font-size:11px; font-weight:700; color:#1e40af; margin-bottom:6px;">Medium-term (3–12 months)</div>
          <ul style="margin:0; padding-left:14px; font-size:11px; color:#1e3a5f;">
            <li>Sustained development in identified gap areas</li>
            ${strengths.length > 0 ? `<li>Leverage strengths: ${strengths.slice(0, 2).map(g => g.label).join(', ')}</li>` : ''}
            <li>Re-assess after intervention period</li>
          </ul>
        </div>
      </div>
    </div>
  `;

  return html;
}

// ── Donut/Pie Chart Config (for Chart.js canvas) ──

export function donutChartConfig(labels, data, colors, title = '') {
  return JSON.stringify({
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: colors,
        borderWidth: 2,
        borderColor: '#ffffff',
        hoverOffset: 8,
      }],
    },
    options: {
      responsive: false,
      cutout: '55%',
      plugins: {
        legend: { position: 'right', labels: { font: { size: 11, weight: '600' }, padding: 12, usePointStyle: true, pointStyle: 'circle' } },
        title: title ? { display: true, text: title, font: { size: 13, weight: '700' } } : { display: false },
      },
    },
  });
}

// ── SVG Donut Chart (for print-safe rendering without Canvas) ──

export function svgDonutChart(segments, size = 200, innerRadius = 60) {
  const outerRadius = size / 2 - 10;
  const cx = size / 2;
  const cy = size / 2;
  let currentAngle = -Math.PI / 2;
  const total = segments.reduce((a, b) => a + b.value, 0);

  let paths = '';
  let legends = '';

  segments.forEach((seg, i) => {
    if (seg.value === 0) return;
    const angle = (seg.value / total) * Math.PI * 2;
    const endAngle = currentAngle + angle;

    const x1Outer = cx + outerRadius * Math.cos(currentAngle);
    const y1Outer = cy + outerRadius * Math.sin(currentAngle);
    const x2Outer = cx + outerRadius * Math.cos(endAngle);
    const y2Outer = cy + outerRadius * Math.sin(endAngle);
    const x1Inner = cx + innerRadius * Math.cos(endAngle);
    const y1Inner = cy + innerRadius * Math.sin(endAngle);
    const x2Inner = cx + innerRadius * Math.cos(currentAngle);
    const y2Inner = cy + innerRadius * Math.sin(currentAngle);

    const largeArc = angle > Math.PI ? 1 : 0;

    paths += `<path d="M${x1Outer},${y1Outer} A${outerRadius},${outerRadius} 0 ${largeArc} 1 ${x2Outer},${y2Outer} L${x1Inner},${y1Inner} A${innerRadius},${innerRadius} 0 ${largeArc} 0 ${x2Inner},${y2Inner} Z" fill="${seg.color}" stroke="white" stroke-width="2"/>`;

    // Legend item
    const pctVal = ((seg.value / total) * 100).toFixed(0);
    legends += `
      <div style="display:flex; align-items:center; gap:6px; margin-bottom:4px;">
        <span style="width:10px; height:10px; border-radius:50%; background:${seg.color}; flex-shrink:0;"></span>
        <span style="font-size:11px; color:#1e293b; font-weight:600;">${seg.label}</span>
        <span style="font-size:10px; color:#64748b; margin-left:auto;">${seg.value} (${pctVal}%)</span>
      </div>
    `;

    currentAngle = endAngle;
  });

  // Center text
  const centerText = `<text x="${cx}" y="${cx - 6}" text-anchor="middle" font-size="20" font-weight="800" fill="#1e293b">${total}</text><text x="${cx}" y="${cx + 12}" text-anchor="middle" font-size="10" fill="#64748b">Total</text>`;

  return `
    <div style="display:flex; align-items:center; gap:24px;">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${paths}${centerText}</svg>
      <div>${legends}</div>
    </div>
  `;
}

// ── Bar Chart Config (for Chart.js canvas) ──

export function barChartConfig(labels, datasets, title = '', horizontal = false) {
  return JSON.stringify({
    type: horizontal ? 'bar' : 'bar',
    data: { labels, datasets },
    options: {
      responsive: false,
      indexAxis: horizontal ? 'y' : 'x',
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: 10 } } },
        y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' }, ticks: { font: { size: 10 } } },
      },
      plugins: {
        legend: { position: 'bottom', labels: { font: { size: 10 }, usePointStyle: true } },
        title: title ? { display: true, text: title, font: { size: 12, weight: '700' } } : { display: false },
      },
    },
  });
}

// ── Helpers ──

// ── Cutoff Result Page ──
export function cutoffResultPage(evaluation, cutoff, participantName, reportColor = '#2563eb') {
  if (!cutoff?.applied || !evaluation || evaluation.qualified === null) return '';

  const qualified = evaluation.qualified;
  const failures = evaluation.failures || [];

  // Parse cutoff config into display items
  const criteria = [];
  if (cutoff.cogMin > 0) {
    criteria.push({
      label: 'Overall Cognitive',
      requirement: `≥ ${cutoff.cogMin}th percentile`,
      type: 'overall',
    });
  }
  if (cutoff.neuroMin > 0) {
    criteria.push({
      label: 'Overall Neuro',
      requirement: `≥ ${cutoff.neuroMin}th percentile`,
      type: 'overall',
    });
  }
  if (cutoff.domainMins) {
    for (const [key, band] of Object.entries(cutoff.domainMins)) {
      if (!band) continue;
      criteria.push({
        label: key,
        requirement: `Min band: ${band}`,
        type: 'domain',
      });
    }
  }

  // Map failures to a Set of failure labels for quick lookup

  const passCount = criteria.length - failures.length;

  return `
    <div class="page">
      <div style="padding:12px 20px; border-radius:8px; background:${reportColor}; color:white; font-weight:700; font-size:16px; margin-bottom:20px;">
        Cutoff Evaluation Result
      </div>

      <!-- Verdict Banner -->
      <div style="padding:24px 28px; border-radius:14px; background:${qualified ? '#f0fdf4' : '#fef2f2'}; border:2px solid ${qualified ? '#86efac' : '#fca5a5'}; margin-bottom:20px; display:flex; align-items:center; gap:20px;">
        <div style="font-size:52px; line-height:1;">${qualified ? '✅' : '❌'}</div>
        <div>
          <div style="font-size:22px; font-weight:800; color:${qualified ? '#166534' : '#991b1b'}; margin-bottom:4px;">
            ${qualified ? 'QUALIFIED' : 'NOT QUALIFIED'}
          </div>
          <div style="font-size:12px; color:${qualified ? '#166534' : '#991b1b'}; font-weight:600;">
            ${participantName} — ${qualified
              ? `Memenuhi semua kriteria seleksi (${passCount}/${criteria.length} passed)`
              : `Tidak memenuhi ${failures.length} dari ${criteria.length} kriteria seleksi`}
          </div>
          <div style="font-size:10px; color:#64748b; margin-top:4px;">
            Logika evaluasi: <strong>${cutoff.logic || 'AND'}</strong> —
            ${(cutoff.logic || 'AND') === 'AND' ? 'Semua kriteria harus dipenuhi.' : 'Minimal satu kriteria cukup.'}
          </div>
        </div>
      </div>

      <!-- Score Summary Row -->
      <div class="g3" style="margin-bottom:20px;">
        <div class="cd" style="text-align:center; border-top:3px solid ${reportColor};">
          <div style="font-size:11px; color:#64748b; margin-bottom:4px;">Kriteria Diterapkan</div>
          <div style="font-size:28px; font-weight:800; color:${reportColor};">${criteria.length}</div>
        </div>
        <div class="cd" style="text-align:center; border-top:3px solid #198038;">
          <div style="font-size:11px; color:#64748b; margin-bottom:4px;">Kriteria Terpenuhi</div>
          <div style="font-size:28px; font-weight:800; color:#198038;">${passCount}</div>
        </div>
        <div class="cd" style="text-align:center; border-top:3px solid ${failures.length > 0 ? '#da1e28' : '#198038'};">
          <div style="font-size:11px; color:#64748b; margin-bottom:4px;">Kriteria Tidak Terpenuhi</div>
          <div style="font-size:28px; font-weight:800; color:${failures.length > 0 ? '#da1e28' : '#198038'};">${failures.length}</div>
        </div>
      </div>

      <!-- Failure Details -->
      ${failures.length > 0 ? `
      <div class="sum-box red" style="margin-bottom:20px;">
        <h4 style="font-size:12px; font-weight:700; color:#991b1b; margin:0 0 10px;">Kriteria Tidak Terpenuhi</h4>
        <table style="width:100%; border-collapse:collapse; font-size:11px;">
          <tbody>
            ${failures.map(f => `
              <tr style="border-bottom:1px solid #fecaca;">
                <td style="padding:6px 4px; color:#991b1b; font-size:14px; width:24px;">✗</td>
                <td style="padding:6px 4px; font-weight:600; color:#1e293b;">${f}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>` : `
      <div class="sum-box green" style="margin-bottom:20px;">
        <h4 style="font-size:12px; font-weight:700; color:#166534; margin:0 0 6px;">Semua Kriteria Terpenuhi</h4>
        <p style="font-size:11px; color:#166534; margin:0;">Peserta memenuhi seluruh kriteria yang telah ditetapkan.</p>
      </div>`}

      <!-- Full Criteria Checklist -->
      ${criteria.length > 0 ? `
      <div class="cd" style="margin-bottom:20px;">
        <h4 style="font-size:12px; font-weight:700; color:#1e293b; margin:0 0 10px;">Detail Semua Kriteria Seleksi</h4>
        <table style="width:100%; border-collapse:collapse; font-size:11px;">
          <thead>
            <tr style="background:#f8fafc; border-bottom:2px solid #e2e8f0;">
              <th style="padding:6px 8px; text-align:left; color:#64748b; width:40px;">Status</th>
              <th style="padding:6px 8px; text-align:left; color:#64748b;">Kriteria</th>
              <th style="padding:6px 8px; text-align:left; color:#64748b;">Syarat Minimum</th>
            </tr>
          </thead>
          <tbody>
            ${criteria.map(c => {
              const failed = failures.some(f => f.toLowerCase().includes(c.label.toLowerCase()));
              return `
              <tr style="border-bottom:1px solid #f1f5f9;">
                <td style="padding:6px 8px; text-align:center; font-size:16px;">${failed ? '❌' : '✅'}</td>
                <td style="padding:6px 8px; font-weight:600; color:#1e293b;">${c.label}</td>
                <td style="padding:6px 8px; color:#64748b;">${c.requirement}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>` : ''}

      <!-- Disclaimer -->
      <div style="background:#f8fafc; border-radius:8px; padding:12px 16px;">
        <p style="font-size:9.5px; color:#64748b; line-height:1.6; margin:0;">
          <strong>Catatan:</strong> Hasil evaluasi cutoff ini didasarkan pada kriteria yang ditetapkan oleh penyelenggara asesmen dan bersifat objektif berdasarkan data skor.
          Keputusan final tetap menjadi wewenang penyelenggara/assessor yang dapat mempertimbangkan faktor-faktor kontekstual lainnya.
          Laporan ini tidak merupakan keputusan akhir seleksi.
        </p>
      </div>

      <div style="position:absolute; bottom:16px; left:48px; right:48px; display:flex; justify-content:space-between; font-size:9px; color:#94a3b8; border-top:1px solid #f1f5f9; padding-top:8px;">
        <span>${participantName}</span>
        <span>Cutoff Evaluation</span>
        <span>GBA Report Studio v2.0</span>
      </div>
    </div>
  `;
}

function adjustColor(hex, amount) {
  hex = hex.replace('#', '');
  const r = Math.min(255, Math.max(0, parseInt(hex.substr(0, 2), 16) + amount));
  const g = Math.min(255, Math.max(0, parseInt(hex.substr(2, 2), 16) + amount));
  const b = Math.min(255, Math.max(0, parseInt(hex.substr(4, 2), 16) + amount));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}
