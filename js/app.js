// ==========================================================================
// PLANCK_LAB // Core Physics Engine, Neon Canvas Geodesics & Interactivity
// ==========================================================================

const CONSTANTS = {
  h: 6.62607015e-34,   // J·s
  c: 2.99792458e8,     // m/s
  kB: 1.380649e-23,    // J/K
  sigma: 5.670374419e-8, // W·m⁻²·K⁻⁴
  b: 2.897771955e-3,   // m·K (Wien)
  eV: 1.602176634e-19  // J
};

let currentLang = 'es';
let currentLevel = 'hs';
let currentTheme = 'dark';

// ==========================================================================
// 1. BLACKBODY RADIATION ENGINE (PLANCK, RAYLEIGH-JEANS, WIEN)
// ==========================================================================
const planckCanvas = document.getElementById('planckCanvas');
const pCtx = planckCanvas.getContext('2d');

const tempSlider = document.getElementById('tempSlider');
const tempDisplay = document.getElementById('tempDisplay');
const toggleRJ = document.getElementById('toggleRJ');
const toggleWien = document.getElementById('toggleWien');
const toggleSpectrum = document.getElementById('toggleSpectrum');

const peakLambdaEl = document.getElementById('peakLambda');
const spectralRegionEl = document.getElementById('spectralRegion');
const totalPowerEl = document.getElementById('totalPower');
const starColorOrb = document.getElementById('starColorOrb');

function planckRadiance(lambdaNm, T) {
  const lam = lambdaNm * 1e-9;
  const c1 = 2 * CONSTANTS.h * CONSTANTS.c * CONSTANTS.c;
  const c2 = (CONSTANTS.h * CONSTANTS.c) / (lam * CONSTANTS.kB * T);
  if (c2 > 700) return 0;
  return (c1 / Math.pow(lam, 5)) / (Math.exp(c2) - 1);
}

function rayleighJeansRadiance(lambdaNm, T) {
  const lam = lambdaNm * 1e-9;
  return (2 * CONSTANTS.c * CONSTANTS.kB * T) / Math.pow(lam, 4);
}

function wienRadiance(lambdaNm, T) {
  const lam = lambdaNm * 1e-9;
  const c1 = 2 * CONSTANTS.h * CONSTANTS.c * CONSTANTS.c;
  const c2 = (CONSTANTS.h * CONSTANTS.c) / (lam * CONSTANTS.kB * T);
  if (c2 > 700) return 0;
  return (c1 / Math.pow(lam, 5)) * Math.exp(-c2);
}

// Color aproximado de cuerpo negro (algoritmo de Tanner Helland)
function temperatureToRGB(kelvin) {
  let temp = kelvin / 100;
  let r, g, b;

  if (temp <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(temp) - 161.1195681661;
    b = temp <= 19 ? 0 : 138.5177312231 * Math.log(temp - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(temp - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(temp - 60, -0.0755148492);
    b = 255;
  }

  return {
    r: Math.min(255, Math.max(0, Math.round(r))),
    g: Math.min(255, Math.max(0, Math.round(g))),
    b: Math.min(255, Math.max(0, Math.round(b)))
  };
}

function wavelengthToColor(lambda) {
  let r = 0, g = 0, b = 0;
  if (lambda >= 380 && lambda < 440) {
    r = -(lambda - 440) / (440 - 380);
    g = 0;
    b = 1;
  } else if (lambda >= 440 && lambda < 490) {
    r = 0;
    g = (lambda - 440) / (490 - 440);
    b = 1;
  } else if (lambda >= 490 && lambda < 510) {
    r = 0;
    g = 1;
    b = -(lambda - 510) / (510 - 490);
  } else if (lambda >= 510 && lambda < 580) {
    r = (lambda - 510) / (580 - 510);
    g = 1;
    b = 0;
  } else if (lambda >= 580 && lambda < 645) {
    r = 1;
    g = -(lambda - 645) / (645 - 580);
    b = 0;
  } else if (lambda >= 645 && lambda <= 750) {
    r = 1;
    g = 0;
    b = 0;
  }
  return `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, 0.28)`;
}

function drawPlanckChart() {
  const T = parseFloat(tempSlider.value);
  tempDisplay.textContent = `${T} K`;

  // Telemetría física
  const peakNm = (CONSTANTS.b / T) * 1e9;
  peakLambdaEl.textContent = `${peakNm.toFixed(1)} nm`;

  const dict = I18N[currentLang];
  if (peakNm < 380) {
    spectralRegionEl.textContent = dict.regUV;
  } else if (peakNm <= 750) {
    spectralRegionEl.textContent = dict.regVis;
  } else {
    spectralRegionEl.textContent = dict.regIR;
  }

  const flux = CONSTANTS.sigma * Math.pow(T, 4);
  totalPowerEl.textContent = `${flux.toExponential(2)} W/m²`;

  const rgb = temperatureToRGB(T);
  const rgbStr = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  starColorOrb.style.backgroundColor = rgbStr;
  starColorOrb.style.boxShadow = `0 0 22px ${rgbStr}`;

  // Dimensiones del canvas
  const W = planckCanvas.width;
  const H = planckCanvas.height;
  const padL = 68, padR = 26, padT = 28, padB = 46;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const isDark = currentTheme === 'dark';
  pCtx.clearRect(0, 0, W, H);

  // Fondo del lienzo
  pCtx.fillStyle = isDark ? '#050811' : '#f8fafc';
  pCtx.fillRect(0, 0, W, H);

  const minLam = 100;  // nm
  const maxLam = 2500; // nm

  // Escala vertical dinámica ajustada al pico de Planck
  const peakVal = Math.max(planckRadiance(peakNm, T), planckRadiance(minLam, T)) * 1.15;

  const xToPx = (lam) => padL + ((lam - minLam) / (maxLam - minLam)) * plotW;
  const yToPx = (val) => padT + plotH - Math.min(1.12, val / peakVal) * plotH;

  // Banda del espectro visible (380 - 750 nm)
  if (toggleSpectrum.checked) {
    for (let lam = 380; lam <= 750; lam += 4) {
      const x1 = xToPx(lam);
      const x2 = xToPx(lam + 4);
      pCtx.fillStyle = wavelengthToColor(lam);
      pCtx.fillRect(x1, padT, x2 - x1 + 0.5, plotH);
    }
  }

  // Rejilla geodésica de coordenadas con brillo sutil
  pCtx.save();
  pCtx.strokeStyle = isDark ? 'rgba(0, 243, 255, 0.12)' : 'rgba(15, 23, 42, 0.1)';
  pCtx.lineWidth = 1;
  if (isDark) {
    pCtx.shadowColor = 'rgba(0, 243, 255, 0.35)';
    pCtx.shadowBlur = 4;
  }

  // Líneas verticales (longitud de onda)
  const xTicks = [200, 380, 750, 1000, 1500, 2000, 2500];
  pCtx.font = '11px "JetBrains Mono", monospace';
  pCtx.fillStyle = isDark ? '#8ea4c8' : '#334155';
  pCtx.textAlign = 'center';

  xTicks.forEach(lam => {
    const x = xToPx(lam);
    pCtx.beginPath();
    pCtx.moveTo(x, padT);
    pCtx.lineTo(x, padT + plotH);
    pCtx.stroke();
    pCtx.fillText(`${lam}nm`, x, padT + plotH + 18);
  });

  // Líneas horizontales
  for (let i = 0; i <= 4; i++) {
    const y = padT + (plotH * i) / 4;
    pCtx.beginPath();
    pCtx.moveTo(padL, y);
    pCtx.lineTo(padL + plotW, y);
    pCtx.stroke();
  }
  pCtx.restore();

  // Ejes principales
  pCtx.strokeStyle = isDark ? 'rgba(0, 243, 255, 0.45)' : '#475569';
  pCtx.lineWidth = 1.5;
  pCtx.beginPath();
  pCtx.moveTo(padL, padT);
  pCtx.lineTo(padL, padT + plotH);
  pCtx.lineTo(padL + plotW, padT + plotH);
  pCtx.stroke();

  // Etiquetas de ejes
  pCtx.fillStyle = isDark ? '#e6f1ff' : '#0f172a';
  pCtx.font = '12px "JetBrains Mono", monospace';
  pCtx.fillText('λ (nm)', padL + plotW / 2, H - 8);
  pCtx.save();
  pCtx.translate(18, padT + plotH / 2);
  pCtx.rotate(-Math.PI / 2);
  pCtx.fillText('B_λ(T) [W·sr⁻¹·m⁻³]', 0, 0);
  pCtx.restore();

  // Curva Clásica Rayleigh-Jeans (Catástrofe UV) con glow neón magenta
  if (toggleRJ.checked) {
    pCtx.save();
    pCtx.beginPath();
    pCtx.strokeStyle = isDark ? '#ff2a85' : '#d90429';
    pCtx.lineWidth = 2.4;
    pCtx.setLineDash([6, 5]);
    if (isDark) {
      pCtx.shadowColor = '#ff2a85';
      pCtx.shadowBlur = 14;
    }
    let started = false;
    for (let lam = minLam; lam <= maxLam; lam += 8) {
      const val = rayleighJeansRadiance(lam, T);
      const x = xToPx(lam);
      const y = yToPx(val);
      if (y < padT - 10) continue;
      if (!started) {
        pCtx.moveTo(x, y);
        started = true;
      } else {
        pCtx.lineTo(x, y);
      }
    }
    pCtx.stroke();
    pCtx.restore();
  }

  // Curva de Aproximación de Wien con glow neón ámbar
  if (toggleWien.checked) {
    pCtx.save();
    pCtx.beginPath();
    pCtx.strokeStyle = isDark ? '#ffb800' : '#d97706';
    pCtx.lineWidth = 2.2;
    pCtx.setLineDash([3, 4]);
    if (isDark) {
      pCtx.shadowColor = '#ffb800';
      pCtx.shadowBlur = 12;
    }
    for (let lam = minLam; lam <= maxLam; lam += 8) {
      const val = wienRadiance(lam, T);
      const x = xToPx(lam);
      const y = yToPx(val);
      if (lam === minLam) pCtx.moveTo(x, y);
      else pCtx.lineTo(x, y);
    }
    pCtx.stroke();
    pCtx.restore();
  }

  // Curva Principal: LEY DE PLANCK con efecto de brillo neón (shadowBlur)
  pCtx.save();
  pCtx.beginPath();
  pCtx.strokeStyle = isDark ? '#00f3ff' : '#0077b6';
  pCtx.lineWidth = 3.2;
  if (isDark) {
    pCtx.shadowColor = '#00f3ff';
    pCtx.shadowBlur = 18;
  }
  for (let lam = minLam; lam <= maxLam; lam += 6) {
    const val = planckRadiance(lam, T);
    const x = xToPx(lam);
    const y = yToPx(val);
    if (lam === minLam) pCtx.moveTo(x, y);
    else pCtx.lineTo(x, y);
  }
  pCtx.stroke();

  // Relleno sutil bajo la curva de Planck
  pCtx.lineTo(xToPx(maxLam), padT + plotH);
  pCtx.lineTo(xToPx(minLam), padT + plotH);
  pCtx.closePath();
  pCtx.fillStyle = isDark ? 'rgba(0, 243, 255, 0.08)' : 'rgba(0, 119, 182, 0.08)';
  pCtx.fill();
  pCtx.restore();

  // Marcador geodésico del Pico de Wien (λ_max)
  if (peakNm >= minLam && peakNm <= maxLam) {
    const px = xToPx(peakNm);
    const py = yToPx(planckRadiance(peakNm, T));
    pCtx.save();
    pCtx.strokeStyle = isDark ? '#00ff9d' : '#059669';
    pCtx.setLineDash([4, 4]);
    pCtx.lineWidth = 1.5;
    if (isDark) {
      pCtx.shadowColor = '#00ff9d';
      pCtx.shadowBlur = 12;
    }
    pCtx.beginPath();
    pCtx.moveTo(px, py);
    pCtx.lineTo(px, padT + plotH);
    pCtx.stroke();

    pCtx.fillStyle = isDark ? '#00ff9d' : '#059669';
    pCtx.beginPath();
    pCtx.arc(px, py, 5, 0, Math.PI * 2);
    pCtx.fill();
    pCtx.restore();
  }
}

tempSlider.addEventListener('input', () => {
  document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
  drawPlanckChart();
});

[toggleRJ, toggleWien, toggleSpectrum].forEach(el => {
  el.addEventListener('change', drawPlanckChart);
});

document.querySelectorAll('.preset-btn[data-temp]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.preset-btn[data-temp]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    tempSlider.value = btn.dataset.temp;
    drawPlanckChart();
  });
});

// ==========================================================================
// 2. DOUBLE-SLIT QUANTUM INTERFERENCE SIMULATOR
// ==========================================================================
const slitCanvas = document.getElementById('doubleSlitCanvas');
const sCtx = slitCanvas.getContext('2d');
const slitWavelength = document.getElementById('slitWavelength');
const slitSeparation = document.getElementById('slitSeparation');
const slitLambdaVal = document.getElementById('slitLambdaVal');
const slitSepVal = document.getElementById('slitSepVal');
const toggleDetector = document.getElementById('toggleDetector');
const slitExplanation = document.getElementById('slitExplanation');
const resetHitsBtn = document.getElementById('resetHitsBtn');

let slitPhase = 0;
let detectorHits = [];

function resetSlitHits() {
  detectorHits = [];
}

resetHitsBtn.addEventListener('click', resetSlitHits);
toggleDetector.addEventListener('change', () => {
  resetSlitHits();
  const dict = I18N[currentLang];
  slitExplanation.textContent = toggleDetector.checked ? dict.slitInfoParticle : dict.slitInfoWave;
});

function sampleSlitHit(H, sepPx, lamNm, isParticle) {
  const centerY = H / 2;
  const slit1Y = centerY - sepPx / 2;
  const slit2Y = centerY + sepPx / 2;

  if (isParticle) {
    // Dos bandas gaussianas (comportamiento corpuscular clásico)
    const target = Math.random() < 0.5 ? slit1Y : slit2Y;
    const spread = (Math.random() + Math.random() + Math.random() - 1.5) * 26;
    return target + spread;
  } else {
    // Muestreo por rechazo de patrón de interferencia cos²(π d sinθ / λ) * sinc²
    for (let attempt = 0; attempt < 40; attempt++) {
      const y = Math.random() * H;
      const dy = y - centerY;
      const scale = (sepPx * 0.042) * (520 / lamNm);
      const envelope = Math.exp(-(dy * dy) / (2 * 95 * 95));
      const interference = Math.pow(Math.cos(dy * scale), 2);
      if (Math.random() < envelope * interference) {
        return y;
      }
    }
    return centerY;
  }
}

function animateDoubleSlit() {
  const W = slitCanvas.width;
  const H = slitCanvas.height;
  const isDark = currentTheme === 'dark';

  const lam = parseFloat(slitWavelength.value);
  const sep = parseFloat(slitSeparation.value);
  slitLambdaVal.textContent = `${lam} nm`;
  slitSepVal.textContent = `${sep} µm`;

  sCtx.fillStyle = isDark ? '#050811' : '#f8fafc';
  sCtx.fillRect(0, 0, W, H);

  const barrierX = 290;
  const screenX = 650;
  const sepPx = sep * 1.4;
  const slit1Y = H / 2 - sepPx / 2;
  const slit2Y = H / 2 + sepPx / 2;

  const waveColor = isDark ? '#00f3ff' : '#0077b6';
  const detectColor = isDark ? '#ff2a85' : '#d90429';
  const activeColor = toggleDetector.checked ? detectColor : waveColor;

  // Ondas incidentes planas antes de la barrera
  sCtx.save();
  sCtx.strokeStyle = activeColor;
  sCtx.lineWidth = 1.6;
  if (isDark) {
    sCtx.shadowColor = activeColor;
    sCtx.shadowBlur = 10;
  }
  const spacing = Math.max(14, lam / 24);
  for (let x = (slitPhase % spacing); x < barrierX; x += spacing) {
    sCtx.globalAlpha = 0.35;
    sCtx.beginPath();
    sCtx.moveTo(x, 20);
    sCtx.lineTo(x, H - 20);
    sCtx.stroke();
  }

  // Ondas difractadas desde cada rendija
  const maxR = screenX - barrierX;
  for (let r = (slitPhase % spacing); r < maxR; r += spacing) {
    sCtx.globalAlpha = Math.max(0.05, 0.45 * (1 - r / maxR));
    [slit1Y, slit2Y].forEach(sy => {
      sCtx.beginPath();
      sCtx.arc(barrierX, sy, r, -Math.PI / 2.3, Math.PI / 2.3);
      sCtx.stroke();
    });
  }
  sCtx.restore();

  // Barrera con las dos rendijas
  sCtx.fillStyle = isDark ? '#1e293b' : '#334155';
  const slitGap = 10;
  sCtx.fillRect(barrierX - 5, 0, 10, slit1Y - slitGap);
  sCtx.fillRect(barrierX - 5, slit1Y + slitGap, 10, (slit2Y - slitGap) - (slit1Y + slitGap));
  sCtx.fillRect(barrierX - 5, slit2Y + slitGap, 10, H - (slit2Y + slitGap));

  // Detector "Qué-camino" si está activo
  if (toggleDetector.checked) {
    sCtx.save();
    sCtx.fillStyle = detectColor;
    if (isDark) {
      sCtx.shadowColor = detectColor;
      sCtx.shadowBlur = 14;
    }
    sCtx.beginPath();
    sCtx.arc(barrierX + 14, slit1Y, 5, 0, Math.PI * 2);
    sCtx.arc(barrierX + 14, slit2Y, 5, 0, Math.PI * 2);
    sCtx.fill();
    sCtx.restore();
  }

  // Acumular impactos cuánticos en la pantalla
  for (let k = 0; k < 4; k++) {
    if (detectorHits.length < 900) {
      detectorHits.push(sampleSlitHit(H, sepPx, lam, toggleDetector.checked));
    }
  }

  // Pantalla detectora y curva de intensidad geodésica neón
  sCtx.strokeStyle = isDark ? 'rgba(255,255,255,0.25)' : '#94a3b8';
  sCtx.lineWidth = 2;
  sCtx.beginPath();
  sCtx.moveTo(screenX, 15);
  sCtx.lineTo(screenX, H - 15);
  sCtx.stroke();

  // Dibujar impactos individuales
  sCtx.fillStyle = activeColor;
  detectorHits.forEach((hy, idx) => {
    const jitterX = screenX + 4 + (idx % 18);
    sCtx.fillRect(jitterX, hy, 2.2, 2.2);
  });

  // Curva de distribución de probabilidad I(y) con efecto neón
  sCtx.save();
  sCtx.beginPath();
  sCtx.strokeStyle = isDark ? '#00ff9d' : '#059669';
  sCtx.lineWidth = 2.6;
  if (isDark) {
    sCtx.shadowColor = '#00ff9d';
    sCtx.shadowBlur = 14;
  }
  for (let y = 15; y < H - 15; y += 2) {
    const dy = y - H / 2;
    let intensity = 0;
    if (toggleDetector.checked) {
      const g1 = Math.exp(-Math.pow(y - slit1Y, 2) / (2 * 26 * 26));
      const g2 = Math.exp(-Math.pow(y - slit2Y, 2) / (2 * 26 * 26));
      intensity = (g1 + g2) * 85;
    } else {
      const scale = (sepPx * 0.042) * (520 / lam);
      const env = Math.exp(-(dy * dy) / (2 * 95 * 95));
      intensity = env * Math.pow(Math.cos(dy * scale), 2) * 115;
    }
    const px = screenX + 28 + intensity;
    if (y === 15) sCtx.moveTo(px, y);
    else sCtx.lineTo(px, y);
  }
  sCtx.stroke();
  sCtx.restore();

  slitPhase += 1.25;
  requestAnimationFrame(animateDoubleSlit);
}

// ==========================================================================
// 3. PHOTOELECTRIC EFFECT SIMULATOR (E = hν - Φ)
// ==========================================================================
const photoCanvas = document.getElementById('photoCanvas');
const phCtx = photoCanvas.getContext('2d');
const metalSelect = document.getElementById('metalSelect');
const photoLambda = document.getElementById('photoLambda');
const photoLambdaVal = document.getElementById('photoLambdaVal');
const photonEnergyVal = document.getElementById('photonEnergyVal');
const kineticMaxVal = document.getElementById('kineticMaxVal');
const photoStatusVal = document.getElementById('photoStatusVal');

let photons = [];
let electrons = [];

function animatePhotoelectric() {
  const W = photoCanvas.width;
  const H = photoCanvas.height;
  const isDark = currentTheme === 'dark';

  const phi = parseFloat(metalSelect.value);
  const lam = parseFloat(photoLambda.value);
  photoLambdaVal.textContent = `${lam} nm`;

  // Energía del fotón en eV: E = hc / (λ * e)
  const photonEv = (CONSTANTS.h * CONSTANTS.c) / (lam * 1e-9 * CONSTANTS.eV);
  const kMax = Math.max(0, photonEv - phi);
  const isEmitting = photonEv > phi;

  photonEnergyVal.textContent = `${photonEv.toFixed(2)} eV`;
  kineticMaxVal.textContent = `${kMax.toFixed(2)} eV`;

  const dict = I18N[currentLang];
  photoStatusVal.textContent = isEmitting ? dict.photoActive : dict.photoBlocked;
  photoStatusVal.style.color = isEmitting ? 'var(--neon-green)' : 'var(--neon-magenta)';

  phCtx.fillStyle = isDark ? '#050811' : '#f8fafc';
  phCtx.fillRect(0, 0, W, H);

  // Placa metálica (cátodo) y ánodo
  const plateX = 180;
  const anodeX = 720;
  phCtx.fillStyle = isDark ? '#1e293b' : '#64748b';
  phCtx.fillRect(plateX - 14, 45, 14, H - 90);
  phCtx.fillRect(anodeX, 45, 12, H - 90);

  // Generar fotones incidentes
  if (Math.random() < 0.16) {
    photons.push({
      x: 40,
      y: 30 + Math.random() * 80,
      targetY: 75 + Math.random() * (H - 150)
    });
  }

  const pColor = lam < 400 ? '#b5179e' : (lam < 500 ? '#00f3ff' : (lam < 580 ? '#00ff9d' : '#ff2a85'));

  phCtx.save();
  phCtx.strokeStyle = pColor;
  phCtx.lineWidth = 2.2;
  if (isDark) {
    phCtx.shadowColor = pColor;
    phCtx.shadowBlur = 12;
  }

  for (let i = photons.length - 1; i >= 0; i--) {
    const p = photons[i];
    const dx = plateX - p.x;
    const dy = p.targetY - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 10) {
      if (isEmitting) {
        electrons.push({
          x: plateX + 6,
          y: p.targetY,
          vx: 1.8 + kMax * 1.4,
          vy: (Math.random() - 0.5) * 0.6
        });
      }
      photons.splice(i, 1);
      continue;
    }
    p.x += (dx / dist) * 5.2;
    p.y += (dy / dist) * 5.2;

    // Paquete de onda sinusoidal del fotón
    phCtx.beginPath();
    for (let s = -12; s <= 12; s += 3) {
      const wx = p.x + s;
      const wy = p.y + Math.sin(s * 0.6) * 4;
      if (s === -12) phCtx.moveTo(wx, wy);
      else phCtx.lineTo(wx, wy);
    }
    phCtx.stroke();
  }
  phCtx.restore();

  // Dibujar fotoelectrones eyectados con efecto neón cian
  phCtx.save();
  phCtx.fillStyle = isDark ? '#00f3ff' : '#0077b6';
  if (isDark) {
    phCtx.shadowColor = '#00f3ff';
    phCtx.shadowBlur = 14;
  }
  for (let i = electrons.length - 1; i >= 0; i--) {
    const e = electrons[i];
    e.x += e.vx;
    e.y += e.vy;
    if (e.x >= anodeX) {
      electrons.splice(i, 1);
      continue;
    }
    phCtx.beginPath();
    phCtx.arc(e.x, e.y, 4.2, 0, Math.PI * 2);
    phCtx.fill();
  }
  phCtx.restore();

  requestAnimationFrame(animatePhotoelectric);
}

// ==========================================================================
// 4. I18N, LEVEL TOGGLE, TABS & THEME SWITCHER
// ==========================================================================
function applyLanguage(lang) {
  currentLang = lang;
  const dict = I18N[lang];
  document.documentElement.lang = lang;

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) {
      el.textContent = dict[key];
    }
  });

  // Actualizar etiqueta del botón de tema
  const themeLabel = document.getElementById('themeLabel');
  themeLabel.textContent = currentTheme === 'dark' ? dict.themeLight : dict.themeDark;

  // Actualizar texto explicativo de doble rendija
  slitExplanation.textContent = toggleDetector.checked ? dict.slitInfoParticle : dict.slitInfoWave;

  drawPlanckChart();
  if (window.MathJax && window.MathJax.typesetPromise) {
    window.MathJax.typesetPromise();
  }
}

document.querySelectorAll('.lang-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    applyLanguage(btn.dataset.lang);
  });
});

// Selector de Nivel (Bachillerato / Universidad)
document.querySelectorAll('.lvl-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.lvl-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentLevel = btn.dataset.level;

    document.querySelectorAll('.lvl-hs').forEach(el => {
      el.classList.toggle('hidden', currentLevel !== 'hs');
    });
    document.querySelectorAll('.lvl-uni').forEach(el => {
      el.classList.toggle('hidden', currentLevel !== 'uni');
    });
    if (window.MathJax && window.MathJax.typesetPromise) {
      window.MathJax.typesetPromise();
    }
  });
});

// Pestañas de laboratorios complementarios
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const targetId = btn.dataset.tab;
    document.querySelectorAll('.tab-panel').forEach(panel => {
      panel.classList.toggle('hidden', panel.id !== targetId);
    });
  });
});

// Selector de Tema Oscuro / Claro
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');

themeToggle.addEventListener('click', () => {
  currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', currentTheme);
  themeIcon.textContent = currentTheme === 'dark' ? '☀️' : '🌙';
  const dict = I18N[currentLang];
  document.getElementById('themeLabel').textContent = currentTheme === 'dark' ? dict.themeLight : dict.themeDark;
  drawPlanckChart();
});

// Inicialización
drawPlanckChart();
animateDoubleSlit();
animatePhotoelectric();
