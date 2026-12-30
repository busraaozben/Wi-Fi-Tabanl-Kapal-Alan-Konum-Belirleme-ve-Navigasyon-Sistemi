// services/locationService.js
import { N } from '../data/mapData';
import { RP_TABLE } from '../data/rpTable';

let current = null; // { rpId, nodeId, x, y } ya da null
const listeners = new Set();

function emit() {
  listeners.forEach((cb) => cb(current));
}

// RP kodunu harita noktasına çevirir; tabloda yoksa null
export function rpToMapPosition(rpId) {
  const e = RP_TABLE[rpId];
  if (!e) return null;
  if (e.node && N[e.node]) {
    return { nodeId: e.node, x: N[e.node].x, y: N[e.node].y };
  }
  if (typeof e.x === 'number' && typeof e.y === 'number') {
    return { nodeId: null, x: e.x, y: e.y };
  }
  return null;
}

// KNN'in vereceği RP ile konumu güncelle (ileride burası kullanılacak)
export function setRpLocation(rpId) {
  const pos = rpToMapPosition(rpId);
  if (!pos) return false;
  current = { rpId, ...pos };
  emit();
  return true;
}

// Sensörsüz test: bir düğümü "bulunduğum yer" yap
export function setMockLocation(nodeId) {
  if (!N[nodeId]) return;
  current = { rpId: null, nodeId, x: N[nodeId].x, y: N[nodeId].y };
  emit();
}

export function clearLocation() {
  current = null;
  emit();
}

export function getLocation() {
  return current;
}

export function subscribe(cb) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}