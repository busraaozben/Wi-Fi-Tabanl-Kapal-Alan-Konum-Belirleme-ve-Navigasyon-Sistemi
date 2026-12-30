// hooks/useRoute.js
import { useMemo } from 'react';
import { N } from '../data/mapData';
import { dijkstra } from '../services/pathfinding';
import { buildSteps, summarize } from '../services/directions';
import { door } from '../services/doors';

export default function useRoute(startId, endId) {
  return useMemo(() => {
    if (!startId || !endId || startId === endId) return null;
    const r = dijkstra(door(startId), door(endId));
    if (!r || r.path.length < 2) return null;

    const pts = r.path.map((k) => ({ x: N[k].x, y: N[k].y }));
    const cum = [0]; // kümülatif mesafe
    for (let i = 1; i < pts.length; i++) {
      cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    }
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);

    return {
      path: r.path,
      length: r.length,
      pts,
      cum,
      points: pts.map((p) => `${p.x},${p.y}`).join(' '),
      bounds: { x: minX, y: minY, w: Math.max(maxX - minX, 60), h: Math.max(maxY - minY, 60) },
      steps: buildSteps(r.path).map((s) =>
        s.icon === '⚑' ? { ...s, text: `Hedefe vardınız: ${N[endId].l}` } : s
      ),
      ...summarize(r.length),
    };
  }, [startId, endId]);
}