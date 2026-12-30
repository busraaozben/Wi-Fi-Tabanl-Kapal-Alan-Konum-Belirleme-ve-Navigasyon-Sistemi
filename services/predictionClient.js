// services/predictionClient.js — tahmin telefonda yapılır, sunucu gerekmez
import { FINGERPRINTS } from '../data/fingerprints';
import { knnPredict } from './knn';
import { setRpLocation } from './locationService';

function apply(rp) {
  if (!rp) throw new Error('Bina ağı yok');
  if (!setRpLocation(rp)) throw new Error(`Tabloda yok: ${rp}`);
  return { rp };
}

export const predictFromScan = async (readings) => apply(knnPredict(readings, FINGERPRINTS));

// Kayıtlı bir taramayla deneme (o günün verisi hariç tutulur)
export async function testPrediction() {
  const s = FINGERPRINTS[Math.floor(Math.random() * FINGERPRINTS.length)];
  const train = FINGERPRINTS.filter((f) => f.date !== s.date);
  return { ...apply(knnPredict(s.r, train)), gercek: s.rp };
}
