// services/directions.js
import { N, SC, SPEED } from '../data/mapData';

const TURN = 0.35; // rad (~20°): bunun üstü "dönüş" sayılır
const U_TURN = (150 * Math.PI) / 180;

const clean = (s = '') => s.replace(' (sanal)', '');

// Yol (düğüm listesi) -> adım adım tarif
export function buildSteps(path) {
  const P = path.map((k) => N[k]);
  const keys = [0]; // dönüş noktalarının indeksleri
  const turns = {};

  for (let i = 1; i < P.length - 1; i++) {
    const ax = P[i].x - P[i - 1].x, ay = P[i].y - P[i - 1].y;
    const bx = P[i + 1].x - P[i].x, by = P[i + 1].y - P[i].y;
    const ang = Math.atan2(ax * by - ay * bx, ax * bx + ay * by);
    if (Math.abs(ang) > TURN) {
      keys.push(i);
      turns[i] = ang;
    }
  }
  keys.push(P.length - 1);

  const steps = [];
  for (let s = 0; s < keys.length - 1; s++) {
    const i0 = keys[s];
    const i1 = keys[s + 1];
    let L = 0;
    for (let j = i0; j < i1; j++) {
      L += Math.hypot(P[j + 1].x - P[j].x, P[j + 1].y - P[j].y);
    }
    const m = Math.max(1, Math.round(L * SC));

    let icon = '↑';
    let text = 'Düz ilerleyin';
    if (s > 0) {
      const a = turns[i0];
      if (Math.abs(a) > U_TURN) { icon = '↩'; text = 'Geri dönün'; }
      else if (a > 0) { icon = '↱'; text = 'Sağa dönün'; }
      else { icon = '↰'; text = 'Sola dönün'; }
    }
    const end = P[i1];
    if (i1 !== P.length - 1 && end.t !== 'j') text += ` (${clean(end.l)} yanından)`;
    steps.push({ icon, text });
  }

  const last = P[P.length - 1];
  steps.push({ icon: '⚑', text: `Hedefe vardınız: ${clean(last.l)}` });
  return steps;
}

export function formatDuration(sec) {
  const s = Math.max(1, Math.round(sec));
  if (s < 60) return `${s} sn`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return r ? `${m} dk ${r} sn` : `${m} dk`;
}

export function summarize(lengthPx) {
  const meters = Math.round(lengthPx * SC);
  return { meters, seconds: (lengthPx * SC) / SPEED };
}