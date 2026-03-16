import { ARCHETYPES } from '@/data/game-config';
import { fmt } from '@/lib/report-utils';

// ── Fun personality trivia & flavor text ──

const TRAIT_EMOJIS = {
  openness: '🔮', conscientiousness: '🎯', extraversion: '⚡',
  agreeableness: '💚', emotionalStability: '🛡️',
};

const TRAIT_LABELS = {
  openness: 'Openness', conscientiousness: 'Conscientiousness', extraversion: 'Extraversion',
  agreeableness: 'Agreeableness', emotionalStability: 'Emotional Stability',
};

const TRAIT_SHORT = {
  openness: 'OPN', conscientiousness: 'CON', extraversion: 'EXT',
  agreeableness: 'AGR', emotionalStability: 'STA',
};

const TRAIT_COLORS = {
  openness: '#9b59b6', conscientiousness: '#4169e1', extraversion: '#ff4757',
  agreeableness: '#2ecc71', emotionalStability: '#f39c12',
};

const FUN_TITLES = {
  openness: ['Main Character Energy', 'Daydream Architect', 'Vibe Curator', 'Creative Chaos Goblin'],
  conscientiousness: ['CEO of Getting It Done', 'Grind Never Stops', 'Sigma Planner', 'Discipline Era'],
  extraversion: ['No Chill Zone', 'Slay Mode: ON', 'Party Started When You Arrived', 'Yapping Champion'],
  agreeableness: ['Walking Green Flag', 'Comfort Person', 'Group Chat Therapist', 'Wholesome Core'],
  emotionalStability: ['Unbothered King/Queen', 'Built Different', 'Chill Pill Personified', 'Zero Drama Zone'],
};

const SPIRIT_ANIMALS = {
  openness: ['🦊 Fox', '🦋 Butterfly', '🐙 Octopus', '🦅 Eagle'],
  conscientiousness: ['🐝 Bee', '🐜 Ant', '🦉 Owl', '🐕 Dog'],
  extraversion: ['🐬 Dolphin', '🦁 Lion', '🐒 Monkey', '🦜 Parrot'],
  agreeableness: ['🐘 Elephant', '🐧 Penguin', '🐑 Lamb', '🦦 Otter'],
  emotionalStability: ['🐢 Turtle', '🦈 Shark', '🦬 Bison', '🐻 Bear'],
};

const SUPERPOWER_MAP = {
  openness: 'Manifesting ideas that others can\'t even imagine yet fr fr',
  conscientiousness: 'Actually finishing the side quest when everyone else quit',
  extraversion: 'Turning any room into a whole vibe no cap',
  agreeableness: 'Being everyone\'s safe space and emotional support human',
  emotionalStability: 'Staying unbothered when the world is literally on fire',
};

const WEAKNESS_MAP = {
  openness: 'Brain has 47 tabs open and they\'re all playing music',
  conscientiousness: 'Lowkey gatekeeps "being too hard on yourself" energy',
  extraversion: 'Has never once understood the assignment called "silence"',
  agreeableness: 'People-pleasing entered the chat (and never left)',
  emotionalStability: 'So chill that people think you don\'t care (you do tho)',
};

const GENZ_VIBES = {
  openness: ['giving dreamer core', 'very pinterest board energy', 'main character syndrome but make it work'],
  conscientiousness: ['it\'s giving productive', 'very that girl/boy', 'type A excellence'],
  extraversion: ['the energy is unmatched', 'chronically social', 'could not be more extroverted bestie'],
  agreeableness: ['soft launch of emotional intelligence', 'the nicest person in the building', 'straight up green flag behavior'],
  emotionalStability: ['giving stoic era', 'emotional regulation supremacy', 'the calm in every storm'],
};

function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function pick(arr, seed) {
  return arr[seed % arr.length];
}

// ── Inline SVG Pentagon Radar (no Chart.js needed — prints perfectly) ──

function svgPentagonRadar(scores, labels, colors, size = 200) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 20;
  const n = 5;
  const angleOffset = -Math.PI / 2;

  function polar(i, radius) {
    const angle = angleOffset + (2 * Math.PI * i) / n;
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
  }

  // Grid lines
  let gridLines = '';
  for (let level = 1; level <= 4; level++) {
    const rr = (r * level) / 4;
    const pts = Array.from({ length: n }, (_, i) => polar(i, rr).join(',')).join(' ');
    gridLines += `<polygon points="${pts}" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>`;
  }

  // Axis lines
  let axes = '';
  for (let i = 0; i < n; i++) {
    const [x, y] = polar(i, r);
    axes += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>`;
  }

  // Data polygon
  const dataPts = scores.map((s, i) => polar(i, (Math.min(100, s) / 100) * r).join(',')).join(' ');

  // Labels
  let labelEls = '';
  for (let i = 0; i < n; i++) {
    const [lx, ly] = polar(i, r + 14);
    const anchor = lx < cx - 5 ? 'end' : lx > cx + 5 ? 'start' : 'middle';
    labelEls += `<text x="${lx}" y="${ly}" text-anchor="${anchor}" fill="rgba(255,255,255,0.7)" font-size="8" font-family="'Silkscreen',monospace" font-weight="700">${labels[i]}</text>`;
  }

  // Score dots
  let dots = '';
  scores.forEach((s, i) => {
    const [dx, dy] = polar(i, (Math.min(100, s) / 100) * r);
    dots += `<circle cx="${dx}" cy="${dy}" r="4" fill="${colors[i]}" stroke="white" stroke-width="1.5"/>`;
  });

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      ${gridLines}
      ${axes}
      <polygon points="${dataPts}" fill="rgba(139,92,246,0.25)" stroke="#a78bfa" stroke-width="2"/>
      ${dots}
      ${labelEls}
    </svg>
  `;
}

// ── XP Bar ──

function xpBar(score, color, width = 120) {
  const filled = Math.min(100, Math.max(0, score));
  const segments = 10;
  let bars = '';
  for (let i = 0; i < segments; i++) {
    const threshold = (i + 1) * 10;
    const active = filled >= threshold;
    bars += `<div style="flex:1; height:100%; background:${active ? color : 'rgba(255,255,255,0.08)'}; border-radius:2px;"></div>`;
  }
  return `<div style="display:flex; gap:2px; height:10px; width:${width}px;">${bars}</div>`;
}

// ── Main Export ──

export function generateUserCard(participant, allParticipants) {
  if (!participant) {
    return `<div class="page" style="display:flex;align-items:center;justify-content:center;"><p style="color:#94a3b8;">No personality data available.</p></div>`;
  }

  const p = participant;
  const seed = hashCode(p.name || 'user');
  const b5 = p.bigFive || {};
  const archetype = p.archetype ? ARCHETYPES[p.archetype] : null;
  const dominantTrait = p.archetype || 'openness';

  // Fun derivations
  const funTitle = pick(FUN_TITLES[dominantTrait] || FUN_TITLES.openness, seed);
  const spiritAnimal = pick(SPIRIT_ANIMALS[dominantTrait] || SPIRIT_ANIMALS.openness, seed + 1);
  const superpower = SUPERPOWER_MAP[dominantTrait] || SUPERPOWER_MAP.openness;
  const weakness = WEAKNESS_MAP[dominantTrait] || WEAKNESS_MAP.openness;
  const vibeCheck = pick(GENZ_VIBES[dominantTrait] || GENZ_VIBES.openness, seed + 2);

  // Sort traits
  const b5Order = ['openness', 'conscientiousness', 'extraversion', 'agreeableness', 'emotionalStability'];
  const sorted = [...b5Order].sort((a, b) => (b5[b] || 0) - (b5[a] || 0));
  const topTrait = sorted[0];
  const botTrait = sorted[sorted.length - 1];

  // Compatibility fun fact: most/least similar archetype
  const allP = Object.values(allParticipants || {});
  let compatName = null;
  if (allP.length > 1) {
    let bestDist = Infinity;
    allP.forEach(other => {
      if (other.id === p.id) return;
      let dist = 0;
      b5Order.forEach(k => {
        dist += Math.pow((b5[k] || 0) - (other.bigFive?.[k] || 0), 2);
      });
      if (dist < bestDist) { bestDist = dist; compatName = other.name; }
    });
  }

  // Rarity %: how unique is this combination in the batch
  const rarity = allP.length > 1 ? Math.max(5, Math.min(99, Math.round(100 / allP.length * 1.5))) : 42;

  // "Alignment" D&D style from personality
  const lawChaos = (b5.conscientiousness || 50) > 55 ? 'Lawful' : (b5.conscientiousness || 50) < 35 ? 'Chaotic' : 'Neutral';
  const goodEvil = (b5.agreeableness || 50) > 55 ? 'Good' : (b5.agreeableness || 50) < 35 ? 'Mischievous' : 'Neutral';
  const alignment = lawChaos === 'Neutral' && goodEvil === 'Neutral' ? 'True Neutral' : `${lawChaos} ${goodEvil}`;

  const radarScores = b5Order.map(k => b5[k] || 0);
  const radarLabels = b5Order.map(k => TRAIT_SHORT[k]);
  const radarColors = b5Order.map(k => TRAIT_COLORS[k]);

  return `
    <div class="page" style="padding:0; background:#0f0e1a; color:#e2e8f0; display:flex; align-items:center; justify-content:center; overflow:hidden; position:relative;">
      <!-- Scanline overlay -->
      <div style="position:absolute; inset:0; background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(255,255,255,0.015) 2px,rgba(255,255,255,0.015) 4px); pointer-events:none; z-index:2;"></div>

      <!-- CRT vignette -->
      <div style="position:absolute; inset:0; background:radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.6) 100%); pointer-events:none; z-index:3;"></div>

      <div style="position:relative; z-index:4; width:680px; padding:32px;">

        <!-- Header row: Avatar + Name + Archetype -->
        <div style="display:flex; align-items:flex-start; gap:20px; margin-bottom:20px;">
          <!-- Pixel avatar block -->
          <div style="width:100px; height:100px; border:3px solid ${archetype?.color || '#8b5cf6'}; border-radius:12px; background:linear-gradient(135deg, #1e1b4b, #312e81); display:flex; align-items:center; justify-content:center; font-size:52px; box-shadow:0 0 20px ${archetype?.color || '#8b5cf6'}40, inset 0 0 20px rgba(0,0,0,0.3);">
            ${archetype?.emoji || '🎭'}
          </div>

          <div style="flex:1;">
            <div style="font-family:'Silkscreen',monospace; font-size:22px; font-weight:700; color:white; text-shadow:0 0 10px rgba(139,92,246,0.5);">${p.name || 'Player'}</div>
            <div style="font-family:'Silkscreen',monospace; font-size:11px; color:${archetype?.color || '#a78bfa'}; margin-top:2px;">${archetype?.name || 'Unknown Archetype'}</div>
            <div style="font-size:10px; color:#64748b; margin-top:4px; font-style:italic;">"${funTitle}"</div>

            <!-- Alignment + Rarity -->
            <div style="display:flex; gap:8px; margin-top:8px;">
              <span class="p-tag" style="background:#1e1b4b; color:#a78bfa; border:1px solid #4c1d95;">${alignment}</span>
              <span class="p-tag" style="background:#1a1a2e; color:#fbbf24; border:1px solid #92400e;">★ ${rarity}% Rare</span>
            </div>
          </div>

          <!-- QR-like ID block -->
          <div style="text-align:right;">
            <div style="font-family:'Silkscreen',monospace; font-size:8px; color:#475569; background:#1a1a2e; padding:4px 8px; border-radius:4px; border:1px solid #334155;">
              ID: ${(p.id || 'XXX').toString().slice(0, 12)}
            </div>
          </div>
        </div>

        <!-- Main content: 2 columns -->
        <div style="display:flex; gap:20px;">

          <!-- Left: Radar + Stats -->
          <div style="flex:1;">
            <!-- Pentagon Radar Chart -->
            <div style="background:#1a1a2e; border:1px solid #2d2b55; border-radius:12px; padding:12px; text-align:center; margin-bottom:12px;">
              <div style="font-family:'Silkscreen',monospace; font-size:9px; color:#64748b; letter-spacing:1px; margin-bottom:4px;">PERSONALITY RADAR</div>
              ${svgPentagonRadar(radarScores, radarLabels, radarColors, 190)}
            </div>

            <!-- Power Stats -->
            <div style="background:#1a1a2e; border:1px solid #2d2b55; border-radius:12px; padding:12px;">
              <div style="font-family:'Silkscreen',monospace; font-size:9px; color:#64748b; letter-spacing:1px; margin-bottom:8px;">POWER STATS</div>
              ${b5Order.map(k => `
                <div style="display:flex; align-items:center; gap:6px; margin-bottom:6px;">
                  <span style="font-size:14px;">${TRAIT_EMOJIS[k]}</span>
                  <span style="font-family:'Silkscreen',monospace; font-size:8px; color:${TRAIT_COLORS[k]}; width:28px;">${TRAIT_SHORT[k]}</span>
                  ${xpBar(b5[k] || 0, TRAIT_COLORS[k], 110)}
                  <span style="font-family:'Silkscreen',monospace; font-size:9px; font-weight:700; color:white; width:28px; text-align:right;">${fmt(b5[k], 0)}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Right: Fun cards -->
          <div style="flex:1; display:flex; flex-direction:column; gap:10px;">

            <!-- Superpower -->
            <div style="background:linear-gradient(135deg,#1e1b4b,#2d1b69); border:1px solid #4c1d95; border-radius:12px; padding:14px;">
              <div style="font-family:'Silkscreen',monospace; font-size:9px; color:#a78bfa; letter-spacing:1px;">⚡ SUPERPOWER</div>
              <div style="font-size:13px; font-weight:700; color:white; margin-top:4px;">${superpower}</div>
            </div>

            <!-- Kryptonite -->
            <div style="background:linear-gradient(135deg,#1a0a0a,#2d1b1b); border:1px solid #7f1d1d; border-radius:12px; padding:14px;">
              <div style="font-family:'Silkscreen',monospace; font-size:9px; color:#f87171; letter-spacing:1px;">💀 KRYPTONITE</div>
              <div style="font-size:13px; font-weight:700; color:white; margin-top:4px;">${weakness}</div>
            </div>

            <!-- Spirit Animal -->
            <div style="background:linear-gradient(135deg,#0a1a0a,#1b2d1b); border:1px solid #166534; border-radius:12px; padding:14px;">
              <div style="font-family:'Silkscreen',monospace; font-size:9px; color:#4ade80; letter-spacing:1px;">🌿 SPIRIT ANIMAL</div>
              <div style="font-size:18px; font-weight:700; color:white; margin-top:4px;">${spiritAnimal}</div>
            </div>

            <!-- Trivia Stats -->
            <div style="background:#1a1a2e; border:1px solid #2d2b55; border-radius:12px; padding:14px;">
              <div style="font-family:'Silkscreen',monospace; font-size:9px; color:#64748b; letter-spacing:1px; margin-bottom:8px;">📊 QUICK TRIVIA</div>

              <div style="display:flex; justify-content:space-between; padding:4px 0; border-bottom:1px solid #2d2b55;">
                <span style="font-size:10px; color:#94a3b8;">Strongest Trait</span>
                <span style="font-size:10px; font-weight:700; color:${TRAIT_COLORS[topTrait]};">${TRAIT_EMOJIS[topTrait]} ${TRAIT_LABELS[topTrait]}</span>
              </div>
              <div style="display:flex; justify-content:space-between; padding:4px 0; border-bottom:1px solid #2d2b55;">
                <span style="font-size:10px; color:#94a3b8;">Growth Area</span>
                <span style="font-size:10px; font-weight:700; color:${TRAIT_COLORS[botTrait]};">${TRAIT_EMOJIS[botTrait]} ${TRAIT_LABELS[botTrait]}</span>
              </div>
              <div style="display:flex; justify-content:space-between; padding:4px 0; border-bottom:1px solid #2d2b55;">
                <span style="font-size:10px; color:#94a3b8;">Overall Score</span>
                <span style="font-size:10px; font-weight:700; color:#fbbf24;">${fmt(p.overallScore, 0)}%</span>
              </div>
              ${compatName ? `
              <div style="display:flex; justify-content:space-between; padding:4px 0;">
                <span style="font-size:10px; color:#94a3b8;">Most Compatible</span>
                <span style="font-size:10px; font-weight:700; color:#38bdf8;">🤝 ${compatName.split(' ')[0]}</span>
              </div>` : ''}
            </div>

            <!-- Vibe Check -->
            <div style="background:linear-gradient(135deg,#312e81,#4c1d95); border:1px solid #6d28d9; border-radius:12px; padding:14px; text-align:center;">
              <div style="font-family:'Silkscreen',monospace; font-size:9px; color:#c4b5fd; letter-spacing:1px;">✨ VIBE CHECK</div>
              <div style="font-size:12px; font-weight:700; color:white; margin-top:6px;">${vibeCheck}</div>
              <div style="font-size:9px; color:#a78bfa; margin-top:6px; font-style:italic;">no cap, ${(p.name || 'you').split(' ')[0]} is ${funTitle.toLowerCase()}</div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:16px; padding-top:12px; border-top:1px solid #2d2b55;">
          <div style="font-family:'Silkscreen',monospace; font-size:8px; color:#475569;">GBA PERSONALITY CARD v2.0</div>
          <div style="display:flex; gap:6px;">
            <span class="p-tag" style="background:linear-gradient(135deg,#6d28d9,#ec4899); color:white; border:none; font-size:7px; padding:3px 10px;">screenshot & share this slay ✨</span>
          </div>
          <div style="font-family:'Silkscreen',monospace; font-size:8px; color:#475569;">${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</div>
        </div>
      </div>
    </div>
  `;
}
