// services/doors.js — her odanın koridordaki kapı noktası
export const DOORS = {
  CZ1: 'T1', CZ2: 'T2', CZ3: 'T3', CZ4: 'T4', CZ5: 'T5', CZ6: 'T6', CZ7: 'T7', CZ8: 'T8', CZ9: 'T9',
  CZ10: 'T10', CZ11: 'T10', DZ01: 'D1', DZ02: 'D2', MER: 'LM1', TS: 'LJ', AS2: 'LM3',
  AS: 'MJ', MER2: 'MJ', TSG: 'B',
};
export const door = (id) => DOORS[id] || id;
