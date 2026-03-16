import { ARCHETYPES, DEFAULT_BAND_CFG } from '@/data/game-config';
import { DISCLAIMER_HTML } from '@/data/disclaimer';
import { percentileToSten } from '@/lib/data-processor';
import { evaluateParticipant } from '@/lib/cutoff-evaluator';
import {
  coverPage, pageHeader, pageFooter, radarChartConfig, svgDonutChart,
  classify, fmt, badgeHtml, stenBadge, stenBarHtml, cutoffResultPage
} from '@/lib/report-utils';

const BIG_FIVE_ORDER = ['openness', 'conscientiousness', 'extraversion', 'agreeableness', 'emotionalStability'];
const BIG_FIVE_LABELS = {
  openness: 'Openness', conscientiousness: 'Conscientiousness', extraversion: 'Extraversion',
  agreeableness: 'Agreeableness', emotionalStability: 'Emotional Stability',
};
const BIG_FIVE_COLORS = {
  openness: '#9b59b6', conscientiousness: '#4169e1', extraversion: '#ff4757',
  agreeableness: '#2ecc71', emotionalStability: '#f39c12',
};
const FACET_MAP = {
  openness: ['intellect', 'inquisitiveness'],
  conscientiousness: ['orderliness', 'selfDiscipline'],
  extraversion: ['assertiveness', 'sociability'],
  agreeableness: ['empathy', 'altruism'],
  emotionalStability: ['emotionalStability'],
};

function getLevel(score) {
  if (score >= 80) return { label: 'Very High', color: '#0f62fe' };
  if (score >= 65) return { label: 'High', color: '#198038' };
  if (score >= 40) return { label: 'Moderate', color: '#b28600' };
  if (score >= 25) return { label: 'Low', color: '#8a3800' };
  return { label: 'Very Low', color: '#da1e28' };
}

export function generatePersonalityReport(participant, allParticipants, isIndividual, cutoff) {
  if (isIndividual && participant) {
    return generateIndividualReport(participant, allParticipants, cutoff);
  }
  return generateBatchReport(allParticipants);
}

function generateIndividualReport(p, allParticipants, cutoff) {
  const archetype = p.archetype || ARCHETYPES.openness;
  let pages = '';

  // Page 0: Cover
  pages += `
    <div class="page cover-page p-cover" style="color:white; text-align:center;">
      <div style="position:relative; z-index:1; padding:60px 48px;">
        <div style="font-size:12px; opacity:0.7; letter-spacing:2px; margin-bottom:24px;">PERSONALITY ASSESSMENT</div>
        <div style="font-size:64px; margin-bottom:16px;">${archetype.emoji || '🎭'}</div>
        <h1 style="font-size:28px; font-weight:800; margin:0 0 8px;">${archetype.name || 'Profile'}</h1>
        <p style="font-size:13px; opacity:0.8; margin:0 0 32px; font-style:italic;">${archetype.tagline || ''}</p>
        <div style="display:inline-block; background:rgba(255,255,255,0.15); backdrop-filter:blur(10px); border:1px solid rgba(255,255,255,0.2); border-radius:16px; padding:20px 36px;">
          <div style="font-size:40px; font-weight:800;">${fmt(p.overallScore, 0)}%</div>
          <div style="font-size:11px; opacity:0.8;">Overall Score</div>
        </div>
        <div style="margin-top:32px;">
          <div style="font-size:22px; font-weight:700;">${p.name}</div>
          <div style="font-size:12px; opacity:0.6; margin-top:4px;">Big Five Personality Assessment</div>
        </div>
        <div style="position:absolute; bottom:32px; left:48px; right:48px; font-size:9px; opacity:0.4; border-top:1px solid rgba(255,255,255,0.1); padding-top:12px;">
          CONFIDENTIAL — Game-Based Psychological Assessment
        </div>
      </div>
    </div>
  `;

  // Page 1: Demographics
  pages += generatePersonalityDemographics(p, allParticipants, cutoff);

  // Page 2: Disclaimer
  pages += DISCLAIMER_HTML;

  // Page 3: Executive Summary
  pages += generatePersonalitySummary(p, allParticipants);

  // Pages 4-8: Domain Deep Dives
  BIG_FIVE_ORDER.forEach((domKey, i) => {
    pages += generatePersonalityDomainPage(p, domKey, i + 5);
  });

  // Page 9: Communication Style
  pages += generateCommunicationPage(p);

  // Page 10: Team Dynamics
  pages += generateTeamDynamicsPage(p);

  // Page 11: Leadership Profile
  pages += generateLeadershipPage(p);

  // Page 12: Stress Response
  pages += generateStressPage(p);

  // Page 13: Career Fit
  pages += generateCareerFitPage(p);

  // Page 14: Development Roadmap
  pages += generateDevelopmentPage(p);

  // Page 15: Hiring Recommendation
  pages += generateHiringPage(p);

  // Page 16: Methodology
  pages += generateMethodologyPage(p);

  // Page 17: User Card
  pages += generateUserCardPage(p);

  // Cutoff Evaluation Page
  if (cutoff?.applied) {
    const evaluation = evaluateParticipant(p, cutoff);
    if (evaluation) pages += cutoffResultPage(evaluation, cutoff, p.name, '#7c3aed');
  }

  return pages;
}

function generatePersonalityDemographics(p, allParticipants, cutoff) {
  const n = Object.keys(allParticipants || {}).length;
  const evaluation = cutoff?.applied ? evaluateParticipant(p, cutoff) : null;
  return `
    <div class="page">
      ${pageHeader('Demografi & Informasi Asesmen', 2, 'Personality Assessment', '#8b5cf6')}
      <div class="cd" style="margin-bottom:16px;">
        <table style="width:100%; font-size:12px; border-collapse:collapse;">
          <tr><td style="padding:6px 0; color:#64748b; width:40%;">Nama</td><td style="padding:6px 0; font-weight:600;">${p.name}</td></tr>
          <tr><td style="padding:6px 0; color:#64748b;">Archetype</td><td style="padding:6px 0; font-weight:600;">${p.archetype?.emoji} ${p.archetype?.name}</td></tr>
          <tr><td style="padding:6px 0; color:#64748b;">Dominant Trait</td><td style="padding:6px 0;">${BIG_FIVE_LABELS[p.dominantTrait]}</td></tr>
          <tr><td style="padding:6px 0; color:#64748b;">Scoring Method</td><td style="padding:6px 0;">Absolute Level (facet percentage)</td></tr>
          <tr><td style="padding:6px 0; color:#64748b;">Assessment Group</td><td style="padding:6px 0;">N=${n}</td></tr>
          ${evaluation ? `<tr><td style="padding:6px 0; color:#64748b;">Status</td><td style="padding:6px 0;">${evaluation.qualified ? `<span style="font-weight:700; color:#198038;">\u2713 QUALIFIED</span>` : `<span style="font-weight:700; color:#da1e28;">\u2717 NOT QUALIFIED</span>`}</td></tr>` : ''}
        </table>
      </div>

      <div style="background:#f5f3ff; border:1px solid #ddd6fe; border-radius:10px; padding:16px; margin-bottom:16px;">
        <h4 style="margin:0 0 8px; font-size:13px; color:#5b21b6; font-weight:700;">ℹ Apa itu Personality Assessment?</h4>
        <p style="margin:0; font-size:11px; color:#4c1d95; line-height:1.6;">
          Big Five Personality Assessment mengukur lima dimensi kepribadian utama: Openness, Conscientiousness, Extraversion, Agreeableness, dan Emotional Stability.
          Setiap dimensi dihitung dari facet-facet yang mengukur aspek spesifik kepribadian.
        </p>
      </div>

      <!-- Big Five Overview with STEN -->
      <h4 style="font-size:13px; font-weight:700; margin:0 0 12px;">Big Five Overview</h4>
      ${BIG_FIVE_ORDER.map(dk => {
        const score = p.bigFive?.[dk] || 0;
        const level = getLevel(score);
        const color = BIG_FIVE_COLORS[dk];
        const sten = percentileToSten(score);
        return `
          <div class="p-b5-row">
            <div style="width:130px; font-size:12px; font-weight:600; color:#1e293b;">${BIG_FIVE_LABELS[dk]}</div>
            <div style="flex:1; height:10px; background:#f1f5f9; border-radius:5px; overflow:hidden;">
              <div style="width:${Math.min(100, score)}%; height:100%; background:${color}; border-radius:5px;"></div>
            </div>
            <div style="min-width:40px; text-align:center; font-size:13px; font-weight:800; color:${color};">${fmt(score, 0)}%</div>
            <div style="min-width:36px; text-align:center;">${stenBadge(sten)}</div>
            <div style="min-width:70px;">${badgeHtml(level.label, level.color)}</div>
          </div>
        `;
      }).join('')}

      ${pageFooter(2, 17, p.name)}
    </div>
  `;
}

function generatePersonalitySummary(p, allParticipants) {
  const chartLabels = BIG_FIVE_ORDER.map(dk => BIG_FIVE_LABELS[dk]);
  const pData = BIG_FIVE_ORDER.map(dk => p.bigFive?.[dk] || 0);

  // Batch average
  const pAll = Object.values(allParticipants || {});
  const batchData = BIG_FIVE_ORDER.map(dk => {
    const vals = pAll.map(pp => pp.bigFive?.[dk]).filter(v => v !== undefined);
    return vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 50;
  });
  const chartCfg = radarChartConfig(chartLabels, pData, batchData, p.name, 100);

  const dominant = p.dominantTrait;
  const lowest = p.lowestTrait;

  return `
    <div class="page">
      ${pageHeader('Executive Summary', 4, 'Personality Assessment', '#8b5cf6')}

      <div class="g2" style="margin-bottom:16px;">
        <div class="cd" style="text-align:center;">
          <div style="font-size:40px; margin-bottom:8px;">${p.archetype?.emoji}</div>
          <div style="font-size:16px; font-weight:800; color:#1e293b;">${p.archetype?.name}</div>
          <div style="font-size:11px; color:#64748b; margin-top:4px;">${p.archetype?.tagline}</div>
          <div style="margin-top:12px;">
            <span class="p-tag" style="background:${p.archetype?.color || '#8b5cf6'}20; color:${p.archetype?.color || '#8b5cf6'};">Dominant: ${BIG_FIVE_LABELS[dominant]}</span>
          </div>
        </div>
        <div>
          <div class="sum-box green" style="margin-bottom:8px;">
            <h4 style="font-size:11px; font-weight:700; color:#198038; margin:0 0 4px;">Top Trait</h4>
            <div style="font-size:13px; font-weight:700; color:#1e293b;">${BIG_FIVE_LABELS[dominant]} — ${fmt(p.bigFive?.[dominant], 0)}%</div>
          </div>
          <div class="sum-box orange">
            <h4 style="font-size:11px; font-weight:700; color:#b28600; margin:0 0 4px;">Growth Area</h4>
            <div style="font-size:13px; font-weight:700; color:#1e293b;">${BIG_FIVE_LABELS[lowest]} — ${fmt(p.bigFive?.[lowest], 0)}%</div>
          </div>
        </div>
      </div>

      <div style="text-align:center;">
        <canvas data-chart='${chartCfg}' width="360" height="280"></canvas>
      </div>

      <!-- STEN Profile -->
      <div class="cd" style="margin-top:16px;">
        <h4 style="font-size:12px; font-weight:700; margin:0 0 10px;">STEN Profile</h4>
        ${BIG_FIVE_ORDER.map(dk => {
          const score = p.bigFive?.[dk] || 0;
          const sten = percentileToSten(score);
          return `
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
              <div style="width:120px; font-size:11px; font-weight:600; color:#1e293b;">${BIG_FIVE_LABELS[dk]}</div>
              <div style="flex:1;">${stenBarHtml(sten)}</div>
              <div style="min-width:30px; text-align:center;">${stenBadge(sten)}</div>
            </div>
          `;
        }).join('')}
      </div>

      ${pageFooter(4, 17, p.name)}
    </div>
  `;
}

function generatePersonalityDomainPage(p, domKey, pageNum) {
  const score = p.bigFive?.[domKey] || 0;
  const level = getLevel(score);
  const color = BIG_FIVE_COLORS[domKey];
  const facets = FACET_MAP[domKey] || [];

  const DOMAIN_DESCRIPTIONS = {
    openness: 'Mencerminkan keterbukaan terhadap pengalaman baru, kreativitas, rasa ingin tahu, dan apresiasi terhadap ide-ide abstrak.',
    conscientiousness: 'Menggambarkan tingkat keteraturan, disiplin diri, ketekunan, dan orientasi terhadap tujuan.',
    extraversion: 'Mengukur tingkat energi sosial, asertivitas, kecenderungan untuk bersosialisasi, dan dominasi interpersonal.',
    agreeableness: 'Mencerminkan empati, kerja sama, altruisme, dan kecenderungan untuk memprioritaskan keharmonisan sosial.',
    emotionalStability: 'Mengukur kemampuan mengelola emosi negatif, ketahanan terhadap stres, dan ketenangan dalam tekanan.',
  };

  const STRENGTHS = {
    openness: ['Kreatif dan imajinatif', 'Terbuka terhadap perspektif baru', 'Curiosity tinggi', 'Adaptif terhadap perubahan'],
    conscientiousness: ['Terorganisir dan disiplin', 'Berorientasi pada tujuan', 'Dapat diandalkan', 'Perhatian terhadap detail'],
    extraversion: ['Energik dan antusias', 'Komunikator efektif', 'Natural networker', 'Mampu memotivasi orang lain'],
    agreeableness: ['Empatik dan pengertian', 'Kolaborator yang baik', 'Mampu membangun trust', 'Diplomatik'],
    emotionalStability: ['Tenang di bawah tekanan', 'Konsisten secara emosional', 'Resilient', 'Mampu berpikir jernih saat krisis'],
  };

  const WATCHOUTS = {
    openness: ['Bisa terlalu abstrak', 'Mungkin mengabaikan detail praktis', 'Risiko over-commitment ke ide baru'],
    conscientiousness: ['Bisa terlalu kaku', 'Perfeksionisme berlebihan', 'Kesulitan dengan ambiguitas'],
    extraversion: ['Bisa mendominasi diskusi', 'Mungkin kurang mendengarkan', 'Risiko keputusan impulsif'],
    agreeableness: ['Bisa terlalu mengalah', 'Kesulitan mengatakan tidak', 'Menghindari konflik yang perlu'],
    emotionalStability: ['Mungkin terlihat terlalu detached', 'Bisa meremehkan masalah emosional orang lain', 'Kurang ekspresif'],
  };

  return `
    <div class="page">
      ${pageHeader(BIG_FIVE_LABELS[domKey], pageNum, 'Personality Assessment', color)}

      <!-- Score -->
      <div class="cd" style="margin-bottom:14px;">
        <div style="display:flex; align-items:center; gap:16px;">
          <div style="text-align:center; min-width:80px;">
            <div style="font-size:36px; font-weight:800; color:${color};">${fmt(score, 0)}%</div>
            <div style="font-size:10px; color:#64748b;">${level.label}</div>
          </div>
          <div style="flex:1;">
            <div style="height:12px; background:#f1f5f9; border-radius:6px; overflow:hidden;">
              <div style="width:${Math.min(100, score)}%; height:100%; background:${color}; border-radius:6px;"></div>
            </div>
            <div style="margin-top:6px;">${stenBarHtml(percentileToSten(score))}</div>
          </div>
          <div style="text-align:center; min-width:50px;">
            <div style="font-size:10px; color:#64748b; margin-bottom:2px;">STEN</div>
            ${stenBadge(percentileToSten(score))}
          </div>
        </div>
      </div>

      <!-- Description -->
      <div style="background:#f8fafc; border-left:3px solid ${color}; padding:10px 14px; margin-bottom:14px; border-radius:0 8px 8px 0;">
        <p style="margin:0; font-size:11px; color:#475569; line-height:1.5;">${DOMAIN_DESCRIPTIONS[domKey] || ''}</p>
      </div>

      <!-- Facets -->
      <div class="cd" style="margin-bottom:14px;">
        <h4 style="font-size:11px; font-weight:700; color:#1e293b; margin:0 0 8px;">Facet Breakdown</h4>
        ${facets.map(facetKey => {
          const facetScore = p.facets?.[facetKey] || 0;
          const fLevel = getLevel(facetScore);
          const facetLabel = facetKey.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase());
          return `
            <div class="p-facet-card" style="border-color:${color};">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span style="font-size:11px; font-weight:600;">${facetLabel}</span>
                <div style="display:flex; align-items:center; gap:8px;">
                  <span style="font-size:12px; font-weight:700; color:${color};">${fmt(facetScore, 0)}%</span>
                  ${badgeHtml(fLevel.label, fLevel.color)}
                </div>
              </div>
              <div style="height:6px; background:#f1f5f9; border-radius:3px; margin-top:6px; overflow:hidden;">
                <div style="width:${Math.min(100, facetScore)}%; height:100%; background:${color}; border-radius:3px;"></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Strengths & Watch-outs -->
      <div class="g2">
        <div class="sum-box green">
          <h4 style="font-size:11px; font-weight:700; color:#198038; margin:0 0 6px;">Strengths</h4>
          <ul style="margin:0; padding-left:14px; font-size:10px; color:#334155;">
            ${(STRENGTHS[domKey] || []).map(s => `<li style="margin-bottom:2px;">${s}</li>`).join('')}
          </ul>
        </div>
        <div class="sum-box orange">
          <h4 style="font-size:11px; font-weight:700; color:#b28600; margin:0 0 6px;">Watch-outs</h4>
          <ul style="margin:0; padding-left:14px; font-size:10px; color:#334155;">
            ${(WATCHOUTS[domKey] || []).map(s => `<li style="margin-bottom:2px;">${s}</li>`).join('')}
          </ul>
        </div>
      </div>

      ${pageFooter(pageNum, 17, p.name)}
    </div>
  `;
}

function generateCommunicationPage(p) {
  const ext = p.bigFive?.extraversion || 0;
  const agr = p.bigFive?.agreeableness || 0;
  const style = ext >= 65 ? (agr >= 65 ? 'Ekspresif-Kooperatif' : 'Direktif-Asertif') : (agr >= 65 ? 'Suportif-Diplomatik' : 'Analitis-Reflektif');
  return `
    <div class="page">
      ${pageHeader('Communication Style', 10, 'Personality Assessment', '#8b5cf6')}
      <div class="cd">
        <div style="text-align:center; padding:20px;">
          <div style="font-size:18px; font-weight:800; color:#8b5cf6;">${style}</div>
          <div style="font-size:11px; color:#64748b; margin-top:4px;">Based on Extraversion (${fmt(ext, 0)}%) × Agreeableness (${fmt(agr, 0)}%)</div>
        </div>
      </div>
      <div class="g2" style="margin-top:16px;">
        <div class="cd"><h4 style="font-size:11px; font-weight:700; color:#198038; margin:0 0 6px;">Effective When</h4><p style="font-size:10px; color:#475569; margin:0;">Berkomunikasi dalam konteks yang sesuai gaya — ${ext >= 65 ? 'diskusi terbuka dan brainstorming' : 'komunikasi tertulis dan one-on-one'}.</p></div>
        <div class="cd"><h4 style="font-size:11px; font-weight:700; color:#b28600; margin:0 0 6px;">Tips</h4><p style="font-size:10px; color:#475569; margin:0;">${ext >= 65 ? 'Berlatih mendengarkan aktif dan memberikan ruang bagi orang lain.' : 'Berlatih menyuarakan pendapat dalam kelompok dan meningkatkan asertivitas.'}</p></div>
      </div>
      ${pageFooter(10, 17, p.name)}
    </div>
  `;
}

function generateTeamDynamicsPage(p) {
  const archetype = p.archetype || {};
  return `
    <div class="page">
      ${pageHeader('Team Dynamics', 11, 'Personality Assessment', '#8b5cf6')}
      <div class="cd" style="text-align:center; margin-bottom:16px;">
        <div style="font-size:32px; margin-bottom:8px;">${archetype.emoji || '🎭'}</div>
        <div style="font-size:14px; font-weight:700;">${archetype.name || ''}</div>
        <div style="font-size:11px; color:#64748b;">Team Role</div>
      </div>
      <div class="cd">
        <h4 style="font-size:12px; font-weight:700; margin:0 0 8px;">Peran dalam Tim</h4>
        <p style="font-size:11px; color:#475569; line-height:1.6; margin:0;">Berdasarkan profil kepribadian, peserta memiliki kecenderungan alami sebagai ${archetype.name || 'kontributor'} dalam dinamika tim. Trait dominan ${BIG_FIVE_LABELS[p.dominantTrait]} mendukung peran sebagai ${p.dominantTrait === 'extraversion' ? 'fasilitator dan motivator' : p.dominantTrait === 'agreeableness' ? 'mediator dan perekat tim' : p.dominantTrait === 'conscientiousness' ? 'organizer dan quality controller' : p.dominantTrait === 'openness' ? 'innovator dan ide generator' : 'stabilizer dan anchor emosional'}.</p>
      </div>
      ${pageFooter(11, 17, p.name)}
    </div>
  `;
}

function generateLeadershipPage(p) {
  const ext = p.bigFive?.extraversion || 0;
  const con = p.bigFive?.conscientiousness || 0;
  const emo = p.bigFive?.emotionalStability || 0;
  const leaderScore = Math.round((ext * 0.3 + con * 0.3 + emo * 0.4));
  const leaderLevel = getLevel(leaderScore);
  return `
    <div class="page">
      ${pageHeader('Leadership Profile', 12, 'Personality Assessment', '#8b5cf6')}
      <div class="cd" style="text-align:center; margin-bottom:16px;">
        <div style="font-size:48px; font-weight:800; color:${leaderLevel.color};">${leaderScore}%</div>
        <div style="font-size:12px; color:#64748b;">Leadership Potential Index</div>
        ${badgeHtml(leaderLevel.label, leaderLevel.color)}
        <div style="font-size:10px; color:#94a3b8; margin-top:6px;">Computed from Extraversion (30%), Conscientiousness (30%), Emotional Stability (40%)</div>
      </div>
      <div class="cd">
        <h4 style="font-size:12px; font-weight:700; margin:0 0 8px;">Leadership Style Analysis</h4>
        <p style="font-size:11px; color:#475569; line-height:1.6; margin:0;">
          ${ext >= 65 ? 'Gaya kepemimpinan yang karismatik dan transformasional. Mampu memotivasi dan menginspirasi tim melalui visi yang kuat.' : 'Gaya kepemimpinan yang reflektif dan servant-leader. Memimpin melalui contoh dan memberikan ruang bagi anggota tim untuk berkembang.'}
          ${con >= 65 ? ' Diimbangi dengan orientasi tugas yang kuat dan kemampuan mengorganisir pekerjaan secara efektif.' : ''}
          ${emo >= 65 ? ' Stabilitas emosional yang tinggi menjadi fondasi pengambilan keputusan yang tenang di bawah tekanan.' : ' Pengembangan resiliensi emosional dapat memperkuat kapasitas kepemimpinan.'}
        </p>
      </div>
      ${pageFooter(12, 17, p.name)}
    </div>
  `;
}

function generateStressPage(p) {
  const emo = p.bigFive?.emotionalStability || 0;
  const con = p.bigFive?.conscientiousness || 0;
  return `
    <div class="page">
      ${pageHeader('Stress Response Profile', 13, 'Personality Assessment', '#8b5cf6')}
      <div class="g2" style="margin-bottom:16px;">
        <div class="cd" style="text-align:center;">
          <div style="font-size:28px; font-weight:800; color:${BIG_FIVE_COLORS.emotionalStability};">${fmt(emo, 0)}%</div>
          <div style="font-size:10px; color:#64748b;">Emotional Stability</div>
        </div>
        <div class="cd" style="text-align:center;">
          <div style="font-size:28px; font-weight:800; color:${BIG_FIVE_COLORS.conscientiousness};">${fmt(con, 0)}%</div>
          <div style="font-size:10px; color:#64748b;">Conscientiousness</div>
        </div>
      </div>
      <div class="cd">
        <h4 style="font-size:12px; font-weight:700; margin:0 0 8px;">Stress Response Analysis</h4>
        <p style="font-size:11px; color:#475569; line-height:1.6; margin:0;">
          ${emo >= 65 ? 'Peserta menunjukkan ketahanan stres yang baik. Mampu mempertahankan ketenangan dan produktivitas di bawah tekanan.' : emo >= 40 ? 'Peserta memiliki respons stres yang moderat. Efektif di bawah tekanan sedang namun mungkin membutuhkan dukungan pada situasi tekanan tinggi.' : 'Peserta mungkin lebih rentan terhadap stres. Disarankan pengembangan coping strategies dan mindfulness practices.'}
          ${con >= 65 ? ' Keteraturan dan disiplin yang tinggi menjadi buffer terhadap stres melalui perencanaan dan organisasi.' : ''}
        </p>
      </div>
      ${pageFooter(13, 17, p.name)}
    </div>
  `;
}

function generateCareerFitPage(p) {
  const CAREER_SUGGESTIONS = {
    openness: ['R&D / Innovation', 'Creative Director', 'UX Designer', 'Strategic Planner', 'Researcher'],
    conscientiousness: ['Project Manager', 'Quality Assurance', 'Operations Manager', 'Financial Analyst', 'Auditor'],
    extraversion: ['Sales Leader', 'Business Development', 'Public Relations', 'Team Lead', 'Trainer/Coach'],
    agreeableness: ['HR Business Partner', 'Customer Success', 'Counselor', 'Social Worker', 'Mediator'],
    emotionalStability: ['Crisis Manager', 'Operations Leader', 'Emergency Response', 'C-Suite Executive', 'Military/Defense'],
  };
  const careers = CAREER_SUGGESTIONS[p.dominantTrait] || [];

  return `
    <div class="page">
      ${pageHeader('Career Fit', 14, 'Personality Assessment', '#8b5cf6')}
      <div class="cd" style="margin-bottom:16px;">
        <h4 style="font-size:12px; font-weight:700; margin:0 0 12px;">Recommended Career Paths (based on ${BIG_FIVE_LABELS[p.dominantTrait]})</h4>
        <div class="g2">
          ${careers.map(c => `
            <div style="padding:12px; background:#f8fafc; border-radius:8px; border-left:3px solid ${p.archetype?.color || '#8b5cf6'};">
              <div style="font-size:12px; font-weight:600; color:#1e293b;">${c}</div>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="cd">
        <h4 style="font-size:11px; font-weight:700; margin:0 0 6px;">Fitness with Role</h4>
        <p style="font-size:11px; color:#475569; line-height:1.6; margin:0;">Profil kepribadian peserta menunjukkan kecocokan alami dengan peran-peran yang membutuhkan ${p.dominantTrait === 'openness' ? 'kreativitas, inovasi, dan pemikiran abstrak' : p.dominantTrait === 'conscientiousness' ? 'ketelitian, keteraturan, dan konsistensi' : p.dominantTrait === 'extraversion' ? 'interaksi sosial, persuasi, dan energi tinggi' : p.dominantTrait === 'agreeableness' ? 'empati, kolaborasi, dan pelayanan' : 'stabilitas, ketahanan, dan ketenangan di bawah tekanan'}. Penempatan pada posisi yang memanfaatkan kekuatan ini akan mengoptimalkan kontribusi dan kepuasan kerja.</p>
      </div>
      ${pageFooter(14, 17, p.name)}
    </div>
  `;
}

function generateDevelopmentPage(p) {
  const lowest = p.lowestTrait;
  const second = p.secondTrait;
  return `
    <div class="page">
      ${pageHeader('Development Roadmap', 15, 'Personality Assessment', '#8b5cf6')}
      <div class="cd" style="margin-bottom:16px;">
        <h4 style="font-size:12px; font-weight:700; color:#da1e28; margin:0 0 8px;">Primary Focus: ${BIG_FIVE_LABELS[lowest]} (${fmt(p.bigFive?.[lowest], 0)}%)</h4>
        <div class="g2">
          <div style="padding:12px; background:#fef3c7; border-radius:8px;">
            <div style="font-size:10px; font-weight:700; color:#92400e; margin-bottom:4px;">Short-term (0-3 months)</div>
            <ul style="margin:0; padding-left:14px; font-size:10px; color:#78350f;">
              <li>Self-awareness exercises untuk ${BIG_FIVE_LABELS[lowest]}</li>
              <li>Weekly reflection journal</li>
              <li>Targeted reading/resources</li>
            </ul>
          </div>
          <div style="padding:12px; background:#dbeafe; border-radius:8px;">
            <div style="font-size:10px; font-weight:700; color:#1e40af; margin-bottom:4px;">Medium-term (3-12 months)</div>
            <ul style="margin:0; padding-left:14px; font-size:10px; color:#1e3a5f;">
              <li>Coaching/mentoring program</li>
              <li>Behavioral practice in work settings</li>
              <li>Progress assessment setelah 6 bulan</li>
            </ul>
          </div>
        </div>
      </div>
      ${pageFooter(15, 17, p.name)}
    </div>
  `;
}

function generateHiringPage(p) {
  const overall = p.overallScore || 0;
  const level = getLevel(overall);
  return `
    <div class="page">
      ${pageHeader('Hiring Recommendation', 16, 'Personality Assessment', '#8b5cf6')}
      <div class="cd" style="text-align:center; margin-bottom:16px;">
        <div style="font-size:48px; font-weight:800; color:${level.color};">${fmt(overall, 0)}%</div>
        <div style="font-size:12px; color:#64748b;">Overall Personality Score</div>
        ${badgeHtml(level.label, level.color)}
      </div>
      <div class="cd">
        <h4 style="font-size:12px; font-weight:700; margin:0 0 8px;">Recommendation Summary</h4>
        <p style="font-size:11px; color:#475569; line-height:1.6; margin:0;">
          Peserta ${p.name} menunjukkan profil kepribadian ${p.archetype?.name} dengan skor keseluruhan ${fmt(overall, 0)}%.
          Trait dominan ${BIG_FIVE_LABELS[p.dominantTrait]} (${fmt(p.bigFive?.[p.dominantTrait], 0)}%) menjadi kekuatan utama,
          sementara ${BIG_FIVE_LABELS[p.lowestTrait]} (${fmt(p.bigFive?.[p.lowestTrait], 0)}%) merupakan area yang dapat dikembangkan.
          ${overall >= 65 ? 'Rekomendasi: RECOMMENDED untuk posisi yang sesuai profil.' : overall >= 40 ? 'Rekomendasi: CONDITIONALLY RECOMMENDED — pertimbangkan kesesuaian dengan role spesifik.' : 'Rekomendasi: NOT RECOMMENDED untuk posisi ini — evaluasi lebih lanjut diperlukan.'}
        </p>
      </div>
      ${pageFooter(16, 17, p.name)}
    </div>
  `;
}

function generateMethodologyPage(p) {
  return `
    <div class="page">
      ${pageHeader('Methodology', 17, 'Personality Assessment', '#8b5cf6')}
      <div class="cd" style="margin-bottom:16px;">
        <h4 style="font-size:12px; font-weight:700; margin:0 0 8px;">Big Five Model</h4>
        <p style="font-size:11px; color:#475569; line-height:1.6; margin:0;">
          Model Big Five (Five-Factor Model/FFM) merupakan model kepribadian yang paling banyak diteliti dan divalidasi secara ilmiah.
          Model ini mengidentifikasi lima dimensi utama kepribadian: Openness to Experience, Conscientiousness, Extraversion, Agreeableness, dan Emotional Stability (Neuroticism reversed).
        </p>
      </div>
      <div class="cd" style="margin-bottom:16px;">
        <h4 style="font-size:12px; font-weight:700; margin:0 0 8px;">Scoring Method</h4>
        <p style="font-size:11px; color:#475569; line-height:1.6; margin:0;">
          Skor menggunakan absolute level berdasarkan persentase facet. Setiap domain dihitung dari rata-rata facet pembentuknya.
          Klasifikasi level: Very High (≥80%), High (≥65%), Moderate (≥40%), Low (≥25%), Very Low (&lt;25%).
        </p>
      </div>
      <div class="cd">
        <h4 style="font-size:12px; font-weight:700; margin:0 0 8px;">Facet Composition</h4>
        <table style="width:100%; border-collapse:collapse; font-size:11px;">
          <thead><tr style="background:#f8fafc; border-bottom:2px solid #e2e8f0;"><th style="padding:6px; text-align:left;">Domain</th><th style="padding:6px; text-align:left;">Facets</th><th style="padding:6px; text-align:left;">Formula</th></tr></thead>
          <tbody>
            <tr style="border-bottom:1px solid #f1f5f9;"><td style="padding:6px;">Openness</td><td style="padding:6px;">Intellect, Inquisitiveness</td><td style="padding:6px;">(Intellect% + Inquisitiveness%) / 2</td></tr>
            <tr style="border-bottom:1px solid #f1f5f9;"><td style="padding:6px;">Conscientiousness</td><td style="padding:6px;">Orderliness, Self-discipline</td><td style="padding:6px;">(Orderliness% + Self-discipline%) / 2</td></tr>
            <tr style="border-bottom:1px solid #f1f5f9;"><td style="padding:6px;">Extraversion</td><td style="padding:6px;">Assertiveness, Sociability</td><td style="padding:6px;">(Assertiveness% + Sociability%) / 2</td></tr>
            <tr style="border-bottom:1px solid #f1f5f9;"><td style="padding:6px;">Agreeableness</td><td style="padding:6px;">Empathy, Altruism</td><td style="padding:6px;">(Empathy% + Altruism%) / 2</td></tr>
            <tr><td style="padding:6px;">Emotional Stability</td><td style="padding:6px;">Emotional Stability</td><td style="padding:6px;">Direct score</td></tr>
          </tbody>
        </table>
      </div>
      ${pageFooter(17, 17, p.name)}
    </div>
  `;
}

function generateUserCardPage(p) {
  const archetype = p.archetype || {};
  return `
    <div class="page" style="display:flex; align-items:center; justify-content:center; background:#0f172a;">
      <div class="p-user-card" style="width:420px;">
        <div style="font-size:48px; margin-bottom:12px;">${archetype.emoji || '🎭'}</div>
        <div style="font-family:'Silkscreen',monospace; font-size:20px; font-weight:700; margin-bottom:4px;">${p.name}</div>
        <div style="font-size:12px; opacity:0.7; margin-bottom:20px;">${archetype.name || 'Profile'}</div>

        <div style="display:flex; justify-content:center; gap:16px; margin-bottom:20px;">
          ${BIG_FIVE_ORDER.map(dk => `
            <div style="text-align:center;">
              <div style="font-size:16px; font-weight:800; color:${BIG_FIVE_COLORS[dk]};">${fmt(p.bigFive?.[dk], 0)}</div>
              <div style="font-size:8px; opacity:0.6;">${BIG_FIVE_LABELS[dk].slice(0, 3).toUpperCase()}</div>
            </div>
          `).join('')}
        </div>

        <div style="background:rgba(255,255,255,0.1); border-radius:12px; padding:12px; margin-bottom:16px;">
          <div style="font-family:'Silkscreen',monospace; font-size:10px; color:${archetype.color || '#8b5cf6'}; margin-bottom:4px;">OVERALL SCORE</div>
          <div style="font-size:32px; font-weight:800;">${fmt(p.overallScore, 0)}%</div>
        </div>

        <div style="font-size:9px; opacity:0.4;">GBA Report Studio v2.0 • ${new Date().toLocaleDateString('id-ID')}</div>
      </div>
    </div>
  `;
}

function generateBatchReport(allParticipants) {
  const pAll = Object.values(allParticipants || {});
  const n = pAll.length;

  // Archetype distribution
  const archetypeCounts = {};
  pAll.forEach(p => {
    const name = p.archetype?.name || 'Unknown';
    archetypeCounts[name] = (archetypeCounts[name] || 0) + 1;
  });

  const donutSegments = Object.entries(ARCHETYPES).map(([dk, arc]) => ({
    label: arc.name,
    value: archetypeCounts[arc.name] || 0,
    color: arc.color,
  }));

  let pages = '';

  // Cover
  pages += `
    <div class="page cover-page p-cover" style="color:white; text-align:center;">
      <div style="position:relative; z-index:1; padding:60px 48px;">
        <div style="font-size:12px; opacity:0.7; letter-spacing:2px; margin-bottom:24px;">PERSONALITY ASSESSMENT</div>
        <h1 style="font-size:28px; font-weight:800; margin:0 0 8px;">Batch Personality Report</h1>
        <p style="font-size:14px; opacity:0.8;">${n} Participants</p>
      </div>
    </div>
  `;

  // Archetype Distribution
  pages += `
    <div class="page">
      ${pageHeader('Archetype Distribution', 2, 'Batch Personality Report', '#8b5cf6')}
      <div class="cd" style="text-align:center; margin-bottom:16px;">
        ${svgDonutChart(donutSegments, 200, 60)}
      </div>
      ${pageFooter(2, 3, 'Batch Report')}
    </div>
  `;

  // Participant Table
  pages += `
    <div class="page">
      ${pageHeader('Participant Overview', 3, 'Batch Personality Report', '#8b5cf6')}
      <table style="width:100%; border-collapse:collapse; font-size:10px;">
        <thead>
          <tr style="background:#f8fafc; border-bottom:2px solid #e2e8f0;">
            <th style="padding:6px; text-align:left;">Name</th>
            ${BIG_FIVE_ORDER.map(dk => `<th style="padding:6px; text-align:center;">${BIG_FIVE_LABELS[dk].slice(0, 3)}</th>`).join('')}
            <th style="padding:6px; text-align:center;">Overall</th>
            <th style="padding:6px; text-align:center;">Archetype</th>
          </tr>
        </thead>
        <tbody>
          ${pAll.map(p => `
            <tr style="border-bottom:1px solid #f1f5f9;">
              <td style="padding:6px; font-weight:600;">${p.name}</td>
              ${BIG_FIVE_ORDER.map(dk => {
                const v = p.bigFive?.[dk] || 0;
                const lv = getLevel(v);
                return `<td style="padding:6px; text-align:center;"><span class="bd" style="background:${lv.color}; font-size:9px;">${fmt(v, 0)}</span></td>`;
              }).join('')}
              <td style="padding:6px; text-align:center; font-weight:700;">${fmt(p.overallScore, 0)}%</td>
              <td style="padding:6px; text-align:center; font-size:9px;">${p.archetype?.emoji} ${p.archetype?.name}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      ${pageFooter(3, 3, 'Batch Report')}
    </div>
  `;

  return pages;
}
