# Game-Based Assessment Report System

A React-based web application that processes raw game scores from game-based psychological assessments and generates print-ready PDF reports with interactive dashboards.

---

## Features

- **Multi-domain assessment reports** — Cognitive, Neuropsychological, Personality (Big Five), and Combined
- **Batch & individual modes** — Process a cohort and generate per-participant or group reports
- **Interactive dashboard** — Charts, radar plots, animated domain cards, and dark mode
- **Gamification tab** — XP/level system, skill tree, achievement badges, leaderboard, and improvement ideation
- **Cutoff evaluation** — Configurable pass/fail criteria per domain with verdict page appended to each report
- **Print-ready A4 output** — HTML-to-print reports with page breaks, headers, and footers
- **Dark mode** — Persisted via `localStorage`

---

## Tech Stack

| Layer | Library |
|-------|---------|
| UI Framework | React 19 + Vite 5 |
| Styling | Tailwind CSS 3.4 |
| Component Library | ShadCN UI (Radix UI primitives) |
| Charts | ECharts (echarts-for-react), Chart.js |
| Animation | Framer Motion |
| File Parsing | SheetJS (xlsx) |
| Icons | Lucide React |

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Installation

```bash
git clone https://github.com/JUN1078/reportimprovement.git
cd reportimprovement
npm install
```

### Development

```bash
npm run dev
# App available at http://localhost:5173
```

### Production Build

```bash
npm run build
# Output in /dist — serve with any static host
npm run preview   # preview the production build locally
```

---

## Project Structure

```
src/
├── App.jsx                        # Root component, view router
├── hooks/
│   └── useAppState.js             # Global state (useReducer)
├── components/
│   ├── UploadPanel.jsx            # XLSX file drop zone
│   ├── BatchTable.jsx             # Cohort overview table
│   ├── CutoffPanel.jsx            # Pass/fail cutoff configuration
│   ├── SettingsBar.jsx            # Report type / mode / language controls
│   ├── ReportViewer.jsx           # Triggers HTML report generation + print
│   ├── InteractiveReport.jsx      # Interactive dashboard with tabs
│   └── interactive/               # Sub-components (gauge, domain card, counter)
├── lib/
│   ├── data-processor.js          # XLSX → participant data model
│   ├── personality-processor.js   # Personality XLSX parsing
│   ├── cutoff-evaluator.js        # Pass/fail evaluation logic
│   ├── report-utils.js            # Shared HTML building blocks + cutoffResultPage
│   ├── cognitive-report.js        # Cognitive report generator
│   ├── neuro-report.js            # Neuropsychological report generator
│   ├── personality-report.js      # Personality report generator
│   ├── combined-report.js         # Combined report generator
│   └── usercard-report.js         # User card page generator
└── data/
    ├── game-config.js             # Domain definitions, STEN bounds, band config
    ├── cognitive-narratives.js    # Text narratives per cognitive domain/band
    ├── neuro-narratives.js        # Text narratives per neuro domain/band
    ├── disclaimer.js              # Disclaimer HTML block
    └── reading-guide.js           # How-to-read-this-report HTML block
```

---

## Input File Format

The app accepts `.xlsx` raw score files named with this convention:

```
raw_scores_<game_key>_<YYYYMMDD>.xlsx
```

Supported game keys: `balloon`, `card_game`, `face_game`, `hard_or_easy_task`, `keypress_game`, `length_game`, `mallet_math`, `match_blast`, `object_turn`, `odd_one_out`, `reverse_retention`, `speed_sorting`, `target_shooter`, `tower`

Personality file must contain `personality` or `scoring personality` in the filename.

Each file must have columns: `participant_id`, `participant_name`, and game-specific score columns.

---

## Cutoff Configuration

The cutoff panel lets you define minimum thresholds:

| Setting | Description |
|---------|-------------|
| `cogMin` | Minimum overall cognitive percentile (0–100) |
| `neuroMin` | Minimum overall neuro percentile (0–100) |
| `logic` | `AND` (all criteria must pass) or `OR` (any one passes) |
| `domainMins` | Per-domain minimum band label (`Superior`, `High Average`, `Average`, `Low Average`) |

When `applied: true`, a **Cutoff Evaluation Page** is appended to every individual report showing the verdict and a per-criterion breakdown.

---

## CMS Integration Guide

This app is a **pure frontend SPA** — it runs entirely in the browser with no backend. Integrating it with a CMS requires choosing one of the patterns below.

---

### Pattern 1 — Embed as a Micro-frontend (Recommended)

Deploy the built app as a standalone static asset and embed it inside your CMS-powered site via an `<iframe>` or a Web Component wrapper.

**Step 1 — Build and deploy to a static host:**

```bash
npm run build
# Upload /dist to S3, Vercel, Netlify, or your web server
```

**Step 2 — Embed in your CMS page:**

```html
<iframe
  src="https://your-static-host.com/report-app/"
  width="100%"
  height="900px"
  frameborder="0"
  allow="downloads"
></iframe>
```

This works with **WordPress**, **Strapi**, **Contentful**, **Sanity**, and any CMS that allows custom HTML blocks.

---

### Pattern 2 — API-backed Data Feed (Headless CMS)

Instead of uploading XLSX files manually, pre-process scores server-side and pass participant data directly into the app via URL query params or `postMessage`.

**Step 1 — Expose processed data from your CMS backend:**

Your CMS API should return data matching the app's internal participant shape:

```json
{
  "participants": {
    "P001": {
      "id": "P001",
      "name": "Jane Doe",
      "overallCognitive": 72,
      "overallNeuro": 65,
      "cognitiveScores": {
        "workingMemory": 80,
        "processingSpeed": 68,
        "attention": 75,
        "executiveFunction": 70,
        "reasoning": 82
      },
      "neuroScores": {
        "motorSpeed": 60,
        "impulseControl": 71,
        "spatialMemory": 65,
        "reactionTime": 58
      }
    }
  },
  "participantList": [{ "id": "P001", "name": "Jane Doe" }]
}
```

**Step 2 — Load data via `postMessage`:**

In [src/hooks/useAppState.js](src/hooks/useAppState.js), add a `message` event listener to receive data from the parent CMS page:

```js
// Add inside useAppState, after initialState declaration
useEffect(() => {
  const handler = (event) => {
    if (event.data?.type === 'LOAD_ASSESSMENT_DATA') {
      dispatch({ type: 'SET_DATA', payload: {
        data: event.data.cognitiveData,
        personalityData: event.data.personalityData,
        firstParticipant: event.data.firstParticipant,
      }});
    }
  };
  window.addEventListener('message', handler);
  return () => window.removeEventListener('message', handler);
}, []);
```

Then from your CMS page:

```js
const iframe = document.querySelector('#report-iframe');
iframe.contentWindow.postMessage({
  type: 'LOAD_ASSESSMENT_DATA',
  cognitiveData: dataFromCmsApi,
  personalityData: personalityDataFromCmsApi,
  firstParticipant: 'P001',
}, '*');
```

---

### Pattern 3 — WordPress Plugin

Wrap the built app as a WordPress shortcode.

**Step 1** — Copy the `/dist` folder to your WordPress theme or plugin:

```
wp-content/plugins/gba-reports/
├── gba-reports.php
└── dist/           ← copied from npm run build
```

**Step 2** — Register the shortcode in `gba-reports.php`:

```php
<?php
/**
 * Plugin Name: GBA Report System
 * Description: Game-Based Assessment reporting app
 * Version: 1.0.0
 */

function gba_reports_shortcode($atts) {
    $plugin_url = plugin_dir_url(__FILE__);
    wp_enqueue_script('gba-reports', $plugin_url . 'dist/assets/index-*.js', [], null, true);
    wp_enqueue_style('gba-reports', $plugin_url . 'dist/assets/index-*.css');

    return '<div id="root" style="min-height:80vh;"></div>';
}
add_shortcode('gba_reports', 'gba_reports_shortcode');
```

**Step 3** — Add `[gba_reports]` to any page or post.

---

### Pattern 4 — Strapi / Headless CMS with REST

Use Strapi (or any headless CMS with a REST API) to store and serve raw score data, then have the report app fetch it on load.

**Step 1 — Strapi content type** (`assessment-result`):

```json
{
  "participantId": "string",
  "participantName": "string",
  "overallCognitive": "integer",
  "overallNeuro": "integer",
  "cognitiveScores": "json",
  "neuroScores": "json",
  "personalityScores": "json",
  "assessmentDate": "date"
}
```

**Step 2 — Fetch on app init** (add to [src/hooks/useAppState.js](src/hooks/useAppState.js)):

```js
// Replace XLSX upload with API fetch
const loadFromCMS = useCallback(async (apiUrl, authToken) => {
  dispatch({ type: 'SET_PROCESSING', payload: true });
  try {
    const res = await fetch(`${apiUrl}/api/assessment-results?populate=*`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    const json = await res.json();

    // Transform Strapi shape → app's data model
    const participants = {};
    json.data.forEach(item => {
      const p = item.attributes;
      participants[p.participantId] = {
        id: p.participantId,
        name: p.participantName,
        overallCognitive: p.overallCognitive,
        overallNeuro: p.overallNeuro,
        cognitiveScores: p.cognitiveScores,
        neuroScores: p.neuroScores,
      };
    });

    dispatch({ type: 'SET_DATA', payload: {
      data: { participants, participantList: Object.values(participants) },
      firstParticipant: Object.keys(participants)[0],
    }});
  } catch (err) {
    dispatch({ type: 'SET_ERROR', payload: err.message });
  }
}, []);
```

---

### Pattern 5 — Report Generation as a Service (Node.js API)

Extract the report generators as a backend service that returns HTML/PDF via a REST endpoint.

**Step 1 — Create a Node.js API wrapper:**

```js
// server.js  (Node.js + Express)
import express from 'express';
import { generateCognitiveReport } from './src/lib/cognitive-report.js';
import { DEFAULT_BAND_CFG } from './src/data/game-config.js';

const app = express();
app.use(express.json());

app.post('/api/report/cognitive', (req, res) => {
  const { participant, allParticipants, isIndividual, cutoff } = req.body;
  const bandCfg = DEFAULT_BAND_CFG;

  try {
    const html = generateCognitiveReport(
      participant,
      allParticipants,
      isIndividual,
      cutoff,
      bandCfg
    );
    // Wrap in a full HTML document for printing/PDF conversion
    res.send(`<!DOCTYPE html><html><body>${html}</body></html>`);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3001, () => console.log('Report API running on :3001'));
```

**Step 2 — Convert to PDF using Puppeteer:**

```bash
npm install puppeteer
```

```js
import puppeteer from 'puppeteer';

app.post('/api/report/cognitive/pdf', async (req, res) => {
  const html = generateCognitiveReport(/* ... */);
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });
  const pdf = await page.pdf({ format: 'A4', printBackground: true });
  await browser.close();
  res.set('Content-Type', 'application/pdf');
  res.send(pdf);
});
```

Your CMS can then call `POST /api/report/cognitive/pdf` and store or stream the PDF to the end user.

---

## Environment Variables

No environment variables are required for the default local setup. If connecting to a backend API (Pattern 4/5), create a `.env.local` file:

```env
VITE_API_BASE_URL=https://your-cms-api.com
VITE_API_TOKEN=your_secret_token
```

Access in code as `import.meta.env.VITE_API_BASE_URL`.

---

## License

Internal use. All rights reserved.
