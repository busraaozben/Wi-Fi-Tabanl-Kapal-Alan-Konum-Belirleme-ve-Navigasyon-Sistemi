// hooks/useTracking.js — açıkken Wi-Fi tarar ve konumu günceller
import { useEffect, useState } from 'react';
import { N } from '../data/mapData';
import { FINGERPRINTS } from '../data/fingerprints';
import { knnPredict } from '../services/knn';
import { scanWifi } from '../services/wifiScan';
import { getLocation, rpToMapPosition, setRpLocation } from '../services/locationService';

const INTERVAL = 5000; // Android sınırlarsa yeni sonuç yaklaşık 30 sn'de bir gelir
const UZAK = 200; // harita birimi (~20 m): daha uzak sıçrama ikinci taramayla doğrulanır
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export default function useTracking(active) {
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (!active) return;
    let alive = true;
    let timer;
    let lastScan = '';
    let pending = null;

    const tick = async () => {
      try {
        const readings = await scanWifi();
        const scan = JSON.stringify(readings);
        // Aynı (eski) tarama sonucunu tekrar değerlendirme
        if (alive && scan !== lastScan) {
          lastScan = scan;
          const rp = knnPredict(readings, FINGERPRINTS);
          if (!rp) setStatus('Bina ağı yok');
          else {
            const next = rpToMapPosition(rp);
            const cur = getLocation();
            const ok = !cur || !next || dist(cur, next) <= UZAK || (pending && dist(pending, next) <= UZAK);
            pending = ok ? null : next;
            if (ok) setRpLocation(rp);
            setStatus(ok ? 'Takip ediliyor' : 'Doğrulanıyor…');
          }
        }
      } catch (e) {
        if (alive) setStatus(e.message);
      }
      if (alive) timer = setTimeout(tick, INTERVAL);
    };

    setStatus('Taranıyor…');
    tick();
    return () => {
      alive = false;
      clearTimeout(timer);
      setStatus('');
    };
  }, [active]);

  return status;
}
