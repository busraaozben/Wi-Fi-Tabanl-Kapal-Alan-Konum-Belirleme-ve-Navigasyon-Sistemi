// hooks/useWalker.js — adım (ivmeölçer) + pusula ile noktayı koridorda yürütür
import { useEffect, useRef, useState } from 'react';
import { Accelerometer } from 'expo-sensors';
import * as Location from 'expo-location';
import { N, E } from '../data/mapData';
import { dist, guide } from '../services/guidance';
import { door } from '../services/doors';

// Yürünebilen yollar: yalnızca koridorlar (odaların içine giden kollar hariç)
const WALK = E.filter(([a, b]) => N[a].t !== 'r' && N[b].t !== 'r');

function snap(p) {
  let best;
  WALK.forEach(([a, b]) => {
    const dx = N[b].x - N[a].x, dy = N[b].y - N[a].y;
    const t = Math.max(0, Math.min(1, ((p.x - N[a].x) * dx + (p.y - N[a].y) * dy) / (dx * dx + dy * dy || 1)));
    const q = { x: N[a].x + dx * t, y: N[a].y + dy * t, a, b };
    q.d = dist(p, q);
    if (!best || q.d < best.d) best = q;
  });
  return best;
}

const dot = (from, to, ux, uy) => ((to.x - from.x) * ux + (to.y - from.y) * uy) / (dist(from, to) || 1);
const toward = (o, t, len, a, b) => {
  const k = Math.min(1, len / (dist(o, t) || 1));
  return { x: o.x + (t.x - o.x) * k, y: o.y + (t.y - o.y) * k, a, b };
};

function move(p, ux, uy, len) {
  // 1) Bulunduğu koridorda devam
  for (const [from, to] of [[p.a, p.b], [p.b, p.a]]) {
    if (dot(N[from], N[to], ux, uy) > 0.5 && dist(p, N[to]) > 1) return toward(p, N[to], len, from, to);
  }
  // 2) Yakındaki kavşaktan (3,5 m) başka koridora dön
  const node = [p.a, p.b].sort((x, y) => dist(p, N[x]) - dist(p, N[y]))[0];
  if (dist(p, N[node]) > 35) return p;
  let best = null;
  WALK.filter((e) => e.includes(node)).forEach(([a, b]) => {
    const n = a === node ? b : a;
    const d = dot(N[node], N[n], ux, uy);
    if (d > 0.5 && (!best || d > best.d)) best = { n, d };
  });
  return best ? toward(N[node], N[best.n], len, node, best.n) : p;
}

export default function useWalker(location, dest, offset, stepM) {
  const [pos, setPos] = useState(null);
  const [info, setInfo] = useState({ steps: 0, heading: null });
  const live = useRef({});
  live.current = { ...live.current, dest, offset, stepM };

  // Wi-Fi konumu: ilk yer ve büyük sapmaların (25 m+) düzeltilmesi
  useEffect(() => {
    if (!location) live.current.pos = null;
    else if (!live.current.pos || dist(live.current.pos, location) > 250) live.current.pos = snap(location);
    setPos(live.current.pos);
  }, [location]);

  const active = !!location;
  useEffect(() => {
    if (!active) return;
    let heading = null;
    let compass;
    let closed = false;
    let armed = true;
    let last = 0;
    Location.watchHeadingAsync((h) => (heading = h.magHeading))
      .then((s) => (closed ? s.remove() : (compass = s)))
      .catch((e) => console.warn(e.message));
    Accelerometer.setUpdateInterval(60);
    const steps = Accelerometer.addListener(({ x, y, z }) => {
      const g = Math.hypot(x, y, z);
      if (g < 1.02) armed = true;
      if (!armed || g < 1.1 || Date.now() - last < 330) return;
      armed = false;
      last = Date.now();
      setInfo((i) => ({ steps: i.steps + 1, heading: heading === null ? null : Math.round(heading) }));
      const { pos: p, dest: to, offset: off, stepM: m } = live.current;
      if (!p) return;
      let ux, uy;
      if (off !== null && heading !== null) {
        const a = ((heading - off) * Math.PI) / 180;
        ux = Math.cos(a);
        uy = Math.sin(a);
      } else {
        // Yön ayarlanmadıysa rota boyunca ilerle
        const next = to && guide(p, door(to))?.pts[1];
        if (!next) return;
        const d = dist(p, next) || 1;
        ux = (next.x - p.x) / d;
        uy = (next.y - p.y) / d;
      }
      live.current.pos = move(p, ux, uy, m * 10);
      setPos(live.current.pos);
    });
    return () => {
      closed = true;
      compass?.remove();
      steps.remove();
    };
  }, [active]);

  return [pos, info];
}
