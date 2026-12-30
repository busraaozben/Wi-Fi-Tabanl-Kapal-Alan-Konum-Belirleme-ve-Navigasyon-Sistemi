// hooks/useSmoothPosition.js — noktayı yeni konuma koridor boyunca kaydırır
import { useEffect, useRef, useState } from 'react';
import { N } from '../data/mapData';
import { dijkstra } from '../services/pathfinding';

const SURE = 3000; // ms

export default function useSmoothPosition(location) {
  const [pos, setPos] = useState(null);
  const posRef = useRef(null);
  const nodeRef = useRef(null);

  useEffect(() => {
    const set = (p) => {
      posRef.current = p;
      setPos(p);
    };
    if (!location) {
      nodeRef.current = null;
      set(null);
      return;
    }
    const from = posRef.current;
    const route = nodeRef.current && location.nodeId ? dijkstra(nodeRef.current, location.nodeId) : null;
    nodeRef.current = location.nodeId;
    if (!from) {
      set({ x: location.x, y: location.y });
      return;
    }
    const pts = [from, ...(route ? route.path.slice(1).map((k) => N[k]) : [location])];
    const cum = [0];
    for (let i = 1; i < pts.length; i++) {
      cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    }
    const total = cum[cum.length - 1];
    const t0 = Date.now();
    let raf;
    const step = () => {
      const k = Math.min(1, (Date.now() - t0) / SURE);
      let i = 1;
      while (i < pts.length - 1 && cum[i] < total * k) i++;
      const t = (total * k - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
      const a = pts[i - 1];
      const b = pts[i] || a;
      set({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [location]);

  return pos;
}
