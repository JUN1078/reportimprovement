// Declarative configuration for all 14 game files
// Maps game key → extraction rules, domain assignment, and metadata

export const COGNITIVE_GAMES = {
  target_shooter: {
    category: 'cognitive',
    domain: 'attention',
    label: 'Target Shooter',
    chc: 'Processing Speed (Gs)',
    primaryColumn: 'Total Score',
    extraction: 'lastNonNull',
    secondaryMetrics: [],
  },
  reverse_retention: {
    category: 'cognitive',
    domain: 'workingMemory',
    label: 'Reverse Retention',
    chc: 'Working Memory (Gwm)',
    primaryColumn: 'Total Score',
    extraction: 'lastNonNull',
    secondaryMetrics: [],
  },
  mallet_math: {
    category: 'cognitive',
    domain: 'workingMemory',
    label: 'Mallet Math',
    chc: 'Quantitative Knowledge (Gq)',
    primaryColumn: 'Total Score',
    extraction: 'lastNonNull',
    secondaryMetrics: [],
  },
  odd_one_out: {
    category: 'cognitive',
    domain: 'visualReasoning',
    label: 'Odd One Out',
    chc: 'Fluid Reasoning (Gf)',
    primaryColumn: 'Total Score',
    extraction: 'lastNonNull',
    secondaryMetrics: [],
  },
  object_turn: {
    category: 'cognitive',
    domain: 'spatialProcessing',
    label: 'Object Turn',
    chc: 'Visual-Spatial (Gv)',
    primaryColumn: 'Total Score',
    extraction: 'lastNonNull',
    secondaryMetrics: [],
  },
  match_blast: {
    category: 'cognitive',
    domain: 'executiveFunction',
    label: 'Match Blast',
    chc: 'Visual-Spatial (Gv-Vz)',
    primaryColumn: 'Total Score',
    extraction: 'lastNonNull',
    secondaryMetrics: [],
  },
  speed_sorting: {
    category: 'cognitive',
    domain: 'cognitiveFlexibility',
    label: 'Speed Sorting',
    chc: 'Comprehension-Knowledge (Gc)',
    primaryColumn: 'Total Score',
    extraction: 'lastNonNull',
    secondaryMetrics: [],
  },
};

export const NEURO_GAMES = {
  balloon: {
    category: 'neuro',
    domain: 'riskTaking',
    label: 'Balloon (BART)',
    paradigm: 'BART',
    primaryColumn: 'Adjusted BART Score',
    altColumns: ['Adjusted BART Score (Total Pompa Aman/Jumlah Balon Aman)'],
    extraction: 'lastNonNull',
    secondaryMetrics: [
      { key: 'totalEarnings', column: 'Total Earnings' },
      { key: 'totalBalloonSave', column: 'Total Balloon Save' },
      { key: 'exploded', column: 'Jumlah Balon Meledak' },
      { key: 'safe', column: 'Jumlah Balon Aman' },
      { key: 'totalPumps', column: 'Total Pompa Aman' },
    ],
  },
  card_game: {
    category: 'neuro',
    domain: 'decisionMaking',
    label: 'Card Game (IGT)',
    paradigm: 'IGT',
    primaryColumn: 'Net Score',
    altColumns: ['Total Gain', 'Total Loss'],
    extraction: 'computeIGT',
    secondaryMetrics: [
      { key: 'avgRT', column: 'Avg RT' },
    ],
  },
  face_game: {
    category: 'neuro',
    domain: 'emotionRecognition',
    label: 'Face Game (ERT)',
    paradigm: 'ERT',
    primaryColumn: 'Accuracy',
    altColumns: ['Akurasi (Proporsi)', 'Akurasi'],
    extraction: 'computeAccuracy',
    secondaryMetrics: [
      { key: 'avgRT', column: 'Avg RT' },
      { key: 'correct', column: 'Correct' },
      { key: 'total', column: 'Total' },
    ],
  },
  hard_or_easy_task: {
    category: 'neuro',
    domain: 'effortMotivation',
    label: 'Hard or Easy Task (EEfRT)',
    paradigm: 'EEfRT',
    primaryColumn: 'Hard Proportion',
    altColumns: ['Proporsi memilih Hard Task', 'Proporsi memilih Hard Task (Jumlah Pilihan Hard Task/Total Soal)', 'HardProportion', 'Hard Task Proportion'],
    extraction: 'computeHardProportion',
    secondaryMetrics: [
      { key: 'avgRT', column: 'Avg RT' },
    ],
  },
  keypress_game: {
    category: 'neuro',
    domain: 'psychomotorSpeed',
    label: 'Keypress Game',
    paradigm: 'Finger tapping',
    primaryColumn: 'Total Keypress',
    altColumns: ['Jumlah Keypress'],
    extraction: 'lastNonNull',
    secondaryMetrics: [
      { key: 'avgSpeed', column: 'Rata-rata keypress/detik (Average Speed)' },
      { key: 'meanIKI', column: 'Mean Interkey Interval (milidetik)' },
      { key: 'sdIKI', column: 'Standard Deviasi (SD) Interkey Interval (milidetik)' },
    ],
  },
  length_game: {
    category: 'neuro',
    domain: 'perceptualSpeed',
    label: 'Length Game',
    paradigm: 'Length discrimination',
    primaryColumn: 'Accuracy',
    altColumns: ['Akurasi (Proporsi)', 'Akurasi'],
    extraction: 'computeAccuracy',
    secondaryMetrics: [
      { key: 'avgRT', column: 'Avg RT' },
      { key: 'correct', column: 'Correct' },
      { key: 'total', column: 'Total' },
    ],
  },
  tower: {
    category: 'neuro',
    domain: 'strategicPlanning',
    label: 'Tower of Hanoi',
    paradigm: 'Tower of Hanoi',
    primaryColumn: 'Average Ratio',
    altColumns: ['Rasio Moves Efektif (Actual Moves/Target Moves)', 'Rasio Moves Efektif'],
    extraction: 'lastNonNull',
    secondaryMetrics: [
      { key: 'avgPlanningTime', column: 'Avg Planning Time' },
    ],
  },
};

export const ALL_GAMES = { ...COGNITIVE_GAMES, ...NEURO_GAMES };

// Domain configurations
export const COGNITIVE_DOMAINS = {
  workingMemory: {
    label: 'Working Memory',
    games: ['reverse_retention', 'mallet_math'],
    color: '#6366f1',
    description: 'Kemampuan menyimpan dan memanipulasi informasi secara bersamaan dalam memori jangka pendek.',
  },
  attention: {
    label: 'Attention & Inhibitory Control',
    games: ['target_shooter'],
    color: '#0ea5e9',
    description: 'Kemampuan memusatkan perhatian dan menghambat respons yang tidak relevan.',
  },
  visualReasoning: {
    label: 'Visual Reasoning',
    games: ['odd_one_out'],
    color: '#8b5cf6',
    description: 'Kemampuan menganalisis pola visual dan membuat kesimpulan logis dari informasi visual.',
  },
  spatialProcessing: {
    label: 'Spatial Processing',
    games: ['object_turn'],
    color: '#f59e0b',
    description: 'Kemampuan memahami dan memanipulasi objek dalam ruang tiga dimensi.',
  },
  executiveFunction: {
    label: 'Executive Function & Planning',
    games: ['match_blast'],
    color: '#10b981',
    description: 'Kemampuan merencanakan, mengorganisasi, dan mengelola tugas-tugas kompleks.',
  },
  cognitiveFlexibility: {
    label: 'Cognitive Flexibility',
    games: ['speed_sorting'],
    color: '#ef4444',
    description: 'Kemampuan beradaptasi dengan perubahan aturan dan beralih antar tugas dengan cepat.',
  },
};

export const NEURO_DOMAINS = {
  riskTaking: {
    label: 'Risk Taking',
    games: ['balloon'],
    color: '#ef4444',
    description: 'Kecenderungan mengambil risiko dan toleransi terhadap ketidakpastian.',
  },
  strategicPlanning: {
    label: 'Strategic Planning',
    games: ['tower'],
    color: '#6366f1',
    description: 'Kemampuan merencanakan langkah-langkah strategis untuk mencapai tujuan.',
  },
  effortMotivation: {
    label: 'Effort Motivation',
    games: ['hard_or_easy_task'],
    color: '#f59e0b',
    description: 'Motivasi untuk mengerahkan usaha ekstra demi imbalan yang lebih besar.',
  },
  decisionMaking: {
    label: 'Decision Making',
    games: ['card_game'],
    color: '#0ea5e9',
    description: 'Kemampuan membuat keputusan optimal dalam situasi yang tidak pasti.',
  },
  psychomotorSpeed: {
    label: 'Psychomotor Speed',
    games: ['keypress_game'],
    color: '#10b981',
    description: 'Kecepatan dan ketepatan dalam melakukan gerakan motorik halus.',
  },
  perceptualSpeed: {
    label: 'Perceptual Speed',
    games: ['length_game'],
    color: '#8b5cf6',
    description: 'Kecepatan dalam memproses dan membandingkan stimuli visual.',
  },
  emotionRecognition: {
    label: 'Emotion Recognition',
    games: ['face_game'],
    color: '#ec4899',
    description: 'Kemampuan mengenali dan mengidentifikasi ekspresi emosi dari wajah.',
  },
};

// STEN boundaries (cumulative normal distribution)
export const STEN_BOUNDS = [2.3, 6.7, 15.9, 30.9, 50.0, 69.1, 84.1, 93.3, 97.7];

// Default band configuration
export const DEFAULT_BAND_CFG = { t1: 91, t2: 75, t3: 25, t4: 10 };

// Band colors
export const BAND_COLORS = {
  'Superior': '#0f62fe',
  'High Average': '#198038',
  'Average': '#b28600',
  'Low Average': '#8a3800',
  'Below Average': '#da1e28',
};

// Archetype configuration
export const ARCHETYPES = {
  openness: { name: 'The Visionary', emoji: '🔭', color: '#9b59b6', tagline: 'Kreatif, imajinatif, dan terbuka terhadap pengalaman baru' },
  conscientiousness: { name: 'The Achiever', emoji: '🏆', color: '#4169e1', tagline: 'Terorganisir, disiplin, dan berorientasi pada tujuan' },
  extraversion: { name: 'The Leader', emoji: '🎯', color: '#ff4757', tagline: 'Energik, percaya diri, dan mampu memotivasi orang lain' },
  agreeableness: { name: 'The Helper', emoji: '🤝', color: '#2ecc71', tagline: 'Empatik, kooperatif, dan peduli terhadap kesejahteraan orang lain' },
  emotionalStability: { name: 'The Anchor', emoji: '⚓', color: '#f39c12', tagline: 'Tenang, stabil, dan mampu mengelola tekanan dengan baik' },
};
