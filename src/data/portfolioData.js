/**
 * Central portfolio content for Prisha Sharma.
 * All personal links, experience, projects, publications, and skills live here
 * so updating any detail takes a single edit.
 */

export const PROFILE = {
  name: 'Prisha Sharma',
  shortName: 'PRISHA',
  role: 'AI & Software Engineer',
  heroTagline: '< ai & ml systems engineer />',
  motto: 'Engineered with confidence.',
  location: 'Bengaluru | Delhi, India',
  email: 'sprisha157@gmail.com',
  phone: '+91 99995 14804',
  summary:
    'AI and machine learning engineer building production LLM, time-series, and data systems in Python and FastAPI. Five IEEE and Springer papers on transformers, time-series, and biomedical signals.',
  education: {
    institution: 'Indira Gandhi Delhi Technical University for Women (IGDTUW)',
    degree: 'B.Tech in Artificial Intelligence with Electronics & Communication Engineering',
    period: 'Aug 2022 – May 2026',
    cgpa: '8.7 / 10',
  },
  links: {
    github: 'https://github.com/Prisha2004',
    linkedin: 'https://www.linkedin.com/in/prishasharma23/',
    scholar: 'https://scholar.google.com/citations?user=0-S-zO8AAAAJ&hl=en',
    email: 'mailto:sprisha157@gmail.com',
  },
};

export const EXPERIENCE = [
  {
    id: 'hsbc',
    role: 'Financial Reporting Analyst Intern',
    org: 'HSBC · GFR–DET',
    period: 'Feb 2026 – Aug 2026',
    highlights: [
      'Built Python tooling with PyMuPDF, pdfplumber, and Flask to flag numerical inconsistencies in quarterly reports.',
      'Improved Oracle/SQL ingestion performance by 35% and reduced reporting cycle time by 40% through Appian workflows, shipped via peer review.',
    ],
    metrics: ['+35% SQL Ingestion', '-40% Cycle Time'],
    stack: ['Python', 'Oracle/SQL', 'Flask', 'PyMuPDF', 'Appian'],
  },
  {
    id: 'igdtuw-research',
    role: 'Research Intern (Machine Learning)',
    org: 'IGDTUW',
    period: 'Apr 2025 – Jul 2025',
    highlights: [
      'Built a time-aware Random Forest forecasting framework in Scikit-learn for AC power using telemetry streams.',
      'Validated the model with residual analysis and feature importance to support model interpretation.',
    ],
    metrics: ['Telemetry Time-Series', 'Residual + Feature Audit'],
    stack: ['Python', 'Scikit-learn', 'Time-Series', 'Telemetry'],
  },
];

export const PROJECTS = [
  {
    id: 'sentrygate',
    title: 'SentryGate',
    subtitle: 'LLM Gateway & Semantic Cache',
    category: 'Production LLM Systems',
    metric: '< 10 ms Cache · $0 Repeat Cost',
    description:
      'OpenAI-compatible universal AI gateway serving repeat prompts in under 10 ms at zero token cost. Features ChromaDB semantic caching, dynamic multi-provider routing with automated fallback across Groq, Gemini, and Ollama, and live Docker deployment.',
    stack: ['Python', 'FastAPI', 'Docker', 'ChromaDB', 'Groq / Gemini / Ollama'],
    githubUrl: 'https://github.com/Prisha2004/Sentrygate',
    liveUrl: 'https://sentrygate-9ght.onrender.com',
    accent: '#2563eb',
    diagramType: 'gateway',
  },
  {
    id: 'stock-forecast',
    title: 'Stock Forecast Tracker',
    subtitle: 'Volatility Forecasting & PPO Agent',
    category: 'Quant ML & RL',
    metric: 'Max Drawdown 27.2% → 15.2%',
    description:
      'Multi-model NSE market forecasting and strategy tracker comparing ARIMA and Random Forest volatility spike models with a Gymnasium PPO reinforcement learning agent that cut maximum drawdown from 27.2% to 15.2%.',
    stack: ['Python', 'ARIMA', 'PyTorch', 'Gymnasium', 'Random Forest'],
    githubUrl: 'https://github.com/Prisha2004/stock-forecast-tracker',
    liveUrl: null,
    accent: '#d97706',
    diagramType: 'timeseries',
  },
  {
    id: 'resnet-medical',
    title: 'ResNet50 Medical Imaging',
    subtitle: 'Lesion Segmentation & Diagnostic Vision',
    category: 'Biomedical Computer Vision',
    metric: 'Normal · Benign · Malignant Masks',
    description:
      'Deep learning medical imaging pipeline built on ResNet50 to classify and localize normal, benign, and malignant tissue regions, backed by Grad-CAM style activation heatmaps and confusion matrix evaluation.',
    stack: ['Python', 'PyTorch', 'ResNet50', 'Computer Vision'],
    githubUrl: 'https://github.com/Prisha2004/Resnet',
    liveUrl: null,
    accent: '#0d9488',
    diagramType: 'vision',
  },
  {
    id: 'doc-verify',
    title: 'ID Verification Engine',
    subtitle: 'Zynga Runner-Up · OCR & Face Match',
    category: 'Applied Computer Vision',
    metric: 'Zynga Hackathon Runner-Up · KYC Pipeline',
    description:
      'Runner-up project at the Zynga Hackathon — automated Indian identity document verification system combining Tesseract OCR field extraction with OpenCV face detection and facial recognition matching for end-to-end KYC validation.',
    stack: ['Python', 'OpenCV', 'Tesseract OCR', 'Face Recognition'],
    githubUrl: 'https://github.com/Prisha2004/Indian-Document-Verification-System',
    liveUrl: null,
    accent: '#7c3aed',
    diagramType: 'ocr',
  },
  {
    id: 'hsbc-telemetry',
    title: 'Enterprise Data & Telemetry',
    subtitle: 'HSBC Reporting & AC Power Forecasting',
    category: 'Applied Data & ML Engineering',
    metric: '+35% Ingestion · -40% Reporting Time',
    description:
      'Production data-consistency tooling (PyMuPDF, pdfplumber, Flask) and Oracle/SQL pipeline optimizations at HSBC GFR–DET alongside time-aware Random Forest AC power telemetry modeling at IGDTUW.',
    stack: ['Python', 'Oracle/SQL', 'Flask', 'Scikit-learn', 'Appian'],
    githubUrl: null,
    liveUrl: 'https://www.linkedin.com/in/prishasharma23/',
    liveLabel: 'LinkedIn Profile',
    accent: '#1f2937',
    diagramType: 'pipeline',
  },
];

export const PUBLICATIONS = [
  {
    id: 'pub-aist-2025',
    title: 'HTHTA-ViT++: GRU-Guided Vision Transformer',
    venue: 'IEEE AIST 2025',
    year: '2025',
    domain: 'Transformers & Time-Series',
    stack: ['PyTorch', 'ViT', 'GRU', 'Deep Learning'],
    abstract:
      'Introduces a hierarchical GRU-guided token attention Vision Transformer architecture for high-accuracy sequential and cross-domain representation learning.',
    url: 'https://scholar.google.com/citations?user=0-S-zO8AAAAJ&hl=en',
    kind: 'paper',
  },
  {
    id: 'pub-punecon-2025',
    title: 'HTHTA-ViT++ for ECG Signal Series',
    venue: 'IEEE PuneCon 2025',
    year: '2025',
    domain: 'Biomedical Signals & Edge AI',
    stack: ['PyTorch', 'Transformers', 'ECG', 'Edge AI'],
    abstract:
      'Extends the edge-optimized hierarchical transformer framework to electrocardiogram (ECG) arrhythmia and smart-grid time-series signal classification.',
    url: 'https://scholar.google.com/citations?user=0-S-zO8AAAAJ&hl=en',
    kind: 'paper',
  },
  {
    id: 'pub-idicaiei-2024',
    title: 'Multimodal Emotion Recognition via EEG',
    venue: 'IEEE IDICAIEI 2024',
    year: '2024',
    domain: 'Brain-Computer Signals',
    stack: ['Python', 'PyTorch', 'Signal Processing', 'EEG'],
    abstract:
      'Deep neural multimodal fusion pipeline extracting spatial-temporal frequency features from electroencephalogram (EEG) recordings for affective state classification.',
    url: 'https://scholar.google.com/citations?user=0-S-zO8AAAAJ&hl=en',
    kind: 'paper',
  },
  {
    id: 'pub-iceect-2024',
    title: 'Regression Analysis for Sustainable Power Systems',
    venue: 'IEEE ICEECT 2024',
    year: '2024',
    domain: 'Energy & Predictive ML',
    stack: ['Python', 'ML Regression', 'Power Systems'],
    abstract:
      'Empirical regression modeling and feature evaluation for sustainable electrical load forecasting and grid efficiency optimization.',
    url: 'https://scholar.google.com/citations?user=0-S-zO8AAAAJ&hl=en',
    kind: 'paper',
  },
  {
    id: 'pub-springer-5',
    title: 'Edge & Biomedical Time-Series Learning (5th Publication)',
    venue: 'Springer / IEEE Indexed',
    year: '2025',
    domain: 'Transformers & Applied ML',
    stack: ['PyTorch', 'Deep Learning', 'Time-Series'],
    abstract:
      'Fifth peer-reviewed publication in the IEEE & Springer portfolio covering neural sequence modeling and interpretable machine learning. Full citation indexed on Google Scholar.',
    url: 'https://scholar.google.com/citations?user=0-S-zO8AAAAJ&hl=en',
    kind: 'paper',
  },
  {
    id: 'case-sentrygate',
    title: 'Architecture Note: Sub-10ms Semantic Caching',
    venue: 'Systems Engineering',
    year: '2026',
    domain: 'LLMOps & Vector Caching',
    stack: ['FastAPI', 'ChromaDB', 'Docker', 'Groq/Gemini'],
    abstract:
      'Embedding-space prompt similarity lookup paired with deterministic fallback routing across Groq, Gemini, and local Ollama instances.',
    url: 'https://github.com/Prisha2004/Sentrygate',
    kind: 'experiment',
  },
  {
    id: 'case-ppo',
    title: 'Experiment Log: PPO Drawdown Control',
    venue: 'Reinforcement Learning',
    year: '2026',
    domain: 'Financial Time-Series',
    stack: ['ARIMA', 'PyTorch', 'Gymnasium'],
    abstract:
      'Combining classical ARIMA volatility regime signals with Proximal Policy Optimization action constraints to cut portfolio max drawdown by 12 percentage points.',
    url: 'https://github.com/Prisha2004/stock-forecast-tracker',
    kind: 'experiment',
  },
  {
    id: 'case-mentorship',
    title: 'Community: Mentoring 300+ Engineers',
    venue: 'GDSC & TnP Cell · IGDTUW',
    year: '2024–2026',
    domain: 'Leadership & Workshops',
    stack: ['Google Cloud', 'ML Bootcamps', 'Placement Prep'],
    abstract:
      'Led Training & Placement Cell operations at IGDTUW and mentored 300+ students through GDSC technical sessions, cloud study jams, and ML project reviews.',
    url: 'https://www.linkedin.com/in/prishasharma23/',
    kind: 'talk',
  },
];

export const ABOUT_HONORS = {
  publications: {
    id: 'honors-publications',
    badge: 'RESEARCH',
    title: '5 IEEE & Springer Publications',
    subtitle: 'Transformers · Time-Series · Biomedical Signals',
    items: PUBLICATIONS.filter((p) => p.kind === 'paper').map((p) => ({
      label: p.title,
      meta: `${p.venue} · ${p.stack.join(', ')}`,
      description: p.abstract,
      url: p.url,
    })),
  },
  hackathons: {
    id: 'honors-hackathons',
    badge: 'HONORS',
    title: 'Hackathons & Recognition',
    subtitle: 'National Competitions & Engineering Honors',
    items: [
      {
        label: 'Runner-up — Zynga Hackathon',
        meta: 'Podium Finish · Built ID Verification Engine',
        description:
          'Built and pitched the ID Verification Engine (OpenCV face recognition + Tesseract OCR KYC pipeline) under sprint constraints, securing a runner-up podium finish at the Zynga Hackathon.',
        url: 'https://github.com/Prisha2004/Indian-Document-Verification-System',
      },
      {
        label: 'Top 10 Finalist — Normid & Castor Hackathons',
        meta: 'Selected from 700+ competing teams',
        description:
          'Engineered end-to-end applied AI prototypes under sprint constraints, ranking in the top 1.5% across 700+ participating teams.',
        url: 'https://www.linkedin.com/in/prishasharma23/',
      },
      {
        label: 'B.Tech AI + ECE — 8.7 / 10 CGPA',
        meta: 'IGDTUW · Aug 2022 – May 2026',
        description:
          'Interdisciplinary specialization bridging neural architectures, signal processing, and production software systems.',
        url: 'https://www.linkedin.com/in/prishasharma23/',
      },
    ],
  },
  leadership: {
    id: 'honors-leadership',
    badge: 'LEADERSHIP',
    title: 'Leadership & Mentorship',
    subtitle: 'Campus Engineering & Placement Impact',
    items: [
      {
        label: 'Head — Training & Placement (TnP) Cell, IGDTUW',
        meta: 'University Placement & Industry Relations',
        description:
          'Coordinated technical readiness, recruiter drives, and career mentorship across the graduating engineering cohort.',
        url: 'https://www.linkedin.com/in/prishasharma23/',
      },
      {
        label: 'Core Member — GDSC IGDTUW',
        meta: 'Mentored 300+ Students',
        description:
          'Organized hands-on workshops in machine learning, Python, and cloud tooling, directly mentoring over 300 student builders.',
        url: 'https://www.linkedin.com/in/prishasharma23/',
      },
      {
        label: 'Peer-Reviewed Production Delivery — HSBC GFR–DET',
        meta: 'Feb 2026 – Aug 2026',
        description:
          'Shipped automated financial verification pipelines and Oracle/SQL optimizations cutting reporting cycles by 40%.',
        url: 'https://www.linkedin.com/in/prishasharma23/',
      },
    ],
  },
};

export const SKILLS_CONSTELLATION = [
  { label: 'Python', category: 'Core', tier: 'large', x: -2.6, y: 2.3, z: 0.4, color: '#2563eb' },
  { label: 'PyTorch', category: 'ML / DL', tier: 'large', x: 2.6, y: 2.6, z: 0.2, color: '#d97706' },
  { label: 'LLMs & RAG', category: 'GenAI', tier: 'large', x: 0.0, y: 3.3, z: 0.6, color: '#0d9488' },
  { label: 'FastAPI', category: 'Backend', tier: 'medium', x: -4.1, y: 1.1, z: -0.3, color: '#059669' },
  { label: 'Time-Series', category: 'Research', tier: 'medium', x: 4.1, y: 1.4, z: -0.2, color: '#7c3aed' },
  { label: 'Scikit-learn', category: 'ML', tier: 'medium', x: 0.0, y: 0.7, z: -0.4, color: '#ea580c' },
  { label: 'Docker', category: 'Infra', tier: 'small', x: -5.3, y: 2.8, z: -0.7, color: '#0284c7' },
  { label: 'Oracle / SQL', category: 'Data', tier: 'small', x: 5.3, y: 3.1, z: -0.6, color: '#dc2626' },
  { label: 'ChromaDB', category: 'Vectors', tier: 'small', x: -3.0, y: 4.4, z: -0.5, color: '#4f46e5' },
  { label: 'C++ / Java', category: 'Systems', tier: 'small', x: 3.3, y: 4.2, z: -0.5, color: '#334155' },
];

export const ROOM_META = {
  corridor: {
    id: null,
    label: 'Lab Corridor',
    title: 'Prisha Sharma — AI & ML Engineer',
    hint: 'Scroll to walk the corridor · Click any door to enter',
  },
  about: {
    id: 'about',
    label: 'Latent Sky',
    title: 'About & Journey — Prisha Sharma',
    hint: 'Scroll to fly through story milestones · Click cards & skill orbs',
  },
  gallery: {
    id: 'gallery',
    label: 'Systems Gallery',
    title: 'AI & Engineering Systems — Prisha Sharma',
    hint: 'Scroll horizontally · Click any blueprint plate to inspect',
  },
  studio: {
    id: 'studio',
    label: 'Research Tower',
    title: 'Publications & Research — Prisha Sharma',
    hint: 'Drag to spin tower · Scroll vertically · Click any screen',
  },
  contact: {
    id: 'contact',
    label: 'Signal Pier',
    title: 'Contact & Links — Prisha Sharma',
    hint: 'Click a floating signal capsule or dispatch a direct message',
  },
};
