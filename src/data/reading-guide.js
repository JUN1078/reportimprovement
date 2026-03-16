// "How to Read This Report" guide page — inserted after cover, before demographics
// Explains STEN scores, percentiles, bands, bell curve, and radar charts

export const READING_GUIDE_HTML = `
<div class="page" style="font-size:12px; line-height:1.6;">
  <div class="hdr" style="background:linear-gradient(135deg, #334155, #475569);">
    <div style="display:flex; justify-content:space-between; align-items:center;">
      <span>How to Read This Report</span>
      <span style="font-size:11px; opacity:0.8;">Guide</span>
    </div>
  </div>

  <p style="font-size:11px; color:#64748b; margin-bottom:16px;">
    This guide explains the scoring system and visual elements used throughout this report. Understanding these will help you
    interpret the results accurately.
  </p>

  <!-- Percentile -->
  <div style="display:flex; gap:16px; margin-bottom:14px;">
    <div style="width:48px; height:48px; border-radius:10px; background:#eff6ff; display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0;">📊</div>
    <div style="flex:1;">
      <div style="font-size:13px; font-weight:700; color:#1e293b; margin-bottom:2px;">Percentile Score</div>
      <p style="margin:0; font-size:11px; color:#475569;">
        A percentile indicates the percentage of participants who scored <strong>at or below</strong> a given score.
        For example, a percentile of <strong>75</strong> means the individual scored higher than 75% of the comparison group.
        We use the <strong>Capitani (1997) half-rank method</strong>: <em>(below + 0.5 × equal) / N × 100</em>, which provides a more accurate estimate than simple rank-based percentiles.
      </p>
    </div>
  </div>

  <!-- STEN -->
  <div style="display:flex; gap:16px; margin-bottom:14px;">
    <div style="width:48px; height:48px; border-radius:10px; background:#f5f3ff; display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0;">🎯</div>
    <div style="flex:1;">
      <div style="font-size:13px; font-weight:700; color:#1e293b; margin-bottom:2px;">STEN Score (Standard Ten)</div>
      <p style="margin:0; font-size:11px; color:#475569;">
        STEN is a <strong>1-10 scale</strong> derived from the percentile using the cumulative normal distribution.
        It normalizes scores so they can be compared across different tests and domains on a common scale.
      </p>
      <!-- STEN visual scale -->
      <div style="display:flex; gap:2px; height:24px; margin-top:8px; width:100%;">
        ${[1,2,3,4,5,6,7,8,9,10].map(s => {
          const colors = ['','#da1e28','#da1e28','#8a3800','#b28600','#b28600','#b28600','#198038','#198038','#0f62fe','#0f62fe'];
          return `<div style="flex:1; background:${colors[s]}; border-radius:3px; display:flex; align-items:center; justify-content:center; color:white; font-size:9px; font-weight:700;">${s}</div>`;
        }).join('')}
      </div>
      <div style="display:flex; justify-content:space-between; font-size:8px; color:#94a3b8; margin-top:2px;">
        <span>← Below Average</span>
        <span>Average →</span>
        <span>Superior →</span>
      </div>
    </div>
  </div>

  <!-- Band Classification -->
  <div style="display:flex; gap:16px; margin-bottom:14px;">
    <div style="width:48px; height:48px; border-radius:10px; background:#fef2f2; display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0;">🏷️</div>
    <div style="flex:1;">
      <div style="font-size:13px; font-weight:700; color:#1e293b; margin-bottom:2px;">Band Classification</div>
      <p style="margin:0 0 6px; font-size:11px; color:#475569;">
        Percentile scores are classified into five descriptive bands:
      </p>
      <table style="width:100%; border-collapse:collapse; font-size:10px;">
        <thead>
          <tr style="border-bottom:2px solid #e2e8f0;">
            <th style="text-align:left; padding:4px 6px; color:#64748b;">Band</th>
            <th style="text-align:center; padding:4px 6px; color:#64748b;">Percentile Range</th>
            <th style="text-align:left; padding:4px 6px; color:#64748b;">Interpretation</th>
          </tr>
        </thead>
        <tbody>
          <tr style="border-bottom:1px solid #f1f5f9;">
            <td style="padding:4px 6px;"><span style="display:inline-block; padding:1px 8px; border-radius:8px; background:#0f62fe; color:white; font-weight:600; font-size:9px;">Superior</span></td>
            <td style="padding:4px 6px; text-align:center; font-weight:600;">≥ 91st</td>
            <td style="padding:4px 6px; color:#475569;">Exceptional performance, well above the population norm</td>
          </tr>
          <tr style="border-bottom:1px solid #f1f5f9;">
            <td style="padding:4px 6px;"><span style="display:inline-block; padding:1px 8px; border-radius:8px; background:#198038; color:white; font-weight:600; font-size:9px;">High Average</span></td>
            <td style="padding:4px 6px; text-align:center; font-weight:600;">75th – 90th</td>
            <td style="padding:4px 6px; color:#475569;">Above typical performance, a notable strength</td>
          </tr>
          <tr style="border-bottom:1px solid #f1f5f9;">
            <td style="padding:4px 6px;"><span style="display:inline-block; padding:1px 8px; border-radius:8px; background:#b28600; color:white; font-weight:600; font-size:9px;">Average</span></td>
            <td style="padding:4px 6px; text-align:center; font-weight:600;">25th – 74th</td>
            <td style="padding:4px 6px; color:#475569;">Within the normal range, consistent with the majority</td>
          </tr>
          <tr style="border-bottom:1px solid #f1f5f9;">
            <td style="padding:4px 6px;"><span style="display:inline-block; padding:1px 8px; border-radius:8px; background:#8a3800; color:white; font-weight:600; font-size:9px;">Low Average</span></td>
            <td style="padding:4px 6px; text-align:center; font-weight:600;">10th – 24th</td>
            <td style="padding:4px 6px; color:#475569;">Slightly below typical, may benefit from targeted development</td>
          </tr>
          <tr>
            <td style="padding:4px 6px;"><span style="display:inline-block; padding:1px 8px; border-radius:8px; background:#da1e28; color:white; font-weight:600; font-size:9px;">Below Average</span></td>
            <td style="padding:4px 6px; text-align:center; font-weight:600;">< 10th</td>
            <td style="padding:4px 6px; color:#475569;">Significantly below the population norm, priority development area</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- Bell Curve -->
  <div style="display:flex; gap:16px; margin-bottom:14px;">
    <div style="width:48px; height:48px; border-radius:10px; background:#f0fdf4; display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0;">🔔</div>
    <div style="flex:1;">
      <div style="font-size:13px; font-weight:700; color:#1e293b; margin-bottom:2px;">Bell Curve (Normal Distribution)</div>
      <p style="margin:0; font-size:11px; color:#475569;">
        The bell curve shows where the individual's score falls within the population distribution.
        The colored marker indicates their position. Most people score near the center (Average band),
        with fewer at the extremes.
      </p>
    </div>
  </div>

  <!-- Radar Chart -->
  <div style="display:flex; gap:16px; margin-bottom:14px;">
    <div style="width:48px; height:48px; border-radius:10px; background:#fffbeb; display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0;">🕸️</div>
    <div style="flex:1;">
      <div style="font-size:13px; font-weight:700; color:#1e293b; margin-bottom:2px;">Radar Chart</div>
      <p style="margin:0; font-size:11px; color:#475569;">
        Radar charts display multiple domain scores simultaneously. The <strong>solid colored area</strong> represents the individual's profile,
        while the <strong>dashed gray line</strong> shows the batch average. A larger area indicates higher overall performance.
        Asymmetry reveals relative strengths and weaknesses across domains.
      </p>
    </div>
  </div>

  <!-- Gap Analysis -->
  <div style="display:flex; gap:16px;">
    <div style="width:48px; height:48px; border-radius:10px; background:#fef2f2; display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0;">📐</div>
    <div style="flex:1;">
      <div style="font-size:13px; font-weight:700; color:#1e293b; margin-bottom:2px;">Gap Analysis & Comparison</div>
      <p style="margin:0; font-size:11px; color:#475569;">
        The comparison section shows how the individual's scores differ from the batch average (gap).
        <strong style="color:#198038;">Positive gaps</strong> indicate above-average performance.
        <strong style="color:#da1e28;">Negative gaps</strong> indicate areas where the individual scored below the group mean.
        Recommendations are prioritized based on gap severity: <strong>Critical</strong> (gap ≤ -2), <strong>Moderate</strong> (-2 < gap < 0), and <strong>Strength</strong> (gap ≥ 0).
      </p>
    </div>
  </div>

  <div style="position:absolute; bottom:16px; left:48px; right:48px; display:flex; justify-content:space-between; font-size:9px; color:#94a3b8; border-top:1px solid #f1f5f9; padding-top:8px;">
    <span>How to Read This Report</span>
    <span>GBA Report Studio v2.0</span>
  </div>
</div>
`;
