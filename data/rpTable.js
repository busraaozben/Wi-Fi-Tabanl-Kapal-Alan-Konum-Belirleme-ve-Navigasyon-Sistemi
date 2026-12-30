// data/rpTable.js — veri setindeki RP kodları (RP0..RP19) -> mapData düğümleri
// DİKKAT: RP1 ve RP19 yerinde doğrulanmalı. Veri setinde RP1 "Asansor" ama koordinatı
// haritadaki MER2'de; RP19 "Merdiven2" ama koordinatı haritadaki AS'de.
// Burada isim esas alındı.
export const RP_TABLE = {
  RP0: { node: 'AG' },
  RP1: { node: 'AS' },
  RP2: { node: 'TSG' },
  RP3: { node: 'DZ02' },
  RP4: { node: 'DZ01' },
  RP5: { node: 'CZ11' },
  RP6: { node: 'CZ10' },
  RP7: { node: 'CZ9' },
  RP8: { node: 'CZ8' },
  RP9: { node: 'CZ7' },
  RP10: { node: 'CZ6' },
  RP11: { node: 'CZ5' },
  RP12: { node: 'CZ4' },
  RP13: { node: 'CZ3' },
  RP14: { node: 'CZ2' },
  RP15: { node: 'CZ1' },
  RP16: { node: 'TS' },
  RP17: { node: 'MER' },
  RP18: { node: 'AS2' },
  RP19: { node: 'MER2' },
};
