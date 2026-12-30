// hooks/usePreview.js
import { useState, useRef, useCallback, useEffect } from 'react';

function pointAt(route, d) {
  const { pts, cum } = route;
  for (let i = 1; i < pts.length; i++) {
    if (d <= cum[i]) {
      const seg = cum[i] - cum[i - 1] || 1;
      const t = (d - cum[i - 1]) / seg;
      return {
        x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t,
        y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t,
      };
    }
  }
  return pts[pts.length - 1];
}

export default function usePreview(route) {
  const [pos, setPos] = useState(null);
  const raf = useRef(null);

  const stop = useCallback(() => {
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = null;
    setPos(null);
  }, []);

  // Rota değişince önizlemeyi durdur
  useEffect(() => stop, [route, stop]);

  const start = useCallback(() => {
    if (!route) return;
    if (raf.current) cancelAnimationFrame(raf.current);
    const total = route.cum[route.cum.length - 1];
    const dur = Math.min(8000, Math.max(2500, total * 6)); // ms
    const t0 = Date.now();
    const step = () => {
      const k = Math.min(1, (Date.now() - t0) / dur);
      setPos(pointAt(route, total * k));
      if (k < 1) raf.current = requestAnimationFrame(step);
      else raf.current = null;
    };
    raf.current = requestAnimationFrame(step);
  }, [route]);

  return { pos, start, stop };
}