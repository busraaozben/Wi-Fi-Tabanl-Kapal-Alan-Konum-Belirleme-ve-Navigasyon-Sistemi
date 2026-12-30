// services/guidance.js — bulunulan noktadan hedefe kalan yol ve sıradaki dönüş
import { N } from '../data/mapData';
import { dijkstra } from './pathfinding';

export const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);

export function guide(pos, dest) {
  let best = null;
  for (const end of [pos.a, pos.b]) {
    const r = dijkstra(end, dest);
    if (r && (!best || dist(pos, N[end]) + r.length < best.total))
      best = { total: dist(pos, N[end]) + r.length, path: r.path };
  }
  if (!best) return null;
  const pts = [pos, ...best.path.map((k) => N[k])].filter((p, i, a) => i === 0 || dist(p, a[i - 1]) > 1);
  let along = 0;
  let turn = null;
  for (let i = 1; i < pts.length - 1 && !turn; i++) {
    along += dist(pts[i - 1], pts[i]);
    const ax = pts[i].x - pts[i - 1].x, ay = pts[i].y - pts[i - 1].y;
    const bx = pts[i + 1].x - pts[i].x, by = pts[i + 1].y - pts[i].y;
    const ang = Math.atan2(ax * by - ay * bx, ax * bx + ay * by);
    if (Math.abs(ang) > 0.35) turn = { id: pts[i].id, dir: ang > 0 ? 'Sağa' : 'Sola', m: Math.round(along * 0.1) };
  }
  return { pts, turn, total: best.total, m: Math.round(best.total * 0.1) };
}
