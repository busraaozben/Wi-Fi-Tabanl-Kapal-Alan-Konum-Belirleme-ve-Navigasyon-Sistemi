// data/mapData.js
// HTML'deki harita verisi. Koordinatlar ve bağlantılar değiştirilmedi.

export const SC = 0.1; // 1 piksel ≈ 0,1 m (tahmini)
export const SPEED = 1.3; // yürüme hızı, m/sn
export const HOME = { x: 35, y: 45, w: 700, h: 470 }; // "tüm kat" görünümü

export const N = {}; // düğümler
export const E = []; // kenarlar (bağlantılar)

const add = (id, x, y, l, t) => {
    N[id] = { id, x, y, l, t: t || 'j' }; // t: 'j' kavşak, 'r' oda, 'c' özel nokta
};
const chain = (a) => {
    for (let i = 0; i < a.length - 1; i++) E.push([a[i], a[i + 1]]);
};

for (let i = 1; i <= 10; i++) {
    add('CZ' + i, 65 + 70 * (i - 1), 70, 'CZ' + i, 'r');
    add('T' + i, 65 + 70 * (i - 1), 120);
}
add('CZ11', 695, 190, 'CZ11', 'r');
add('R0', 575, 120);
add('R1', 575, 190);
add('RJ', 575, 255);
add('DZ01', 658, 290, 'DZ01', 'r');
add('DZ02', 658, 380, 'DZ02', 'r');
add('B', 575, 490);
add('GT', 390, 120);
add('D1', 575, 290);
add('D2', 575, 380);
add('LM1', 205, 200);
add('LJ', 205, 255);
add('LM3', 205, 320);
add('MJ', 505, 255);
add('MER', 270, 200, 'Merdiven', 'r');
add('TS', 150, 260, 'Tuvalet Sol', 'r');
add('AS2', 270, 320, 'Asansör 2', 'r');
add('AG', 390, 255, 'Ana Giriş Güvenlik', 'c');
add('AS', 505, 275, 'Asansör', 'r');
add('MER2', 505, 195, 'Merdiven 2 (sanal)', 'r');
add('TSG', 505, 490, 'Tuvalet Sağ', 'r');

chain(['T1', 'T2', 'T3', 'T4', 'T5', 'GT', 'T6', 'T7', 'T8', 'R0', 'T9', 'T10']);
for (let i = 1; i <= 10; i++) chain(['CZ' + i, 'T' + i]);
chain(['T3', 'LM1', 'LJ', 'LM3']);
chain(['MER', 'LM1']);
chain(['TS', 'LJ']);
chain(['AS2', 'LM3']);
chain(['GT', 'AG', 'MJ']);
chain(['AS', 'MJ']);
chain(['MER2', 'MJ']);
chain(['R0', 'R1', 'RJ', 'D1', 'D2', 'B', 'TSG']);
chain(['DZ01', 'D1']);
chain(['DZ02', 'D2']);
chain(['CZ10', 'CZ11']);

// Haritada çizilen / seçilebilen noktalar (kavşaklar hariç)
export const SELECTABLE_IDS = Object.values(N)
    .filter((n) => n.t !== 'j')
    .map((n) => n.id);

// Oda etiketlerindeki simgeler
export const ICONS = {
    MER: '🪜',
    MER2: '🪜',
    AS: '🛗',
    AS2: '🛗',
    TS: '🚻',
    TSG: '🚻',
};