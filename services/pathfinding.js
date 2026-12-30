// services/pathfinding.js
import { N, E } from '../data/mapData';

// Komşuluk listesi: her düğüm için [komşu, uzaklık(piksel)]
const adj = {};
Object.keys(N).forEach((k) => (adj[k] = []));
E.forEach(([a, b]) => {
  const d = Math.hypot(N[a].x - N[b].x, N[a].y - N[b].y);
  adj[a].push([b, d]);
  adj[b].push([a, d]);
});

// En kısa yol (Dijkstra). { path: [id, ...], length } ya da null döner.
export function dijkstra(from, to) {
  const dist = {};
  const prev = {};
  const done = {};
  Object.keys(N).forEach((k) => (dist[k] = Infinity));
  dist[from] = 0;

  for (;;) {
    let u = null;
    let best = Infinity;
    for (const k in dist) {
      if (!done[k] && dist[k] < best) {
        best = dist[k];
        u = k;
      }
    }
    if (u === null || u === to) break;
    done[u] = true;
    for (const [v, w] of adj[u]) {
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        prev[v] = u;
      }
    }
  }

  if (dist[to] === Infinity) return null;
  const path = [];
  for (let c = to; c !== undefined; c = prev[c]) path.unshift(c);
  return { path, length: dist[to] };
}