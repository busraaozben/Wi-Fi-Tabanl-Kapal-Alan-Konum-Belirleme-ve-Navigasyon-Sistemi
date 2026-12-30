// services/hitTest.js
import { N, SELECTABLE_IDS } from '../data/mapData';

const TOL = 4; // parmak payı (harita birimi)

// (x, y) harita koordinatında hangi oda/nokta var? Yoksa null.
export function findPlaceAt(x, y) {
  let best = null;
  let bestD = Infinity;
  for (const k of SELECTABLE_IDS) {
    const n = N[k];
    let hit = false;
    if (n.t === 'r') {
      const hw = (/^(CZ|DZ)/.test(k) ? 60 : 88) / 2; // MapView'deki oda genişliği
      hit = Math.abs(x - n.x) <= hw + TOL && Math.abs(y - n.y) <= 16 + TOL;
    } else {
      const d = Math.hypot(x - n.x, y - n.y);
      const onCircle = d <= 18; // daire (parmak için biraz geniş)
      const onLabel = Math.abs(x - n.x) <= 55 && y - n.y >= 16 && y - n.y <= 36; // altındaki yazı
      hit = onCircle || onLabel;
    }
    if (hit) {
      const d = Math.hypot(x - n.x, y - n.y);
      if (d < bestD) {
        bestD = d;
        best = k;
      }
    }
  }
  return best;
}