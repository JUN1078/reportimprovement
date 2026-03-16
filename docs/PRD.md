# Product Requirements Document
## GBA Report Studio — Game-Based Assessment Report Generator

**Version:** 2.0
**Date:** 2026-03-13
**Authors:** Level Up × Anvesana Research Institute
**Status:** Active Development

---

## 1. Product Overview

### Vision
GBA Report Studio transforms raw game-based assessment data into clinically-grounded, publication-quality reports — enabling HR professionals, psychologists, and L&D teams to make data-driven talent decisions with confidence.

### Problem Statement
Organizations using game-based psychometric tools receive raw XLSX exports with hundreds of data rows per game. Without specialized tools, turning those scores into interpretable insights requires manual calculation, statistical expertise, and significant time investment. This creates a bottleneck between data collection and decision-making.

### Solution
A browser-based SPA that ingests raw game score files, applies clinical-grade percentile norming and STEN scoring, generates richly visualized multi-page reports with batch comparison and gap-based recommendations, and exports them as standalone PDF or HTML — all without a backend or data leaving the user's machine.

### Target Users

| Persona | Role | Primary Need |
|---|---|---|
| **Talent Assessor** | HR / Recruiter | Filter and rank candidates by cognitive & personality fit |
| **Organizational Psychologist** | Clinical / R&D | Clinically valid normed reports for individual feedback |
| **L&D Consultant** | Learning & Development | Identify team strengths, growth areas, training fit |
| **Research Analyst** | Anvesana Research | Batch analysis across cohort, archetype distribution |

### Key Differentiators
- **Dual scoring**: Capitani (1997) half-rank percentile + STEN (Standard Ten, 1–10) scoring
- **Privacy-first**: All computation runs in the browser; no data leaves the client
- **Triple assessment**: Cognitive + Neuro + Personality in one unified tool
- **Batch comparison**: Per-domain gap analysis with candidate ranking and gap-based recommendations
- **Export-ready**: A4 print-optimized multi-page reports (PDF via browser print / standalone HTML)

---

## 2. Product Scope

### In Scope (v2.0)
- Cognitive Hero Assessment (7 games → 6 domains, 7-page individual report)
- Neuroscience Arcade Assessment (7 games → 7 domains, 7-page individual report)
- Personality Assessment — Big Five (9 facets → 5 domains, 17-page individual / 3-page batch)
- Individual + Batch report modes for all three assessment types
- **Batch Comparison page** — per-domain participant vs batch average, ranking, gap chart
- **Gap-based Recommendations** — critical gaps, moderate gaps, strengths, development plan
- **Enhanced Demographics page** — assessment definition, domain overview, important notes
- Candidate filtering with multi-domain cutoff thresholds (percentile + Manifest)
- STEN-based scoring with configurable band thresholds
- A4-optimized print CSS with zero-margin page layout
- PDF and HTML export
- Dark/Light mode UI
- Multi-language support (en, id, ar, zh)

### Out of Scope (v2.0)
- User authentication / multi-user accounts
- Cloud storage / remote data processing
- Longitudinal / time-series tracking across assessments
- Custom game integration (only the 14 predefined games supported)
- API or headless report generation
- External norm databases (company/role norms — planned v3.0)

---

## 2.1 Report Output & Structure

### Report types (per participant)
- **Personality Report** (Big Five)
- **Cognitive Report** (Cognitive Hero)
- **Neuro Report** (Neuroscience Arcade)
- **Combined Summary Report** (aggregates key results across Personality + Cognitive + Neuro)

### Core report structure (all types)
- **Cover**: candidate name, ID, assessment date, version, confidentiality notice
- **Demographics**: age, gender, role, company, assessment context, data source
- **Disclaimer & Interpretation**: norming method, limitations, clinical use guidance, privacy note
- **Executive Summary + Job Fit**: strengths, development areas, overall fitness score, fit-to-role narrative
- **Domain sections**: score tables + charts (radar, bar, progress), narrative insights per domain
- **Appendix**: raw score tables, glossary of terms, methodology notes

### Input data expectations
- Raw files are submitted in the following folder structure (example paths):
  - `e:\AI PROJECT\REPORT IMPROVEMENT\raw_score_personality\` — personality export(s) (Big Five)
  - `e:\AI PROJECT\REPORT IMPROVEMENT\rawscore\` — cognitive + neuro game exports
- Files are XLSX, matching the existing game export schema used by the current assessment platform.

### Acceptance criteria (report output)
- User can select which report type(s) to generate for each participant
- Generated PDFs match the UI design and use consistent gamified styling
- The Combined Summary report includes a dedicated “fitness with job/position” section that explains how the participant compares to role expectations

---

## 3. Success Metrics

| Metric | Target |
|---|---|
| Report generation time (individual) | < 3 seconds |
| Report generation time (batch, 50 participants) | < 10 seconds |
| Supported file formats | XLSX only (SheetJS) |
| Minimum participants for norming | 5 (warn if < 10) |
| Report fidelity on A4 PDF | Zero layout overflow per page |
| Browser support | Chrome, Edge, Firefox (latest 2 versions) |
| Print output | No black sidebars, no blank pages, correct A4 sizing |

---

## 4. Epics & User Stories

---

### EPIC 1 — Data Ingestion & Processing

**Goal:** Allow users to upload raw game score files and produce a clean, normalized participant dataset ready for reporting.

**Acceptance Criteria (Epic level):**
- Supports up to 14 XLSX files (any subset accepted)
- Extracts participant identity and primary metric per game
- Applies Capitani (1997) half-rank percentile across all uploaded participants
- Converts percentiles to STEN (Standard Ten, 1–10 scale)
- Aggregates game-level scores into domain scores (Cognitive + Neuro)
- Surfaces upload progress and validation feedback in real time

---

#### US-1.1 — File Upload via Drag & Drop
> **As a** Talent Assessor,
> **I want to** drag and drop multiple XLSX raw score files onto the app,
> **so that** I can quickly load game data without navigating file dialogs.

**Acceptance Criteria:**
- Drop zone is visible and highlighted on drag-over
- Accepts `.xlsx` files only; rejects other file types with a clear error message
- Multiple files can be dropped simultaneously
- Each valid file appears in the checklist with a ✓ status icon
- Counter updates: "X / 14 files loaded"

**Priority:** Must Have | **Story Points:** 3

---

#### US-1.2 — File Checklist & Validation Feedback
> **As a** Talent Assessor,
> **I want to** see which game files I've uploaded and which are still missing,
> **so that** I know exactly what data will be included in the report.

**Acceptance Criteria:**
- Checklist lists all 14 expected game files (7 cognitive, 7 neuro)
- Uploaded files show ✓ with filename; missing files show ○ placeholder
- Process button is disabled until at least 1 file is uploaded
- If fewer than 14 files are uploaded, a notice indicates partial data
- Analysis toggle checkboxes: Cognitive, Neuro, Personality

**Priority:** Must Have | **Story Points:** 2

---

#### US-1.3 — Automatic Score Extraction per Game
> **As a** system,
> **I want to** automatically extract the primary performance metric per participant per game,
> **so that** norming and reporting use the correct score.

**Acceptance Criteria:**
- Each game maps to a defined primary score column (e.g., `Total Score` last non-null row, or game-specific metric)
- Participant ID propagates across multi-row game entries (fills down)
- Name, email, and company are extracted alongside scores
- Game-specific secondary metrics extracted (e.g., BART: adjustedScore, totalEarnings; IGT: netScore, deckA/B/C/D)
- Unknown game files are ignored with a console warning

**Priority:** Must Have | **Story Points:** 5

---

#### US-1.4 — Clinical Percentile Norming
> **As an** Organizational Psychologist,
> **I want to** see each participant's score expressed as a percentile against the current batch,
> **so that** I can interpret performance relative to peers using a clinically valid method.

**Acceptance Criteria:**
- Uses Capitani (1997) half-rank formula: `(below + 0.5 × equal) / n × 100`
- Percentile range clamped to 1–99
- Norming reference is the current uploaded batch (intra-sample)
- Percentile is calculated per game and per domain
- Warning shown if batch size < 10 participants

**Priority:** Must Have | **Story Points:** 5

---

#### US-1.5 — STEN Score Conversion
> **As an** Organizational Psychologist,
> **I want to** see STEN (Standard Ten) scores alongside percentiles,
> **so that** I can communicate results using the internationally recognized 1–10 scale.

**Acceptance Criteria:**
- STEN derived from percentile via cumulative normal distribution lookup
- STEN boundaries: [2.3, 6.7, 15.9, 30.9, 50.0, 69.1, 84.1, 93.3, 97.7]
- STEN scale: 1 (lowest) to 10 (highest), mean ≈ 5.5, SD ≈ 2
- Color-coded STEN badges in reports and tables
- STEN used as primary display metric in report pages

**Priority:** Must Have | **Story Points:** 3

---

#### US-1.6 — Domain Score Aggregation
> **As a** Talent Assessor,
> **I want to** see each participant's performance summarized into cognitive and neuro domain scores,
> **so that** I can quickly assess strengths and gaps without reviewing each game individually.

**Acceptance Criteria:**
- **Cognitive domains** (6): Working Memory, Attention & Inhibitory Control, Visual Reasoning, Spatial Processing, Executive Function & Planning, Cognitive Flexibility — each mapped to 1–2 games
- **Neuro domains** (7): Risk Taking, Strategic Planning, Effort Motivation, Decision Making, Psychomotor Speed, Perceptual Speed, Emotion Recognition
- Domain score = mean percentile of contributing games
- Domain STEN = STEN conversion of domain percentile
- Overall Cognitive Score = mean of 6 domain percentiles
- Overall Neuro Score = mean of 7 domain percentiles

**Priority:** Must Have | **Story Points:** 3

---

### EPIC 2 — Participant Management & Filtering

**Goal:** Enable users to browse the full participant cohort and filter candidates based on configurable performance cutoffs.

---

#### US-2.1 — Batch Summary Table
> **As a** Talent Assessor,
> **I want to** see all participants in a summary table with their domain scores,
> **so that** I can quickly compare performance across the cohort.

**Acceptance Criteria:**
- Table shows all participants with: Name, all 13 domain STEN scores, Overall Cognitive STEN, Overall Neuro STEN
- Each score is color-coded by STEN classification band
- Table is sortable by any column (click header)
- Search by name
- Quick-action "View" button per row → navigates to individual report
- HM/LM count column (# domains above/below manifest threshold)

**Priority:** Must Have | **Story Points:** 5

---

#### US-2.2 — Performance Band Classification with Editable Thresholds
> **As a** Talent Assessor,
> **I want to** see performance classified into labeled bands with visual color coding and be able to edit band thresholds inline,
> **so that** I can interpret scores at a glance and calibrate bands to my organization's standards.

**Acceptance Criteria:**
- 5 bands displayed in the **Percentile Classification Legend** panel:

  | Band | Color | Default Threshold |
  |---|---|---|
  | Superior | Blue `#0f62fe` | ≥ 91st %ile |
  | High Average | Green `#198038` | ≥ 75th – 90th %ile |
  | Average | Amber `#b28600` | ≥ 25th – 74th %ile |
  | Low Average | Brown `#8a3800` | ≥ 10th – 24th %ile |
  | Below Average | Red `#da1e28` | ≤ 9th %ile |

- Each band threshold is **editable via inline number input** directly in settings
- Band thresholds update globally (table, reports, filtering) when changed
- Norming attribution: *"Clinical half-rank percentile (Capitani, 1997). STEN scoring (Standard Ten, 1–10). Scores reflect relative standing within the current assessment batch."*

**Priority:** Must Have | **Story Points:** 3

---

#### US-2.3 — Candidate Selection Cut-Off Panel
> **As a** Talent Assessor,
> **I want to** configure minimum classification thresholds per domain using a dedicated collapsible panel,
> **so that** I can screen candidates against standardized benchmarks in a single view.

**Acceptance Criteria:**

**Global Controls:**
- `MIN. COGNITIVE CLASSIFICATION` — sets minimum across all cognitive domains
- `MIN. NEURO CLASSIFICATION` — same for all neuro domains
- `QUALIFICATION LOGIC` dropdown: AND (all must pass) or OR (any passes)
- `Apply Filter` button (primary) + `Reset All` button (secondary)

**Cognitive Domain Section** (6 individual dropdowns):
- Working Memory, Attention, Visual Reasoning, Spatial Processing, Executive Function, Cognitive Flexibility
- Options: `— Any —`, `Below Average`, `Low Average`, `Average`, `High Average`, `Superior`
- Additional Manifest options: `High Manifest`, `Low Manifest` (cognitive only)

**Neuro Domain Section** (7 individual dropdowns):
- Risk Taking, Strategic Planning, Effort Motivation, Decision Making, Psychomotor Speed, Perceptual Speed, Emotion Recognition

**Filter Behavior:**
- AND: candidate must meet ALL set thresholds
- OR: candidate must meet AT LEAST ONE threshold
- Qualified badge: "X / Y candidates qualified"
- Red-bordered cells for failing domains

**Priority:** Must Have | **Story Points:** 8

---

#### US-2.4 — Per-Row Filter Feedback in Participant Table
> **As a** Talent Assessor,
> **I want to** see which specific domain scores fail the threshold for each candidate,
> **so that** I understand exactly why a candidate is disqualified.

**Acceptance Criteria:**
- Score cells below threshold show red border
- Disqualified rows are visually distinct
- Qualified rows show green pass indicator
- Filter feedback updates on Apply Filter

**Priority:** Must Have | **Story Points:** 3

---

#### US-2.5 — Participant Selector for Individual Reports
> **As a** Talent Assessor,
> **I want to** select a specific participant from a dropdown,
> **so that** I can generate an individual report for just that person.

**Acceptance Criteria:**
- Dropdown populated after data processing
- Participant listed as "Name (ID)"
- Selecting a participant immediately updates the report preview
- Dropdown visible only when "Individual" mode is active

**Priority:** Must Have | **Story Points:** 2

---

### EPIC 3 — Cognitive Hero Assessment Report

**Goal:** Generate a richly visualized Cognitive Hero Assessment report with STEN scoring, batch comparison, and gap-based recommendations. Supports **Manifest Classification** (High/Low per domain) and **STEN + Percentile scoring**.

---

#### US-3.1 — Individual Cognitive Report Generation (7 pages)
> **As an** Organizational Psychologist,
> **I want to** generate a multi-page individual cognitive report for a selected participant,
> **so that** I can provide them with detailed, personalized feedback on their cognitive profile.

**Acceptance Criteria:**
- Report pages:
  1. **Cover** — Gradient background, participant name, overall STEN, logos
  2. **Demographics & Assessment Info** — Participant details, assessment definition box ("Apa itu Cognitive Assessment?"), 6-domain overview descriptions, total subtest count, scoring method, norming reference, "Catatan Penting" warning box
  3. **Disclaimer** — Methodology and usage guidelines
  4. **Executive Summary** — Top strengths, development areas, key metrics, radar chart
  5. **Domain Detail Pages** — One page per domain with STEN bar, bell curve, game metrics, high/low manifest descriptions, interpretation narrative
  6. **Batch Comparison** — Ranking cards, per-domain comparison table (Your STEN vs Batch Avg vs Gap), visual gap chart
  7. **Gap-Based Recommendations** — Critical gaps (>1 STEN below batch), moderate gaps, strengths, development plan (short-term 0–3 months, medium-term 3–12 months)
- A4-sized pages with proper print pagination
- Pages numbered with participant name in footer

**Priority:** Must Have | **Story Points:** 13

---

#### US-3.2 — Cognitive Domain Bell Curve Visualization
> **As an** Organizational Psychologist,
> **I want to** see each participant's score placed on a normal distribution bell curve,
> **so that** I and the participant can visually understand their standing relative to the norm.

**Acceptance Criteria:**
- SVG bell curve rendered inline per domain page
- Participant's percentile marked with a vertical line and score label
- Shaded region shows the participant's band
- Percentile bands labeled on x-axis (1, 10, 25, 75, 91, 99)

**Priority:** Must Have | **Story Points:** 5

---

#### US-3.3 — Cognitive Radar Chart (Profile Overview)
> **As a** Talent Assessor,
> **I want to** see a radar chart of all 6 cognitive domain scores,
> **so that** I can spot strengths and blind spots at a glance.

**Acceptance Criteria:**
- Chart.js radar with 6 axes (one per domain)
- Axes scaled 0–100 (percentile) or 1–10 (STEN)
- Chart title includes participant name
- Dual overlay: participant score + batch average

**Priority:** Must Have | **Story Points:** 3

---

#### US-3.4 — Narrative Interpretation per Domain
> **As a** Organizational Psychologist,
> **I want to** see a written interpretation of each domain score at the participant's performance band,
> **so that** the report is self-explanatory for non-psychologist readers.

**Acceptance Criteria:**
- Each domain has 5 pre-written interpretations (Superior, High Average, Average, Low Average, Below Average)
- Appropriate band interpretation selected automatically based on STEN/percentile
- Interpretation includes: what the score means, everyday implications, developmental note
- Text in Bahasa Indonesia (primary) with i18n support

**Priority:** Must Have | **Story Points:** 5

---

#### US-3.5 — Batch Cognitive Report
> **As a** Research Analyst,
> **I want to** generate a batch cognitive report summarizing the entire cohort,
> **so that** I can present aggregate findings and group-level insights.

**Acceptance Criteria:**
- Batch report includes: Cover, Cohort Overview, Domain Distribution charts, Top/Bottom performers, Methodology
- Cohort statistics: mean, SD, range per domain
- Band distribution as grouped bar chart per domain
- Participant count prominently displayed

**Priority:** Must Have | **Story Points:** 8

---

#### US-3.6 — High / Low Manifest Behavioral Profile per Game
> **As an** Organizational Psychologist,
> **I want to** see each game's High Manifest and Low Manifest behavioral bullet points,
> **so that** I can communicate what the score means in practice.

**Acceptance Criteria:**
- Each domain page includes a **"Manifest Profile"** section
- Two columns: High Manifest behaviors + Low Manifest behaviors
- If participant percentile > manifest threshold → highlight High Manifest column (green)
- If participant percentile ≤ threshold → highlight Low Manifest column (red)
- No "Moderate" category — strictly binary classification
- CHC source citation: *(Schneider & McGrew, 2018)*

**Game-level mappings:**
| Game | CHC Construct | High Manifest | Low Manifest |
|---|---|---|---|
| Odd One Out | Fluid Reasoning (Gf) | Connects unrelated elements, abandons outdated hypotheses, accurate with minimal data | Sees isolated objects, needs explicit rules, stuck in familiar patterns |
| Balloon Burst | Processing Speed (Gs) | Fast numeric processing, systematic search/sorting | Slower under complexity, comparison errors on similar numbers |
| Reverse Retention | Working Memory (Gwm) | Large structured WM, manipulates without losing items | Limited WM, restricted manipulation |
| Speed Sorting | Comprehension-Knowledge (Gc) | Grasps concept nuances, strong vocabulary | Surface-level understanding, narrow domain info |
| Mallet Math | Quantitative Knowledge (Gq) | Tries multiple combinations, plans efficiently | Doesn't explore combinations, no planning |
| Match Blast | Visual-Spatial (Gv) | Identifies patterns quickly, mental simulation | Trial-and-error, partial simulation |
| Object Turn | Visual-Spatial (Gv) | Path orientation from multiple viewpoints | Single perspective, needs more time |

**Priority:** Must Have | **Story Points:** 8

---

#### US-3.7 — Binary Manifest Narrative in Cognitive Report
> **As an** Organizational Psychologist,
> **I want to** see a clinically-phrased narrative paragraph auto-selected per game,
> **so that** the report is ready to share without manual editing.

**Acceptance Criteria:**
- Per-game narrative selected by binary classification (percentile > 50 = High, ≤ 50 = Low)
- Narrative in Bahasa Indonesia (from Test Specification XLSX)
- Preceded by game's "Description in Report" subtitle
- CHC source citation shown as footnote

**Priority:** Must Have | **Story Points:** 5

---

#### US-3.8 — Batch Comparison Page (NEW in v2.0)
> **As a** Talent Assessor,
> **I want to** see how a candidate compares to the entire batch across all domains,
> **so that** I can make relative hiring decisions with quantitative evidence.

**Acceptance Criteria:**
- **Ranking cards**: Overall rank position (e.g., "#3 of 15"), Your STEN vs Batch Average vs Gap
- **Per-domain comparison table**:
  - Columns: Domain, Your STEN, Batch Average, Batch SD, Gap (Your – Avg), Position badge
  - Position badges: "Above Average", "Average", "Below Average"
  - Color-coded gap values (green positive, red negative)
- **Visual gap chart**: Horizontal bar per domain showing gap magnitude
- Page title: "Perbandingan dengan Batch (N=X)"

**Priority:** Must Have | **Story Points:** 8

---

#### US-3.9 — Gap-Based Recommendations (NEW in v2.0)
> **As an** Organizational Psychologist,
> **I want to** see specific recommendations driven by the gap between participant and batch average,
> **so that** development plans are targeted and evidence-based rather than generic.

**Acceptance Criteria:**
- **Critical gaps** (>1 STEN below batch): Red highlight, specific action steps with domain-specific exercises
- **Moderate gaps** (slightly below average): Amber highlight, monitoring suggestions
- **Strengths** (above batch average): Green highlight, leveraging recommendations
- **Development Plan Summary**:
  - Short-term (0–3 months): Focus areas for immediate improvement
  - Medium-term (3–12 months): Sustained development goals
- Domains sorted by gap magnitude (most critical first)

**Priority:** Must Have | **Story Points:** 5

---

#### US-3.10 — Enhanced Demographics Page (NEW in v2.0)
> **As a** Talent Assessor,
> **I want to** see a rich demographics page with assessment context and domain descriptions,
> **so that** report readers understand what was measured and why.

**Acceptance Criteria:**
- **Assessment Info Table**: Name, Email, Company, Date, Total Subtests, Scoring Method ("STEN + Persentil (Capitani, 1997)"), Norming Reference ("Intra-sample")
- **Assessment Definition Box**: Blue info panel explaining "Apa itu Cognitive Assessment?" with CHC theory reference
- **Domain Overview**: 6 domains with short descriptions of what each measures
- **Important Notes Box**: Yellow warning with "Catatan Penting" — explaining score interpretation caveats

**Priority:** Must Have | **Story Points:** 3

---

#### US-3.11 — Percentile Reference Group Selection (Future)
> **As a** Talent Assessor,
> **I want to** choose which reference group a participant's percentile is compared against,
> **so that** I can provide fair, context-appropriate norm comparisons.

**Acceptance Criteria:**
- Three reference modes: Batch (current), Company (historical), Role (job-specific)
- Norm file upload for Company/Role norms
- Bell curve labels show reference group: "vs. Company Norms — n=147"
- Fallback to Batch if norms unavailable

**Priority:** Should Have (v3.0) | **Story Points:** 13

---

#### US-3.12 — Manifest Classification in Cut-Off Panel
> **As a** Talent Assessor,
> **I want to** filter candidates by their Manifest classification per cognitive domain,
> **so that** I can shortlist only High Manifest candidates for specific competencies.

**Acceptance Criteria:**
- Cognitive domain dropdowns add: `High Manifest` (percentile > threshold), `Low Manifest` (≤ threshold)
- Configurable manifest threshold (default: 50th percentile)
- Manifest badge in table: HM = green, LM = red
- Neuro domains not affected (cognitive only)

**Priority:** Must Have | **Story Points:** 5

---

### EPIC 4 — Neuroscience Arcade Assessment Report

**Goal:** Generate a multi-page Neuro Arcade Assessment report covering 7 neuroscience domains with batch comparison and gap-based recommendations.

---

#### US-4.1 — Individual Neuro Report Generation (7 pages)
> **As an** Organizational Psychologist,
> **I want to** generate a multi-page individual neuro report,
> **so that** I can provide neuroscience-informed feedback on decision-making, risk, and motivation.

**Acceptance Criteria:**
- Same page structure as Cognitive (Cover, Demographics, Disclaimer, Executive Summary, Domain Details, Batch Comparison, Gap-Based Recommendations)
- 7 neuro domain pages: Risk Taking (BART), Decision Making (IGT), Emotion Recognition, Effort-Based Motivation, Psychomotor Speed, Perceptual Speed, Strategic Planning
- Each page shows domain-specific game insights (e.g., balloon counts, deck choices A/B/C/D, accuracy %)
- Neuro-specific color palette and branding
- Enhanced demographics with "Apa itu Neuroscience Assessment?" definition box

**Priority:** Must Have | **Story Points:** 13

---

#### US-4.2 — Game-Specific Behavioral Metrics Display
> **As an** Organizational Psychologist,
> **I want to** see raw behavioral metrics from each neuro game alongside the STEN score,
> **so that** I can understand what specific behaviors drove the score.

**Acceptance Criteria:**
- Balloon (BART): Adjusted Score, Total Earnings, Balloon count, Exploded/Safe counts
- Card Game (IGT): Gain/Loss, Net Score, Deck A/B/C/D %, Advantageous/Disadvantageous ratio, Avg RT
- Face Game (ERT): Accuracy %, Average RT, Correct count
- Hard or Easy Task (EEfRT): Hard-task proportion, Frequency, RT comparison
- Keypress Game: Total KP, Average Speed, Mean IKI, SD IKI
- Length Game: Accuracy %, Average RT, Correct/Total
- Tower of Hanoi: Average Ratio, Efficiency %, Planning Time

**Priority:** Should Have | **Story Points:** 5

---

#### US-4.3 — Neuro Radar Chart
> **As a** Talent Assessor,
> **I want to** see a 7-axis radar chart of neuro domain scores,
> **so that** I can compare neuro profiles across candidates.

**Acceptance Criteria:**
- Chart.js radar with 7 axes
- Participant score + batch average overlay
- Neuro color theme

**Priority:** Must Have | **Story Points:** 3

---

#### US-4.4 — Batch Neuro Report
> **As a** Research Analyst,
> **I want to** generate a batch neuro report for the cohort,
> **so that** I can identify collective patterns in decision-making and emotional processing.

**Acceptance Criteria:**
- Same structural requirements as Batch Cognitive (US-3.5)
- 7 domains with band distribution charts
- Cohort-level insights per domain

**Priority:** Must Have | **Story Points:** 8

---

#### US-4.5 — Neuro Batch Comparison Page (NEW in v2.0)
> **As a** Talent Assessor,
> **I want to** see batch comparison and gap analysis for neuro domains,
> **so that** I can identify relative strengths in decision-making and emotional competencies.

**Acceptance Criteria:**
- Same structure as Cognitive batch comparison (US-3.8)
- 7 neuro domains compared against batch averages
- Ranking, gap chart, position badges

**Priority:** Must Have | **Story Points:** 5

---

### EPIC 5 — Personality Assessment (Big Five)

**Goal:** Process Big Five personality data and generate arcade-styled individual profiles and batch archetype distribution reports.

---

#### US-5.1 — Personality XLSX Upload
> **As a** Talent Assessor,
> **I want to** upload the personality scoring file through a dedicated tab,
> **so that** personality data is managed separately from cognitive/neuro game data.

**Acceptance Criteria:**
- Dedicated personality file upload in the Upload panel
- Single file: `Scoring Personality.xlsx`
- File validation: expected facet columns present
- Note: XLSX column is `Intelect%` (typo — missing 'l'), handled by processor
- Success notification with participant count

**Priority:** Must Have | **Story Points:** 3

---

#### US-5.2 — Big Five Domain Computation
> **As a** system,
> **I want to** compute Big Five domain scores from personality facet percentages,
> **so that** each participant has a standardized five-factor profile.

**Acceptance Criteria:**
- Openness = (Intelect% + Inquisitiveness%) / 2
- Conscientiousness = (Orderliness% + Self-discipline%) / 2
- Extraversion = (Assertiveness% + Sociability%) / 2
- Agreeableness = (Empathy% + Altruism%) / 2
- Emotional Stability = Emotional Stability% (direct)
- Scores use **absolute levels** (Very High ≥80 / High ≥65 / Moderate ≥40 / Low ≥25 / Very Low <25), not intra-sample norming
- Dominant domain determines archetype assignment

**Priority:** Must Have | **Story Points:** 3

---

#### US-5.3 — Archetype Assignment
> **As a** Talent Assessor,
> **I want to** see each participant labeled with a personality archetype,
> **so that** I can quickly communicate personality fit using intuitive labels.

**Acceptance Criteria:**
- 5 archetypes:

  | Archetype | Trait | Emoji | Color |
  |---|---|---|---|
  | The Visionary | Openness | 🔭 | `#9b59b6` |
  | The Achiever | Conscientiousness | 🏆 | `#4169e1` |
  | The Leader | Extraversion | 🎯 | `#ff4757` |
  | The Helper | Agreeableness | 🤝 | `#2ecc71` |
  | The Anchor | Emotional Stability | ⚓ | `#f39c12` |

- Archetype = domain with highest score
- Tie-breaking: first in domain order wins

**Priority:** Must Have | **Story Points:** 2

---

#### US-5.4 — Individual Personality Report (17 pages)
> **As an** Organizational Psychologist,
> **I want to** generate a 17-page individual personality report with an avatar,
> **so that** participants receive an engaging, comprehensive personality profile.

**Acceptance Criteria:**
- Pages: Cover, Executive Summary, Big Five Overview, 5 Domain Deep Dives, Communication Style, Team Dynamics, Leadership Potential, Stress Response, Career Fit, Development Roadmap, Hiring Recommendation, Methodology, User Card
- Each domain deep dive: STEN gauge, facet breakdown, behavioral descriptors, strengths & watch-outs
- Enhanced demographics with "Apa itu Personality Assessment?" definition box, domain overview, "Catatan Penting" warning
- Avatar composed from layered SVG parts matching archetype
- Pixel-art / arcade aesthetic (Silkscreen font) on decorative elements; professional content sections

**Priority:** Must Have | **Story Points:** 21

---

#### US-5.5 — Avatar Generation
> **As a** Participant,
> **I want to** see a personalized avatar in my personality report,
> **so that** the report feels engaging and uniquely mine.

**Acceptance Criteria:**
- Avatar composed of layered SVGs: face (base) → shirt → eyes → mouth → hair → beard (male)
- SVG viewBox uniform (210×236px) so all layers align
- Avatar style/palette reflects archetype color
- Avatar appears on cover page and user card page

**Priority:** Should Have | **Story Points:** 5

---

#### US-5.6 — Batch Personality Report (3 pages)
> **As a** Research Analyst,
> **I want to** generate a 3-page batch personality report,
> **so that** I can present archetype distribution and team composition.

**Acceptance Criteria:**
- Page 1: Cover with cohort name and participant count
- Page 2: Archetype distribution — pie/donut chart showing % per archetype
- Page 3: Participant table with Big Five scores, archetype badge, overall average
- Color-coded archetype column

**Priority:** Must Have | **Story Points:** 8

---

### EPIC 6 — Report Viewer & Navigation

**Goal:** Provide a seamless in-app report viewing experience with toolbar controls.

---

#### US-6.1 — In-App Report Viewer
> **As a** Talent Assessor,
> **I want to** see the generated report rendered in the app before exporting,
> **so that** I can verify it looks correct without opening a separate window.

**Acceptance Criteria:**
- Report renders in a scrollable viewer panel
- A4 page boundaries visually shown (shadow / spacing between pages)
- Charts render fully before scroll
- Viewer switches to "Report" tab automatically after generation

**Priority:** Must Have | **Story Points:** 5

---

#### US-6.2 — Toolbar Quick Controls
> **As a** Talent Assessor,
> **I want to** switch report type, mode, and participant from the report viewer toolbar,
> **so that** I can compare reports quickly without returning to the upload tab.

**Acceptance Criteria:**
- Toolbar: Report Type (Cognitive / Neuro / Personality), Mode (Individual / Batch), Participant selector, Export buttons
- Changing any control updates the report in real time
- Report title shows current mode: "Individual Report — {Name}" or "Batch Report (N participants)"

**Priority:** Should Have | **Story Points:** 3

---

### EPIC 7 — Export & Delivery

**Goal:** Enable users to export finalized reports as PDF or standalone HTML files.

---

#### US-7.1 — Export to PDF (A4 Print-Optimized)
> **As a** Talent Assessor,
> **I want to** export the report as a PDF,
> **so that** I can share it with candidates, managers, or clients.

**Acceptance Criteria:**
- "Export PDF" button triggers `window.print()`
- A4 page size (210mm × 297mm), zero browser margins
- Print CSS forces white backgrounds on all React shell containers
- No black sidebars — all parent elements forced to `background: white`, `padding: 0`, `max-width: none`
- `.page` divs: `page-break-after: always`, `break-after: page`
- All charts and SVGs render correctly with `print-color-adjust: exact`
- `.no-print` elements hidden in print output
- Cover page: full-bleed, centered content

**Priority:** Must Have | **Story Points:** 3

---

#### US-7.2 — Export to Standalone HTML
> **As a** Research Analyst,
> **I want to** export the report as a self-contained HTML file,
> **so that** stakeholders can view it in any browser without internet access.

**Acceptance Criteria:**
- "Export HTML" button triggers file download
- Exported HTML: `<!DOCTYPE html>` wrapper with inline styles
- Filename: `report_{type}_{mode}.html`
- Opens correctly in Chrome, Edge, and Firefox

**Priority:** Must Have | **Story Points:** 5

---

### EPIC 8 — UI & Theming (NEW in v2.0)

**Goal:** Modern, accessible UI with dark/light mode support.

---

#### US-8.1 — Dark/Light Mode Toggle
> **As a** user,
> **I want to** switch between dark and light themes,
> **so that** I can work comfortably in different lighting conditions.

**Acceptance Criteria:**
- Toggle button in header
- Dark mode: slate backgrounds (#0f172a, #1e293b), light text
- Light mode: white/gray backgrounds (#f8fafc), dark text
- CSS variables for all theme colors
- Preference persisted (localStorage)

**Priority:** Should Have | **Story Points:** 3

---

#### US-8.2 — Responsive Layout (≥1280px)
> **As a** user,
> **I want to** use the app on various screen sizes,
> **so that** the interface remains usable on different monitors.

**Acceptance Criteria:**
- App UI responsive at ≥1280px width
- Report viewer not responsive by design (A4 fixed width 794px)
- Tailwind CSS responsive breakpoints used
- Maximum content width: 1600px, centered

**Priority:** Should Have | **Story Points:** 3

---

## 5. Non-Functional Requirements

| Requirement | Specification |
|---|---|
| **Performance** | Report generation < 3s individual, < 10s batch (50 participants) |
| **Privacy** | Zero server communication; all processing client-side |
| **Browser Compatibility** | Chrome 120+, Edge 120+, Firefox 120+ |
| **File Support** | XLSX only (SheetJS) |
| **Print Fidelity** | A4, zero-margin @page, no overflow, correct backgrounds |
| **Accessibility** | Color-coded elements also labeled with text/icons; STEN numeric values always shown |
| **Responsiveness** | App UI responsive ≥1280px width (report viewer A4 fixed) |
| **Build** | Vite 5 with code-splitting (xlsx, chart.js, react separate chunks) |

---

## 6. Dependencies

| Dependency | Version | Purpose |
|---|---|---|
| React | 19.2.4 | Component framework |
| React-DOM | 19.2.4 | DOM rendering |
| Vite | 5.4.21 | Build tool & dev server |
| Tailwind CSS | 3.4 | Utility-first CSS |
| Chart.js | 4.4.0+ | Radar + bar charts in reports |
| SheetJS (xlsx) | 0.18.5 | XLSX file parsing |
| Plus Jakarta Sans | Google Fonts | Report typography |
| IBM Plex Sans | Google Fonts | UI typography |
| Silkscreen | Google Fonts | Personality pixel-art aesthetic |
| avatarduty | local `/avatarduty-master/` | SVG avatar layers for personality |

---

## 7. Epic Summary

| Epic | Stories | Priority | Est. Total Points |
|---|---|---|---|
| E1 — Data Ingestion & Processing | US-1.1 to 1.6 | Must Have | 21 |
| E2 — Participant Management & Filtering | US-2.1 to 2.5 | Must Have | 21 |
| E3 — Cognitive Hero Report | US-3.1 to 3.12 | Must / Should Have | **76** |
| E4 — Neuroscience Arcade Report | US-4.1 to 4.5 | Must Have | 34 |
| E5 — Personality Assessment | US-5.1 to 5.6 | Must Have | 42 |
| E6 — Report Viewer & Navigation | US-6.1 to 6.2 | Must / Should | 8 |
| E7 — Export & Delivery | US-7.1 to 7.2 | Must Have | 8 |
| E8 — UI & Theming | US-8.1 to 8.2 | Should Have | 6 |
| **TOTAL** | **34 Stories** | | **216 SP** |

---

## 8. Changelog

### v2.0 (2026-03-13)
- Added STEN scoring system (US-1.5) alongside percentile
- Added Batch Comparison page for Cognitive (US-3.8) and Neuro (US-4.5)
- Added Gap-Based Recommendations (US-3.9) with critical/moderate/strength categorization
- Added Enhanced Demographics pages (US-3.10) with assessment definitions and domain overviews
- Added UI & Theming epic (E8) with dark/light mode
- Updated report page counts to reflect new structure (7 pages for Cognitive/Neuro)
- Updated dependencies to React 19, Vite 5, Tailwind 3.4
- Moved Reference Group Selection (US-3.11) to v3.0 scope
- Increased total story count from 27 to 34

### v1.0 (2026-03-09)
- Initial PRD release
- 7 Epics, 27 User Stories, 161 Story Points

---

*Document maintained by Level Up × Anvesana Research Institute*
