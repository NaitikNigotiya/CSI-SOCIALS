export const CSI_COLORS = {
  background: '#080808',
  domeHighlight: '#505055', // Dome upper highlight
  domeMid: '#242426',       // Dome middle surface
  domeLow: '#0C0C0C',       // Dome lower surface
  grid: '#A8A8AD',          // Silver grid lines
  rim: '#D4D4D4',           // Horizon rim light
  markers: '#E0E0E0',       // Intersection markers
  text: '#FFFFFF',          // Primary text
  secondary: '#8A8A8A',
  silver: '#D4D4D4',
  dome: '#242426',
  globe: '#242426',
};

export const DOME_CONFIG = {
  R: 16.5,
  YMIN: 16.5 * Math.cos((80 * Math.PI) / 180),
  Y_SHIFT: -4.6,
  STEP: 1.6,
  WX: 38.4, // 24 columns * 1.6 = 38.4 -> exact integer multiple of STEP
  WZ: 35.2, // 22 rows * 1.6 = 35.2 -> exact integer multiple of STEP
  COLLAGE: [
    [-1.25, 0.2, 1.5, 2.0],
    [0.4, 0.72, 1.6, 1.05],
    [0.3, -0.5, 1.1, 1.1],
    [1.5, -0.35, 1.0, 1.4],
  ],
};

export const RMAX2 = DOME_CONFIG.R * DOME_CONFIG.R - DOME_CONFIG.YMIN * DOME_CONFIG.YMIN;

export const SLOTS = [];
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 4; c++) {
    SLOTS.push([c * 8.8 + (r % 2) * 4.4, r * 7.2]);
  }
}

export function wrapTo(v, W) {
  return (((v + W / 2) % W + W) % W) - W / 2;
}

export function domeHeight(x, z) {
  const q = DOME_CONFIG.R * DOME_CONFIG.R - x * x - z * z;
  return q > 0 ? Math.sqrt(q) : -1;
}

export function smoothstep(a, b, x) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
