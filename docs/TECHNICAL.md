# Technical Document
## GBA Report Studio — Architecture & Implementation Guide

**Version:** 2.0
**Date:** 2026-03-13
**Stack:** React 19 + Vite 5 + Tailwind CSS 3.4 + Chart.js 4 + SheetJS

---

## 1. Architecture Overview

### 1.1 System Architecture (Report Generation Pipeline)

```
Assessment Data
      ↓
Backend API
      ↓
Gamified Report UI (Web)
      ↓
Render Report Template
      ↓
Headless Browser
      ↓
PDF Export
```

- The web UI becomes the source of truth for the PDF, ensuring the exported report matches the product UI exactly.
- Report generation can run entirely client-side (browser print) or server-side via headless browser for batch export.

### 1.2 Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend Framework | React | 19.2.4 |
| SSR / App Framework | (Optional) Next.js | 15+ |
| Build Tool | Vite | 5.4.21 |
| CSS | Tailwind CSS + PostCSS + Autoprefixer | 3.4 |
| Component Library | ShadCN UI | (latest) |
| Animation | Framer Motion | (latest) |
| Charts | Chart.js | 4.4.0+ |
| Data Parsing | SheetJS (xlsx) | 0.18.5 |
| State | React Hooks (custom `useAppState`) | — |
| Report Engine | Legacy IIFE modules on `window.*` (migrating to React) | — |

### 1.3 Visualization Layer (Game-like Look)

To make the report feel like a game dashboard, the UI should use strong visual libraries and gamification elements.

**Core UI technologies**
- React (component-based, animation-friendly)
- Next.js (optional, for SSR/SEO or server-side export)
- TailwindCSS + ShadCN UI (clean SaaS-style dashboards)

**Example gamified components**
- Score Card
- Level Badge
- XP Progress Bar
- Achievement Badge
- Rank Tier
- Radar Chart

### 1.4 Charts for Gamified Reports

Gamified reports rely heavily on visual analytics.

**Recommended chart libraries**
- **ECharts** (best for analytics dashboards)
  - Supports radar charts, heatmaps, complex visualizations
- **Chart.js** (simple + lightweight)
  - Good for bar charts, radar charts, line charts
- **Recharts** (best with React)
  - Good for modern SaaS dashboard visuals

**Example radar chart**
Leadership      78
Teamwork        82
Creativity      69
Risk Taking     73
Focus           88

Displayed as a radar chart for quick profile scanning.

### 1.5 Animation Layer (Game Feel)

To create game-like feedback, use animation libraries.

**Recommended**
- Framer Motion

**Example animations**
- Score counting animation
- XP progress bar filling
- Badge unlock animation
- Level up animation

### 1.6 PDF Rendering Layer

Once the UI is rendered, export to PDF.

**Best tools**
- Playwright
- Puppeteer

**Why**
- Chrome rendering engine
- Perfect A4 formatting
- Full CSS support
- Charts render perfectly

**Example**
```js
await page.pdf({
  format: 'A4',
  printBackground: true,
});
```

### 1.7 Backend Layer (optional)

For server-side processing (batch export, persistent storage), use:

- **Runtime**: Node.js
- **Framework**: NestJS (structured architecture, scalable, microservices-friendly)

### 1.8 Database (optional)

Recommended:
- PostgreSQL

Example schema:
- Users
- Assessments
- GameSessions
- Scores
- Competencies
- ReportResults
- Badges
- Achievements

### 1.9 Queue System (for large HR report generation)

If HR generates 1000+ reports, use a queue.

Recommended:
- Redis
- BullMQ

Flow:
```
Request report
     ↓
Queue job
     ↓
Worker generate PDF
     ↓
Store in cloud
```

### Design Principles

1. **Privacy-first**: Zero server communication. All data processing is client-side.
2. **IIFE-to-React bridge**: Report generators are legacy IIFE modules attached to `window.*`, called from React via `dangerouslySetInnerHTML`. This allows gradual migration without rewriting generators.
3. **A4 page system**: Reports use discrete `.page` div wrappers at 794px × 1123px (A4 at 96dpi) with print CSS mapping to 210mm × 297mm.
4. **Code-split bundles**: XLSX, Chart.js, and React are separate chunks for faster initial load.

---

## 2. Project Structure

```
E:\AI PROJECT\Sample Report\
├── index.html                          # SPA shell (loads scripts, mounts #root)
├── package.json                        # Dependencies & scripts
├── vite.config.js                      # Vite bundler config
├── tailwind.config.js                  # Tailwind theme
├── postcss.config.js                   # PostCSS plugins
│
├── src/
│   ├── main.jsx                        # React DOM root → <App />
│   ├── App.jsx                         # Root layout, state orchestration
│   ├── index.css                       # Global CSS: themes, A4 pages, print, rv2
│   │
│   ├── hooks/
│   │   └── useAppState.js              # Central state management hook
│   │
│   ├── lib/
│   │   ├── data-processor.js           # XLSX parsing, percentile, STEN, domains
│   │   ├── report-utils.js             # Shared HTML/SVG builders
│   │   ├── cognitive-report.js         # Cognitive Hero report generator
│   │   ├── neuro-report.js             # Neuroscience Arcade report generator
│   │   ├── personality-report.js       # Big Five Personality report generator
│   │   ├── personality-processor.js    # Personality XLSX parser
│   │   ├── legacy-bridge.js            # Syncs IIFE modules to window.*
│   │   └── i18n.js                     # i18n stubs (en, id, ar, zh)
│   │
│   └── components/
│       ├── Header.jsx                  # Top nav, view switcher, dark/light toggle
│       ├── UploadPanel.jsx             # Drag-drop file input, game checklist
│       ├── SettingsBar.jsx             # Report type, mode, language, bands
│       ├── CutoffPanel.jsx             # Cutoff criteria UI
│       ├── BatchTable.jsx              # Sortable participant table
│       └── ReportViewer.jsx            # Report rendering & export
│
├── js/                                 # Legacy IIFE versions (fallback)
├── css/
│   ├── app.css                         # Legacy Carbon Design styles
│   └── personality.css                 # Pixel art / arcade styling
│
├── img/                                # Logos and report images
│   ├── Logo_Full Color - transparent.png  # Level Up logo
│   ├── Anvensana Logo.png              # Anvesana Research logo
│   ├── cognitive report.png            # Cognitive Hero report logo
│   └── Nuro Report.png                 # Neuro Arcade report logo
│
├── avatarduty-master/                  # SVG avatar layers
│   └── avatarduty-master/ui/           # faces, shirts, eyes, mouths, hair, beards
│
├── rawscore/                           # Sample XLSX data files
│   └── raw_scores_{GAME}_{DATE}.xlsx   # 14 game files
│
├── raw score personality/              # Personality scoring file
│   └── Scoring Personality.xlsx
│
└── docs/
    ├── PRD.md                          # Product Requirements Document
    └── TECHNICAL.md                    # This file
```

---

## 3. Data Flow Pipeline

### 3.1 File Upload → Detection

```
User drops .xlsx files → useAppState.addFiles()
  ↓
For each file:
  ├── isPersonalityFile(f) → true  → setPersonalityFile(f)
  └── getGameKey(fileName)  → key  → setFiles({...files, [key]: f})
```

**Game key extraction**: Filename pattern `raw_scores_{GAME}_{DATE}.xlsx` → extract `{GAME}` as key.

**All 14 recognized game keys:**
| Category | Game Keys |
|----------|----------|
| Cognitive (7) | `target_shooter`, `reverse_retention`, `mallet_math`, `odd_one_out`, `object_turn`, `match_blast`, `speed_sorting` |
| Neuro (7) | `balloon`, `card_game`, `face_game`, `hard_or_easy_task`, `keypress_game`, `length_game`, `tower` |

### 3.2 Processing Pipeline

```
useAppState.process()
  ├── Cognitive/Neuro: DataProcessor.processFiles(fileArray)
  │     ├── Parse each XLSX → extract rows per participant
  │     ├── extractMetrics(gameKey, rows) → primaryScore + secondary fields
  │     ├── computePercentile(allScores, value) → 1–99 (half-rank)
  │     ├── percentileToSten(pct) → 1–10
  │     ├── Aggregate by domain (mean of game percentiles)
  │     └── Return { participants, batchNorms, gameData }
  │
  └── Personality: PersonalityProcessor.processFile(file)
        ├── Parse XLSX → extract facet % columns
        ├── Compute Big Five (facet averages)
        ├── Assign archetype (highest trait)
        └── Return { participants, participantList }
```

### 3.3 Report Generation

```
ReportViewer (React component)
  ├── Sync window globals (REPORT_LANG, BAND_CFG, MANIFEST_THRESHOLD)
  ├── useMemo → call window.{Type}Report.generate(pData, allParticipants, isIndiv, cutoff)
  │     └── Returns HTML string with .page divs, inline styles, canvas[data-chart]
  ├── dangerouslySetInnerHTML={{ __html: reportHtml }}
  └── useEffect → init Chart.js canvases from data-chart attributes
```

### 3.4 Export

```
PDF:  window.print() → browser print dialog → @media print CSS applies
HTML: Blob([reportHtml]) → URL.createObjectURL → <a>.click() download
```

---

## 4. Scoring Methodology

### 4.1 Percentile Computation (Capitani, 1997)

Half-rank method — standard for neuropsychological assessments:

```javascript
function computePercentile(allScores, value) {
  const valid = allScores.filter(s => !isNaN(s));
  const below = valid.filter(s => s < value).length;
  const equal = valid.filter(s => s === value).length;
  return Math.min(99, Math.max(1,
    Math.round(((below + 0.5 * equal) / valid.length) * 100)
  ));
}
```

- **Reference population**: Current batch only (intra-sample norming)
- **Range**: Clamped 1–99

### 4.2 STEN Conversion (Standard Ten)

Maps percentile → 1–10 scale via cumulative normal distribution:

```javascript
const STEN_BOUNDS = [2.3, 6.7, 15.9, 30.9, 50.0, 69.1, 84.1, 93.3, 97.7];

function percentileToSten(pct) {
  for (let i = 0; i < STEN_BOUNDS.length; i++) {
    if (pct < STEN_BOUNDS[i]) return i + 1;
  }
  return 10;
}
```

| STEN | Percentile Range | Classification | Color |
|------|-----------------|----------------|-------|
| 1–2 | < 6.7% | Below Average | `#da1e28` |
| 3 | 6.7–15.9% | Low Average | `#8a3800` |
| 4–6 | 15.9–84.1% | Average | `#b28600` |
| 7–8 | 84.1–97.7% | High Average | `#198038` |
| 9–10 | > 97.7% | Superior | `#0f62fe` |

### 4.3 Band Classification

Configurable thresholds (default: t1=91, t2=75, t3=25, t4=10):

```javascript
function getClassification(pct) {
  if (pct >= bandCfg.t1) return { label: 'Superior', color: '#0f62fe' };
  if (pct >= bandCfg.t2) return { label: 'High Average', color: '#198038' };
  if (pct >= bandCfg.t3) return { label: 'Average', color: '#b28600' };
  if (pct >= bandCfg.t4) return { label: 'Low Average', color: '#8a3800' };
  return { label: 'Below Average', color: '#da1e28' };
}
```

### 4.4 Manifest Classification (Cognitive Only)

Binary classification based on configurable threshold (default: 50th percentile):

| Classification | Condition | Badge |
|---------------|-----------|-------|
| High Manifest (HM) | Percentile > threshold | Green `#198038` |
| Low Manifest (LM) | Percentile ≤ threshold | Red `#da1e28` |

No "Moderate" category exists.

### 4.5 Domain Aggregation

**Cognitive Domains (6):**

| Domain | Contributing Games | CHC Construct |
|--------|-------------------|---------------|
| Working Memory | Reverse Retention + Mallet Math | Gwm |
| Attention & Inhibitory Control | Target Shooter | Gs |
| Visual Reasoning | Odd One Out | Gf |
| Spatial Processing | Object Rotation | Gv |
| Executive Function & Planning | Match Blast | Gv-Vz |
| Cognitive Flexibility | Speed Sorting | Gc |

**Neuro Domains (7):**

| Domain | Game | Paradigm |
|--------|------|----------|
| Risk Taking | Balloon | BART |
| Strategic Planning | Tower | Tower of Hanoi |
| Effort Motivation | Hard or Easy Task | EEfRT |
| Decision Making | Card Game | IGT |
| Psychomotor Speed | Keypress Game | Finger tapping |
| Perceptual Speed | Length Game | Length discrimination |
| Emotion Recognition | Face Game | ERT |

**Domain score** = Mean percentile of contributing games
**Overall score** = Mean of domain percentiles

### 4.6 Personality Scoring (Big Five)

**Absolute scoring** (not percentile-based):

| Big Five Domain | Formula |
|----------------|---------|
| Openness | (Intelect% + Inquisitiveness%) / 2 |
| Conscientiousness | (Orderliness% + Self-discipline%) / 2 |
| Extraversion | (Assertiveness% + Sociability%) / 2 |
| Agreeableness | (Empathy% + Altruism%) / 2 |
| Emotional Stability | Emotional Stability% (direct) |

**Note:** XLSX column is `Intelect%` (typo, missing 'l') — handled in parser.

**Absolute Level Classification:**

| Level | Score Range |
|-------|-----------|
| Very High | ≥ 80 |
| High | ≥ 65 |
| Moderate | ≥ 40 |
| Low | ≥ 25 |
| Very Low | < 25 |

---

## 5. Data Structures

### 5.1 ParticipantData (Cognitive/Neuro)

```typescript
interface ParticipantData {
  id: string;
  name: string;
  email: string;
  company: string;

  // Raw game metrics
  metrics: Record<GameKey, {
    primaryScore: number;
    [gameSpecificField: string]: number;
  }>;

  // Percentiles (batch-relative, 1–99)
  percentiles: Record<GameKey, number>;

  // STENs (1–10)
  stens: Record<GameKey, number>;

  // Domain scores (averaged game percentiles)
  cognitiveScores: {
    workingMemory: number;
    attention: number;
    visualReasoning: number;
    spatialProcessing: number;
    executiveFunction: number;
    cognitiveFlexibility: number;
  };
  neuroScores: {
    riskTaking: number;
    strategicPlanning: number;
    effortMotivation: number;
    decisionMaking: number;
    psychomotorSpeed: number;
    perceptualSpeed: number;
    emotionRecognition: number;
  };

  // Domain STENs
  cognitiveSten: Record<CogDomain, number>;
  neuroSten: Record<NeuroDomain, number>;

  // Overall
  overallCognitive: number;       // Mean domain percentile
  overallCognitiveSten: number;   // STEN of overall
  overallNeuro: number;
  overallNeuroSten: number;
}
```

### 5.2 PersonalityParticipant

```typescript
interface PersonalityParticipant {
  id: string;
  name: string;

  bigFive: {
    openness: number;            // 0–100 absolute
    conscientiousness: number;
    extraversion: number;
    agreeableness: number;
    emotionalStability: number;
  };

  facets: {
    intellect: number;
    inquisitiveness: number;
    orderliness: number;
    selfDiscipline: number;
    assertiveness: number;
    sociability: number;
    empathy: number;
    altruism: number;
    emotionalStability: number;
  };

  dominantTrait: string;
  secondTrait: string;
  lowestTrait: string;

  archetype: {
    name: string;          // "The Visionary", "The Achiever", etc.
    emoji: string;
    tagline: string;
    strengths: string[];
    challenges: string[];
    workStyle: string;
    teamRole: string;
  };

  profilePattern: string;
  overallScore: number;
}
```

### 5.3 Cutoff Configuration

```typescript
interface CutoffConfig {
  cogMin: number;               // Global cognitive min percentile (0 = disabled)
  neuroMin: number;             // Global neuro min percentile
  logic: 'AND' | 'OR';         // Combination logic
  domainMins: Record<string, number>;     // Per-domain min percentile
  domainManifest: Record<string, 'hm' | 'lm'>;  // Per-domain manifest requirement
}
```

### 5.4 Application State

```typescript
interface AppState {
  // UI
  view: 'upload' | 'results';
  reportMode: 'individual' | 'batch';
  reportType: 'cognitive' | 'neuro' | 'personality';
  selectedParticipant: string;
  darkMode: boolean;

  // Data
  files: Record<GameKey, File>;
  data: ProcessedData | null;
  personalityFile: File | null;
  personalityData: PersonalityData | null;

  // Settings
  reportLang: 'en' | 'id' | 'ar' | 'zh';
  bandCfg: { t1: number; t2: number; t3: number; t4: number };
  manifestThreshold: number;    // Default: 50
  cutoff: CutoffConfig;
  analyzeFlags: { cognitive: boolean; neuro: boolean; personality: boolean };

  // Status
  processing: boolean;
  error: string | null;
}
```

---

## 6. Component Architecture

### 6.1 Component Tree

```
<App>
  ├── <Header />                    # Logo, nav, dark/light toggle
  │
  ├── view === 'upload'
  │   ├── <UploadPanel />           # File drag-drop, game checklist
  │   ├── <SettingsBar />           # Report type, mode, language, bands
  │   ├── <CutoffPanel />          # Domain-level filters
  │   └── <BatchTable />           # Participant list + scores
  │
  └── view === 'results'
      └── <ReportViewer />         # Report HTML + export buttons
```

### 6.2 Component Interfaces

**App.jsx** — Root component
- Owns all state via `useAppState()` hook
- Passes props down to all children
- Syncs `bandCfg`, `manifestThreshold`, `reportLang` to `window.*`
- Layout: `min-h-screen bg-surface` with `max-w-[1600px]` main content

**Header.jsx**
```
Props: view, setView, data, darkMode, setDarkMode
```

**UploadPanel.jsx**
```
Props: files, personalityFile, addFiles, removeFile, process,
       analyzeFlags, setAnalyzeFlags, processing, error, canProcess
```

**SettingsBar.jsx**
```
Props: reportType, setReportType, reportMode, setReportMode,
       selectedParticipant, setSelectedParticipant, data, personalityData,
       reportLang, setReportLang, bandCfg, setBandCfg,
       manifestThreshold, setManifestThreshold
```

**CutoffPanel.jsx**
```
Props: cutoff, setCutoff, manifestThreshold
```

**BatchTable.jsx**
```
Props: data, manifestThreshold, cutoff, onSelectParticipant
```

**ReportViewer.jsx**
```
Props: data, reportType, reportMode, selectedParticipant,
       reportLang, manifestThreshold, bandCfg, personalityData, cutoff
```

### 6.3 Window Globals (IIFE Bridge)

Report generators are legacy IIFE modules synced to `window.*` via `legacy-bridge.js`:

```javascript
window.DataProcessor       // XLSX parsing, metrics, percentiles
window.CognitiveReport     // .generate(pData, allParticipants, isIndiv, cutoff)
window.NeuroReport         // .generate(pData, allParticipants, isIndiv, cutoff)
window.PersonalityReport   // .generate(pData, allParticipants, isIndiv)
window.PersonalityProcessor // .processFile(file)
window.ReportUtils         // Shared HTML/SVG builders

// Settings globals (synced from React state)
window.BAND_CFG            // { t1, t2, t3, t4 }
window.MANIFEST_THRESHOLD  // number (default 50)
window.REPORT_LANG         // string (default 'en')
```

---

## 7. Report Generation Engine

### 7.1 Generator Interface

All three report generators follow the same pattern:

```javascript
// Cognitive & Neuro
window.CognitiveReport.generate(
  pData,           // ParticipantData | null (null = batch mode)
  allParticipants, // Record<id, ParticipantData>
  isIndividual,    // boolean
  cutoff           // CutoffConfig
) → string         // HTML with .page divs

// Personality
window.PersonalityReport.generate(
  pData,           // PersonalityParticipant | null
  allParticipants, // Record<id, PersonalityParticipant>
  isIndividual     // boolean
) → string
```

### 7.2 Report Page Structure

Each report returns HTML with multiple `.page` divs, each representing an A4 page:

```html
<div class="page cover-page">...</div>       <!-- Full-bleed cover -->
<div class="page">...</div>                   <!-- Demographics -->
<div class="page">...</div>                   <!-- Disclaimer -->
<div class="page">...</div>                   <!-- Executive Summary -->
<div class="page">...</div>                   <!-- Domain Details (repeated) -->
<div class="page">...</div>                   <!-- Batch Comparison -->
<div class="page">...</div>                   <!-- Recommendations -->
```

### 7.3 Cognitive Report Pages (Individual)

| Page | Content |
|------|---------|
| 0 | **Cover**: Gradient background, participant name, overall STEN, Level Up + Anvesana logos |
| 1 | **Demographics**: Participant info table, "Apa itu Cognitive Assessment?" box, 6 domain descriptions, scoring method, "Catatan Penting" warning |
| 2 | **Disclaimer**: Methodology, usage guidelines, confidentiality |
| 3 | **Executive Summary**: Top 2 strengths, top 2 development areas, radar chart, key metrics |
| 4 | **Domain Details**: Per-domain STEN bar, bell curve SVG, game metrics, HM/LM narrative, interpretation |
| 5 | **Batch Comparison**: Ranking card, per-domain comparison table (STEN vs batch avg vs gap), gap bar chart |
| 6 | **Gap-Based Recommendations**: Critical gaps (>1 STEN below), moderate gaps, strengths, development plan |

### 7.4 Neuro Report Pages (Individual)

Same structure as Cognitive, with 7 neuro domains instead of 6 cognitive domains.

### 7.5 Personality Report Pages (Individual — 17 pages)

| Page | Content |
|------|---------|
| 0 | Cover (purple gradient, avatar, archetype badge) |
| 1–2 | Demographics + Big Five overview table |
| 3 | Executive Summary (top traits, growth areas) |
| 4–8 | Domain Deep Dives (Openness, Conscientiousness, Extraversion, Agreeableness, Emotional Stability) |
| 9 | Communication Style |
| 10 | Team Dynamics |
| 11 | Leadership Profile |
| 12 | Stress Response |
| 13 | Career Fit |
| 14 | Development Roadmap |
| 15 | Hiring Recommendation |
| 16 | Methodology |
| 17 | User Card (arcade-styled profile card) |

### 7.6 Batch Comparison Algorithm

```javascript
// For each domain:
const domainScores = Object.values(allParticipants).map(p => p.cognitiveSten[domain]);
const batchAvg = mean(domainScores);
const batchSD  = stdDev(domainScores);
const gap      = participantSten - batchAvg;

// Ranking
const sorted = Object.entries(allParticipants)
  .sort((a, b) => b[1].overallCognitiveSten - a[1].overallCognitiveSten);
const rank = sorted.findIndex(([id]) => id === participantId) + 1;

// Gap categorization
if (gap < -1.0)      → "Critical Gap"     (red, needs immediate action)
else if (gap < 0)     → "Moderate Gap"     (amber, monitoring needed)
else                  → "Strength"          (green, leverage this)
```

### 7.7 Chart.js Integration

Charts are embedded as canvas elements with JSON config:

```html
<canvas data-chart='{"type":"radar","data":{...},"options":{...}}'
        width="400" height="300"></canvas>
```

After render, `ReportViewer.jsx` initializes them:

```javascript
useEffect(() => {
  const canvases = containerRef.current.querySelectorAll('canvas[data-chart]');
  canvases.forEach(c => {
    const cfg = JSON.parse(c.dataset.chart);
    if (cfg && window.Chart) new window.Chart(c, cfg);
  });
}, [reportHtml]);
```

---

## 8. CSS Architecture

### 8.1 Theme System

CSS custom properties for dark/light mode:

```css
:root, .dark {
  --brand: #6366f1;
  --surface: #0f172a;
  --surface-2: #1e293b;
  --surface-3: #334155;
  --text-primary: #e2e8f0;
  --muted: #94a3b8;
  --border: rgba(148,163,184,.15);
}

.light {
  --surface: #f8fafc;
  --surface-2: #e2e8f0;
  --text-primary: #0f172a;
  --muted: #64748b;
}
```

### 8.2 A4 Page System

**Screen display:**
```css
.page {
  width: 794px;           /* 210mm at 96dpi */
  min-height: 1123px;     /* 297mm at 96dpi */
  padding: 40px 48px;
  box-sizing: border-box;
  background: white;
  margin: 0 auto 20px;
  box-shadow: 0 1px 12px rgba(0,0,0,0.08);
  position: relative;
  overflow: hidden;
}
```

**Print:**
```css
@page { size: A4; margin: 0; }

@media print {
  * {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  /* Force white backgrounds on React shell */
  #root, #root > div, #root > div > main,
  [class*="bg-surface"], [class*="min-h-screen"] {
    background: white !important;
    margin: 0 !important;
    padding: 0 !important;
    max-width: none !important;
    width: 100% !important;
  }

  .page {
    width: 210mm;
    min-height: 297mm;
    padding: 12mm 15mm;
    margin: 0;
    page-break-after: always;
    break-after: page;
    box-shadow: none;
  }

  .page.cover-page {
    padding: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
  }

  .no-print { display: none !important; }
}
```

### 8.3 Report V2 (rv2) CSS Classes

| Class | Purpose |
|-------|---------|
| `.page` | A4 page wrapper (794px × 1123px) |
| `.page.cover-page` | Full-bleed cover (no padding) |
| `.hdr` | Page header with gradient background |
| `.sc` | Section colored header (icon + title) |
| `.cd` | Card (white bg, border, rounded) |
| `.sten` | STEN bar visualization (10 segments) |
| `.g2`, `.g3` | 2-column / 3-column grid layouts |
| `.bd` | Badge (variants: `-s` superior, `-h` high, `-a` average, `-l` low, `-b` below) |
| `.mr` | Metric row (flex layout for KPI cards) |
| `.sum-box` | Summary box (green=strengths, orange=development) |
| `.str`, `.dv` | Strength / Development item lists |

### 8.4 Personality CSS

Separate styling system for arcade aesthetic:

| Class | Purpose |
|-------|---------|
| `.p-cover` | Arcade cover with scanlines grid |
| `.p-avatar-wrap` | Avatar frame with glow + corners |
| `.p-b5-row` | Big Five facet bar row |
| `.p-facet-card` | Facet detail with colored left border |
| `.p-tag` | Pixel-art styled tags (box-shadow) |
| `.p-user-card` | Arcade user profile card |

Fonts: **Silkscreen** (pixel art), **Plus Jakarta Sans** (body text)

---

## 9. Shared Utilities (report-utils.js)

### Key Functions

```javascript
// Formatting
fmt(v, decimals=1)    → "7.5" or "N/A"
pct(v)                → "75th"
classify(percentile)  → { label, color, bg }

// Page Structure
pageHeader(sectionTitle, pageNum, reportTitle) → HTML
pageFooter(pageNum, totalPages, name)          → HTML
coverPage(opts)        → HTML (full-bleed cover with logos, participant info)

// Visualizations
bellCurveSVG(percentile, width, height) → SVG string
  // Normal distribution curve
  // Shaded area up to percentile marker
  // Band cutoff markers at 9, 24, 74, 90

scoreScaleBar(percentile) → HTML
  // Horizontal gradient bar with pointer

domainRow(label, sublabel, percentile, color) → HTML
  // Bar chart + classification badge + numeric score
```

### Constants

```javascript
LOGO_LEVELUP   = 'img/Logo_Full Color - transparent.png'
LOGO_ANVESANA  = 'img/Anvensana Logo.png'
LOGO_COGNITIVE = 'img/cognitive report.png'
LOGO_NEURO     = 'img/Nuro Report.png'
```

---

## 10. Game-Specific Metric Extraction

### Cognitive Games

| Game | Primary Score | Extraction Method |
|------|--------------|-------------------|
| target_shooter | Total Score | Last non-null Total Score row |
| reverse_retention | Total Score | Last non-null Total Score row |
| mallet_math | Total Score | Last non-null Total Score row |
| odd_one_out | Total Score | Last non-null Total Score row |
| object_turn | Total Score | Last non-null Total Score row |
| match_blast | Total Score | Last non-null Total Score row |
| speed_sorting | Total Score | Last non-null Total Score row |

### Neuro Games

| Game | Primary Score | Secondary Metrics |
|------|--------------|-------------------|
| balloon | Adjusted BART Score | totalEarnings, exploded, safe, totalPumps |
| card_game | Net Score | deckA/B/C/D %, advantageous, disadvantageous, avgRT |
| face_game | Accuracy % | avgRT, correct, total |
| hard_or_easy_task | Hard Proportion | easyProp, avgRT |
| keypress_game | Total Keypress | avgSpeed, speed1, speed3, meanIKI, sdIKI |
| length_game | Accuracy % | avgRT, correct, total |
| tower | Efficiency % | avgRatio, avgPlanningTime |

---

## 11. Build Configuration

### Vite Config

```javascript
// vite.config.js
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': '/src' }
  },
  server: {
    watch: {
      ignored: ['**/carbon-main/**']  // Prevent scanning git submodules
    }
  },
  optimizeDeps: {
    entries: ['src/main.jsx'],
    exclude: ['@carbon/web-components']  // Not used in React build
  },
  build: {
    rollupOptions: {
      input: path.resolve(__dirname, 'index.html'),
      output: {
        manualChunks: {
          xlsx: ['xlsx'],          // ~200KB — loaded on demand
          chartjs: ['chart.js'],   // ~150KB — loaded on demand
          react: ['react', 'react-dom']  // ~40KB
        }
      }
    }
  }
});
```

### NPM Scripts

```json
{
  "dev": "vite",          // Dev server (HMR, http://localhost:5173)
  "build": "vite build",  // Production build → dist/
  "preview": "vite preview" // Preview production build
}
```

### Output Structure

```
dist/
├── index.html
└── assets/
    ├── react-[hash].js      # React + React-DOM chunk
    ├── xlsx-[hash].js       # SheetJS chunk
    ├── chartjs-[hash].js    # Chart.js chunk
    ├── index-[hash].js      # App code
    └── index-[hash].css     # Tailwind + custom CSS
```

---

## 12. Internationalization (i18n)

### Supported Languages

| Code | Language | Direction | Status |
|------|----------|-----------|--------|
| `en` | English | LTR | Stub |
| `id` | Bahasa Indonesia | LTR | Primary (report narratives) |
| `ar` | Arabic | RTL | Stub |
| `zh` | Chinese | LTR | Stub |

### Implementation

- Report narratives (domain interpretations, recommendations) are hardcoded in Indonesian
- `reportLang` controls text direction (`dir="rtl"` for Arabic)
- `window.REPORT_LANG` synced from React state
- Full i18n support is planned but not yet implemented beyond stubs

---

## 13. Cutoff & Qualification System

### Qualification Evaluation

```javascript
function evaluateCutoff(participant, cutoff) {
  const fails = [];

  // Global checks
  if (cutoff.cogMin > 0 && participant.overallCognitive < cutoff.cogMin)
    fails.push('Cog below');
  if (cutoff.neuroMin > 0 && participant.overallNeuro < cutoff.neuroMin)
    fails.push('Neuro below');

  // Per-domain numeric minimums
  for (const [key, minVal] of Object.entries(cutoff.domainMins)) {
    if (participant.scores[key] < minVal) fails.push(`${key} below`);
  }

  // Per-domain manifest requirements (cognitive only)
  for (const [key, type] of Object.entries(cutoff.domainManifest)) {
    const score = participant.cognitiveScores[key];
    if (type === 'hm' && score <= manifestThreshold) fails.push(`${key} not HM`);
    if (type === 'lm' && score > manifestThreshold) fails.push(`${key} not LM`);
  }

  // AND: all must pass. OR: at least one must pass.
  return cutoff.logic === 'AND' ? fails.length === 0 : fails.length < totalFilters;
}
```

---

## 14. Known Issues & Technical Debt

| Issue | Description | Impact |
|-------|-----------|--------|
| Personality XLSX typo | Column `Intelect%` missing an 'l' | Handled in parser, but fragile if upstream fixes the typo |
| IIFE-to-React bridge | Report generators are legacy IIFE, not React components | Limits composability; HTML strings prevent React hydration |
| Avatar double-nesting | Path `avatarduty-master/avatarduty-master/ui/` | Confusing directory structure |
| No external norms | Only intra-sample norming (current batch) | Can't compare against company/role benchmarks |
| Chart.js in print | Canvas elements may not render in all print scenarios | Some browsers skip canvas in print; SVG fallback needed |
| Large batch reports | 50+ participant batch → many pages, slow print rendering | May need pagination or chunked export |
| i18n stubs only | Narratives hardcoded in Indonesian | Full localization requires content translation |

---

## 15. Security Considerations

- **No server communication**: All data stays in browser memory
- **No persistent storage**: Data is lost on page refresh (by design)
- **XLSX parsing**: SheetJS handles file parsing; malformed files may cause parsing errors but no injection risk
- **`dangerouslySetInnerHTML`**: Report HTML is generated internally (not from user input), so XSS risk is minimal
- **No authentication**: Single-user tool; no access control needed

---

## 16. Performance Characteristics

| Operation | Expected Time | Notes |
|-----------|--------------|-------|
| XLSX parse (single file) | < 500ms | SheetJS in-memory parsing |
| Percentile computation (100 participants) | < 100ms | O(n²) per game, acceptable for typical batch sizes |
| Individual report generation | < 2s | HTML string concatenation + Chart.js config |
| Batch report generation (50 participants) | < 8s | Iterates all participants for statistics |
| Print rendering | 2–5s | Browser layout engine; depends on page count |
| Chart.js canvas init | < 500ms | Per-report, after DOM paint |

---

## 17. Glossary

| Term | Definition |
|------|-----------|
| **STEN** | Standard Ten scale (1–10, mean 5.5, SD 2) |
| **Percentile** | Rank relative to batch (1–99), Capitani half-rank method |
| **Manifest** | Behavioral trait presence: High (>threshold) or Low (≤threshold) |
| **Band** | Classification tier (Superior, High Avg, Average, Low Avg, Below) |
| **CHC** | Cattell-Horn-Carroll theory of cognitive abilities |
| **IGT** | Iowa Gambling Task — decision-making under uncertainty |
| **BART** | Balloon Analogue Risk Task — risk-taking measurement |
| **EEfRT** | Effort Expenditure for Rewards Task — motivation assessment |
| **ERT** | Emotion Recognition Task — facial affect identification |
| **IIFE** | Immediately Invoked Function Expression — legacy module pattern |
| **rv2** | Report V2 — current CSS class prefix for report styling |

---

*Document maintained by Level Up × Anvesana Research Institute*
