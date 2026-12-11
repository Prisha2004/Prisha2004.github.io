import * as THREE from 'three';

const textureCache = new Map();

function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function toTexture(canvas, { repeatX = 1, repeatY = 1 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

/** Deterministic pseudo-random helper for consistent hand-drawn lines */
function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Draw a slightly organic hand-drawn line between two points */
function sketchLine(ctx, x1, y1, x2, y2, rng, jitter = 1.6) {
  const steps = 10;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = x1 + (x2 - x1) * t + (rng() - 0.5) * jitter;
    const y = y1 + (y2 - y1) * t + (rng() - 0.5) * jitter;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function sketchRect(ctx, x, y, w, h, rng, jitter = 1.8) {
  sketchLine(ctx, x, y, x + w, y, rng, jitter);
  sketchLine(ctx, x + w, y, x + w, y + h, rng, jitter);
  sketchLine(ctx, x + w, y + h, x, y + h, rng, jitter);
  sketchLine(ctx, x, y + h, x, y, rng, jitter);
}

/** Warm archival paper texture with faint engineering grid & fibers */
export function getPaperTexture() {
  const key = 'paper-base';
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = createCanvas(512, 512);
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(42);

  ctx.fillStyle = '#f6f3eb';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle graph grid
  ctx.strokeStyle = 'rgba(30, 41, 59, 0.045)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Organic paper grain flecks
  for (let i = 0; i < 1400; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const alpha = 0.02 + rng() * 0.04;
    ctx.fillStyle = rng() > 0.5 ? `rgba(25,25,28,${alpha})` : `rgba(180,165,140,${alpha})`;
    ctx.fillRect(x, y, 1 + rng() * 2, 1 + rng() * 1.5);
  }

  const tex = toTexture(canvas, { repeatX: 3, repeatY: 3 });
  textureCache.set(key, tex);
  return tex;
}

/** Hand-drawn corridor door panel (sketch + painted highlight pair) */
export function getDoorTextures(label, accent = '#2563eb', painted = false) {
  const key = `door-${label}-${painted}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = createCanvas(512, 820);
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(label.length * 131 + (painted ? 7 : 1));

  ctx.fillStyle = painted ? '#f8f5ec' : '#f4f1e8';
  ctx.fillRect(0, 0, 512, 820);

  if (painted) {
    const grad = ctx.createRadialGradient(256, 360, 40, 256, 360, 380);
    grad.addColorStop(0, `${accent}33`);
    grad.addColorStop(1, 'rgba(248, 245, 236, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 820);
  }

  // Outer door molding
  ctx.strokeStyle = painted ? accent : '#1e2025';
  ctx.lineWidth = 5;
  sketchRect(ctx, 28, 28, 456, 764, rng, 2.5);

  ctx.lineWidth = 2.5;
  sketchRect(ctx, 56, 56, 400, 708, rng, 1.8);

  // Upper frosted blueprint window
  ctx.fillStyle = painted ? `${accent}18` : 'rgba(220, 224, 230, 0.35)';
  ctx.fillRect(90, 96, 332, 260);
  ctx.strokeStyle = '#1e2025';
  ctx.lineWidth = 3;
  sketchRect(ctx, 90, 96, 332, 260, rng, 1.5);

  // Subtle neural node diagram inside door window
  const nodes = [
    [150, 175],
    [150, 275],
    [256, 150],
    [256, 226],
    [256, 302],
    [362, 226],
  ];
  ctx.strokeStyle = painted ? accent : 'rgba(30,32,37,0.55)';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 2; i++) {
    for (let j = 2; j < 5; j++) {
      sketchLine(ctx, nodes[i][0], nodes[i][1], nodes[j][0], nodes[j][1], rng, 1);
    }
  }
  for (let j = 2; j < 5; j++) {
    sketchLine(ctx, nodes[j][0], nodes[j][1], nodes[5][0], nodes[5][1], rng, 1);
  }
  nodes.forEach(([nx, ny]) => {
    ctx.beginPath();
    ctx.arc(nx, ny, 9, 0, Math.PI * 2);
    ctx.fillStyle = painted ? accent : '#f4f1e8';
    ctx.fill();
    ctx.strokeStyle = '#1e2025';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  });

  // Lower carved panel
  ctx.strokeStyle = '#1e2025';
  ctx.lineWidth = 2.5;
  sketchRect(ctx, 90, 415, 332, 295, rng, 1.8);

  // Brass / Ink handle on right
  ctx.beginPath();
  ctx.arc(412, 430, 14, 0, Math.PI * 2);
  ctx.fillStyle = painted ? accent : '#1e2025';
  ctx.fill();

  const tex = toTexture(canvas);
  textureCache.set(key, tex);
  return tex;
}

/** Sketched neural / transformer / wave doodles for corridor walls */
export function getWallDoodleTexture(kind = 'transformer') {
  const key = `doodle-${kind}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = createCanvas(512, 320);
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(kind.charCodeAt(0) * 97);

  ctx.clearRect(0, 0, 512, 320);
  ctx.strokeStyle = 'rgba(26, 28, 34, 0.55)';
  ctx.fillStyle = 'rgba(26, 28, 34, 0.65)';
  ctx.lineWidth = 2.2;

  if (kind === 'transformer') {
    // Attention matrix + formula
    ctx.font = 'bold 26px "Cabin Sketch", monospace';
    ctx.fillText('Attention(Q, K, V) = softmax(QKᵀ / √d) V', 24, 52);
    sketchRect(ctx, 48, 86, 170, 170, rng, 1.8);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const alpha = r === c ? 0.45 : 0.08 + rng() * 0.14;
        ctx.fillStyle = `rgba(37, 99, 235, ${alpha})`;
        ctx.fillRect(58 + c * 38, 96 + r * 38, 32, 32);
      }
    }
    ctx.fillStyle = 'rgba(26,28,34,0.65)';
    ctx.font = '20px "JetBrains Mono", monospace';
    ctx.fillText('HTHTA-ViT++ · GRU Gate', 246, 145);
    ctx.fillText('h_t = (1 - z_t) ⊙ h_{t-1}', 246, 185);
    sketchLine(ctx, 246, 215, 456, 215, rng, 2);
  } else if (kind === 'timeseries') {
    ctx.font = 'bold 26px "Cabin Sketch", monospace';
    ctx.fillText('ARIMA + PPO Policy Gradient', 30, 50);
    ctx.beginPath();
    for (let x = 30; x <= 480; x += 8) {
      const y = 175 + Math.sin(x * 0.045) * 45 + Math.cos(x * 0.11) * 18;
      if (x === 30) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(26,28,34,0.5)';
    ctx.lineWidth = 2;
    sketchLine(ctx, 30, 260, 480, 260, rng, 1.5);
    sketchLine(ctx, 30, 90, 30, 260, rng, 1.5);
  } else {
    ctx.font = 'bold 26px "Cabin Sketch", monospace';
    ctx.fillText('Semantic Cache < 10 ms', 30, 50);
    sketchRect(ctx, 36, 95, 110, 64, rng, 1.6);
    sketchRect(ctx, 200, 95, 115, 64, rng, 1.6);
    sketchRect(ctx, 368, 95, 110, 64, rng, 1.6);
    sketchLine(ctx, 146, 127, 200, 127, rng, 1);
    sketchLine(ctx, 315, 127, 368, 127, rng, 1);
    ctx.font = '18px "JetBrains Mono", monospace';
    ctx.fillText('Prompt', 58, 134);
    ctx.fillText('ChromaDB', 214, 134);
    ctx.fillText('LLM Route', 378, 134);
  }

  const tex = toTexture(canvas);
  textureCache.set(key, tex);
  return tex;
}

/** Fluffy ink-sketched cloud texture (transparent PNG-style canvas) */
export function getCloudTexture(seed = 1) {
  const key = `cloud-${seed}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = createCanvas(512, 256);
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(seed * 733);

  ctx.clearRect(0, 0, 512, 256);

  const puffs = [
    [150, 145, 58],
    [220, 110, 74],
    [300, 118, 68],
    [365, 148, 52],
    [255, 155, 62],
  ];

  ctx.fillStyle = 'rgba(252, 250, 245, 0.92)';
  puffs.forEach(([cx, cy, r]) => {
    ctx.beginPath();
    ctx.arc(cx + (rng() - 0.5) * 14, cy + (rng() - 0.5) * 10, r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Hand-drawn ink contour
  ctx.strokeStyle = 'rgba(30, 35, 45, 0.42)';
  ctx.lineWidth = 3;
  puffs.forEach(([cx, cy, r]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI * 0.85, Math.PI * 2.15);
    ctx.stroke();
  });
  sketchLine(ctx, 98, 188, 412, 188, rng, 2.5);

  const tex = toTexture(canvas);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Generates paired sketch & watercolor-painted project plate textures
 * with custom hand-drawn technical architecture illustrations.
 */
export function getProjectPlateTextures(project, painted = false) {
  const key = `plate-${project.id}-${painted}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = createCanvas(640, 800);
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(project.id.length * 419 + (painted ? 19 : 3));

  // Paper card fill
  ctx.fillStyle = painted ? '#fbf9f3' : '#f4f1e8';
  ctx.fillRect(0, 0, 640, 800);

  // Subtle watercolor wash in painted mode
  if (painted) {
    const wash = ctx.createLinearGradient(0, 80, 640, 560);
    wash.addColorStop(0, `${project.accent}24`);
    wash.addColorStop(0.5, `${project.accent}10`);
    wash.addColorStop(1, 'rgba(217, 119, 6, 0.12)');
    ctx.fillStyle = wash;
    ctx.fillRect(24, 24, 592, 752);
  }

  // Border + corner blueprint ticks
  ctx.strokeStyle = painted ? project.accent : '#1f2329';
  ctx.lineWidth = 4;
  sketchRect(ctx, 22, 22, 596, 756, rng, 2.4);

  // Category tag pill
  ctx.fillStyle = painted ? project.accent : '#1f2329';
  ctx.fillRect(46, 52, 290, 38);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px "JetBrains Mono", monospace';
  ctx.fillText(project.category.toUpperCase(), 60, 77);

  // Diagram frame
  ctx.fillStyle = painted ? 'rgba(255,255,255,0.82)' : 'rgba(255,255,255,0.55)';
  ctx.fillRect(46, 118, 548, 340);
  ctx.strokeStyle = '#1f2329';
  ctx.lineWidth = 2.5;
  sketchRect(ctx, 46, 118, 548, 340, rng, 1.8);

  // Draw tailored technical diagram
  const primary = painted ? project.accent : '#22262e';
  ctx.strokeStyle = primary;
  ctx.fillStyle = primary;

  if (project.diagramType === 'gateway') {
    // Multi-provider router diagram
    const boxes = [
      [82, 250, 115, 62, 'Client'],
      [256, 250, 130, 62, 'ChromaDB'],
      [444, 155, 116, 48, 'Groq'],
      [444, 256, 116, 48, 'Gemini'],
      [444, 355, 116, 48, 'Ollama'],
    ];
    boxes.forEach(([bx, by, bw, bh, lbl]) => {
      ctx.lineWidth = 2.5;
      sketchRect(ctx, bx, by, bw, bh, rng, 1.4);
      ctx.font = 'bold 18px "JetBrains Mono", monospace';
      ctx.fillText(lbl, bx + 16, by + bh / 2 + 6);
    });
    sketchLine(ctx, 197, 281, 256, 281, rng, 1.2);
    sketchLine(ctx, 386, 265, 444, 179, rng, 1.2);
    sketchLine(ctx, 386, 281, 444, 280, rng, 1.2);
    sketchLine(ctx, 386, 297, 444, 379, rng, 1.2);
  } else if (project.diagramType === 'timeseries') {
    // Volatility curve + drawdown step
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let x = 75; x <= 560; x += 10) {
      const t = (x - 75) / 485;
      const y = 300 - t * 85 + Math.sin(x * 0.06) * 38 + Math.cos(x * 0.14) * 18;
      if (x === 75) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(30,35,45,0.45)';
    ctx.lineWidth = 2;
    sketchLine(ctx, 75, 405, 560, 405, rng, 1.2);
    sketchLine(ctx, 75, 160, 75, 405, rng, 1.2);
    ctx.font = 'bold 20px "JetBrains Mono", monospace';
    ctx.fillText('PPO Policy: -44% Max Drawdown', 120, 170);
  } else if (project.diagramType === 'vision') {
    // ResNet heatmap grid
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 7; c++) {
        const d = Math.hypot(r - 2.1, c - 3.3);
        const alpha = Math.max(0.08, 0.78 - d * 0.22);
        ctx.fillStyle = painted ? `rgba(13, 148, 136, ${alpha})` : `rgba(30, 35, 45, ${alpha * 0.7})`;
        ctx.fillRect(140 + c * 52, 165 + r * 46, 46, 40);
      }
    }
    ctx.fillStyle = primary;
    ctx.font = 'bold 18px "JetBrains Mono", monospace';
    ctx.fillText('ResNet50 Activation Map · Masking', 125, 428);
  } else if (project.diagramType === 'ocr') {
    // Document + Face biometric frame
    sketchRect(ctx, 90, 165, 220, 240, rng, 1.5);
    sketchRect(ctx, 350, 165, 195, 240, rng, 1.5);
    ctx.beginPath();
    ctx.arc(200, 255, 42, 0, Math.PI * 2);
    ctx.stroke();
    sketchLine(ctx, 135, 345, 265, 345, rng, 1.4);
    sketchLine(ctx, 380, 220, 515, 220, rng, 1.4);
    sketchLine(ctx, 380, 265, 500, 265, rng, 1.4);
    sketchLine(ctx, 380, 310, 480, 310, rng, 1.4);
    ctx.font = 'bold 17px "JetBrains Mono", monospace';
    ctx.fillText('FACE MATCH', 145, 386);
    ctx.fillText('OCR PARSE', 392, 386);
  } else {
    // Ingestion pipeline boxes
    ['PDF/Oracle', 'Flask Audit', 'Random Forest'].forEach((lbl, idx) => {
      const x = 70 + idx * 175;
      sketchRect(ctx, x, 245, 145, 76, rng, 1.5);
      ctx.font = 'bold 16px "JetBrains Mono", monospace';
      ctx.fillText(lbl, x + 14, 290);
      if (idx < 2) sketchLine(ctx, x + 145, 283, x + 175, 283, rng, 1.2);
    });
  }

  // Title & Metric
  ctx.fillStyle = '#14161a';
  ctx.font = 'bold 44px "Cabin Sketch", sans-serif';
  ctx.fillText(project.title, 46, 526);

  ctx.fillStyle = painted ? project.accent : '#4a4e57';
  ctx.font = '600 22px "Space Grotesk", sans-serif';
  ctx.fillText(project.subtitle, 46, 566);

  // Metric stamp
  ctx.strokeStyle = painted ? project.accent : '#1f2329';
  ctx.lineWidth = 2.5;
  sketchRect(ctx, 46, 602, 548, 58, rng, 1.4);
  ctx.fillStyle = painted ? project.accent : '#1f2329';
  ctx.font = 'bold 21px "JetBrains Mono", monospace';
  ctx.fillText(project.metric, 68, 639);

  // Stack pills footer
  ctx.fillStyle = '#4a4e57';
  ctx.font = '18px "JetBrains Mono", monospace';
  ctx.fillText(project.stack.slice(0, 3).join(' · '), 46, 712);

  ctx.fillStyle = painted ? project.accent : '#1f2329';
  ctx.font = 'bold 19px "Cabin Sketch", sans-serif';
  ctx.fillText('[ CLICK TO INSPECT DOSSIER ]', 46, 750);

  const tex = toTexture(canvas);
  textureCache.set(key, tex);
  return tex;
}

/** Research monolith screen texture (for the Spinning Research Tower) */
export function getResearchScreenTexture(pub, painted = false) {
  const key = `pub-${pub.id}-${painted}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = createCanvas(640, 440);
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(pub.id.length * 613 + (painted ? 11 : 2));

  ctx.fillStyle = painted ? '#fdfbf5' : '#f2efe6';
  ctx.fillRect(0, 0, 640, 440);

  if (painted) {
    const grad = ctx.createRadialGradient(320, 220, 30, 320, 220, 340);
    grad.addColorStop(0, 'rgba(37, 99, 235, 0.18)');
    grad.addColorStop(1, 'rgba(217, 119, 6, 0.08)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 640, 440);
  }

  ctx.strokeStyle = painted ? '#2563eb' : '#1c1e24';
  ctx.lineWidth = 4;
  sketchRect(ctx, 18, 18, 604, 404, rng, 2);

  // Venue header bar
  ctx.fillStyle = painted ? '#2563eb' : '#1c1e24';
  ctx.fillRect(36, 36, 260, 36);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px "JetBrains Mono", monospace';
  ctx.fillText(pub.venue.toUpperCase(), 50, 60);

  // Wrap title cleanly
  ctx.fillStyle = '#14161a';
  ctx.font = 'bold 31px "Cabin Sketch", sans-serif';
  const words = pub.title.split(' ');
  let line = '';
  let y = 128;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 550) {
      ctx.fillText(line, 38, y);
      line = w;
      y += 42;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 38, y);

  // Decorative sketched wave / loss curve
  ctx.strokeStyle = painted ? '#d97706' : 'rgba(28,30,36,0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 40; x <= 600; x += 12) {
    const wy = 290 + Math.sin(x * 0.04 + rng()) * 22 * Math.exp(-(x - 40) / 500);
    if (x === 40) ctx.moveTo(x, wy);
    else ctx.lineTo(x, wy);
  }
  ctx.stroke();

  // Domain + stack footer
  ctx.fillStyle = '#474c56';
  ctx.font = '18px "JetBrains Mono", monospace';
  ctx.fillText(pub.domain, 38, 355);
  ctx.fillText(pub.stack.join(' · '), 38, 388);

  const tex = toTexture(canvas);
  textureCache.set(key, tex);
  return tex;
}

/** Stylized AI-Engineer Avatar Portrait Card (swappable with /images/avatar.png) */
export function getDefaultAvatarTexture() {
  const key = 'avatar-default';
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = createCanvas(512, 620);
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(2004);

  ctx.clearRect(0, 0, 512, 620);

  // Paper polaroid frame
  ctx.fillStyle = '#fbf9f2';
  ctx.fillRect(36, 24, 440, 560);
  ctx.strokeStyle = '#1b1d22';
  ctx.lineWidth = 4;
  sketchRect(ctx, 36, 24, 440, 560, rng, 2.2);

  // Inner portrait field with soft cobalt watercolor halo
  const halo = ctx.createRadialGradient(256, 235, 30, 256, 235, 190);
  halo.addColorStop(0, 'rgba(37, 99, 235, 0.22)');
  halo.addColorStop(0.65, 'rgba(217, 119, 6, 0.10)');
  halo.addColorStop(1, 'rgba(251, 249, 242, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(62, 52, 388, 390);
  ctx.strokeStyle = '#1b1d22';
  ctx.lineWidth = 2.5;
  sketchRect(ctx, 62, 52, 388, 390, rng, 1.6);

  // Minimalist sketched portrait silhouette + glasses/neural aura
  ctx.strokeStyle = '#1b1d22';
  ctx.fillStyle = '#1b1d22';
  ctx.lineWidth = 3.5;

  // Hair & shoulders ink silhouette
  ctx.beginPath();
  ctx.arc(256, 200, 74, Math.PI * 0.9, Math.PI * 2.1);
  ctx.quadraticCurveTo(340, 295, 326, 360);
  ctx.lineTo(186, 360);
  ctx.quadraticCurveTo(172, 295, 182, 200);
  ctx.fillStyle = 'rgba(27, 29, 34, 0.14)';
  ctx.fill();
  ctx.stroke();

  // Face oval
  ctx.beginPath();
  ctx.ellipse(256, 215, 52, 64, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#fbf9f2';
  ctx.fill();
  ctx.stroke();

  // Eyes + subtle smile
  ctx.fillStyle = '#1b1d22';
  ctx.beginPath();
  ctx.arc(237, 212, 4, 0, Math.PI * 2);
  ctx.arc(275, 212, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(256, 230, 16, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Shoulders
  ctx.beginPath();
  ctx.moveTo(156, 442);
  ctx.quadraticCurveTo(185, 340, 256, 340);
  ctx.quadraticCurveTo(327, 340, 356, 442);
  ctx.fillStyle = 'rgba(37, 99, 235, 0.16)';
  ctx.fill();
  ctx.stroke();

  // Caption
  ctx.fillStyle = '#1b1d22';
  ctx.font = 'bold 34px "Cabin Sketch", sans-serif';
  ctx.fillText('PRISHA SHARMA', 112, 498);
  ctx.fillStyle = '#2563eb';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('AI & ML ENGINEER · IGDTUW', 108, 536);

  const tex = toTexture(canvas);
  textureCache.set(key, tex);
  return tex;
}

/** Ocean wave strip texture for Signal Pier Contact room */
export function getWaveTexture(layer = 0) {
  const key = `wave-${layer}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = createCanvas(1024, 256);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 1024, 256);

  ctx.beginPath();
  ctx.moveTo(0, 256);
  for (let x = 0; x <= 1024; x += 16) {
    const y = 90 + Math.sin(x * 0.025 + layer * 1.4) * 24 + Math.cos(x * 0.012) * 14;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(1024, 256);
  ctx.closePath();

  ctx.fillStyle = layer % 2 === 0 ? '#eef2f7' : '#e2e8f0';
  ctx.fill();

  ctx.strokeStyle = layer === 0 ? '#2563eb' : '#1e293b';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  for (let x = 0; x <= 1024; x += 16) {
    const y = 90 + Math.sin(x * 0.025 + layer * 1.4) * 24 + Math.cos(x * 0.012) * 14;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  const tex = toTexture(canvas, { repeatX: 2, repeatY: 1 });
  textureCache.set(key, tex);
  return tex;
}

/** Signal buoy / capsule card texture for Contact Room */
export function getSignalCapsuleTexture(label, accent = '#2563eb', painted = false) {
  const key = `signal-${label}-${painted}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = createCanvas(420, 420);
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(label.charCodeAt(0) * 317);

  ctx.clearRect(0, 0, 420, 420);

  // Outer floating buoy / paper capsule circle
  ctx.beginPath();
  ctx.arc(210, 210, 168, 0, Math.PI * 2);
  ctx.fillStyle = painted ? `${accent}20` : '#f6f3eb';
  ctx.fill();
  ctx.strokeStyle = painted ? accent : '#1c1e24';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Inner dashed ring
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.arc(210, 210, 140, 0, Math.PI * 2);
  ctx.strokeStyle = painted ? accent : 'rgba(28, 30, 36, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.setLineDash([]);

  // Signal wave arcs
  for (let r = 36; r <= 76; r += 20) {
    ctx.beginPath();
    ctx.arc(210, 155, r, Math.PI * 1.2, Math.PI * 1.8);
    ctx.strokeStyle = painted ? accent : '#1c1e24';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Label banner
  ctx.fillStyle = painted ? accent : '#1c1e24';
  ctx.fillRect(62, 200, 296, 68);
  sketchRect(ctx, 62, 200, 296, 68, rng, 1.5);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px "Cabin Sketch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 210, 246);

  const tex = toTexture(canvas);
  textureCache.set(key, tex);
  return tex;
}
