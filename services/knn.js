// services/knn.js — k=5, Manhattan, uzaklık ağırlıklı (Python modeliyle aynı ayar)
const K = 5;
const BOS = -100; // taramada görülmeyen erişim noktası

export function knnPredict(readings, data) {
  const cols = new Set();
  data.forEach((s) => Object.keys(s.r).forEach((b) => cols.add(b)));
  if (!Object.keys(readings).some((b) => cols.has(b))) return null; // tanıdık ağ yok

  const near = data
    .map((s) => {
      let d = 0;
      cols.forEach((b) => (d += Math.abs((readings[b] ?? BOS) - (s.r[b] ?? BOS))));
      return { rp: s.rp, d };
    })
    .sort((a, b) => a.d - b.d)
    .slice(0, K);

  const exact = near.filter((n) => n.d === 0);
  const votes = {};
  (exact.length ? exact : near).forEach((n) => {
    votes[n.rp] = (votes[n.rp] || 0) + (n.d ? 1 / n.d : 1);
  });
  return Object.keys(votes).sort().reduce((a, b) => (votes[b] > votes[a] ? b : a));
}
