// hooks/useMapCamera.js
import { useRef, useState, useMemo, useCallback } from 'react';
import { Gesture } from 'react-native-gesture-handler';
import { HOME } from '../data/mapData';
import { TILT } from '../components/MapView';

const MIN_W = 140; // en çok yakınlaşma (HTML ile aynı)
const MAX_W = 1400; // en çok uzaklaşma (HTML ile aynı)
const FIT_PAD = 30; // "tüm katı sığdır" kenar boşluğu (HTML ile aynı)
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Verilen alanı (bounds) ekrana kenar boşluğuyla sığdıran kamera
function fitCam(bounds, pad, size) {
    let W = bounds.w + 2 * pad;
    let H = bounds.h + 2 * pad;
    const ar = size.w / size.h;
    if (W / H < ar) W = H * ar;
    else H = W / ar;
    return {
        x: bounds.x + bounds.w / 2 - W / 2,
        y: bounds.y + bounds.h / 2 - H / 2,
        w: W,
    };
}

// onMapTap(x, y): haritaya dokunulunca, dokunulan HARİTA koordinatını bildirir
export default function useMapCamera(onMapTap) {
    const [size, setSize] = useState({ w: 0, h: 0 });
    const [cam, setCamState] = useState({ x: HOME.x, y: HOME.y, w: HOME.w });
    const camRef = useRef(cam);
    const [rot, setRotState] = useState(0); // harita açısı (derece)
    const rotRef = useRef(0);
    const setRot = useCallback((r) => {
        rotRef.current = r;
        setRotState(r);
    }, []);
    const sizeRef = useRef(size);
    const animRef = useRef(null);
    const initialized = useRef(false);
    const tapRef = useRef(onMapTap);
    tapRef.current = onMapTap; // her çizimde güncel fonksiyonu tut

    const setCam = useCallback((c) => {
        camRef.current = c;
        setCamState(c);
    }, []);

    const stopAnim = useCallback(() => {
        if (animRef.current) cancelAnimationFrame(animRef.current);
        animRef.current = null;
    }, []);

    // Kamerayı yumuşakça hedefe götürür
    const animateTo = useCallback(
        (target, ms = 450) => {
            stopAnim();
            const from = { ...camRef.current };
            const t0 = Date.now();
            const step = () => {
                let k = Math.min(1, (Date.now() - t0) / ms);
                k = 1 - Math.pow(1 - k, 3);
                setCam({
                    x: from.x + (target.x - from.x) * k,
                    y: from.y + (target.y - from.y) * k,
                    w: from.w + (target.w - from.w) * k,
                });
                if (k < 1) animRef.current = requestAnimationFrame(step);
                else animRef.current = null;
            };
            animRef.current = requestAnimationFrame(step);
        },
        [setCam, stopAnim]
    );

    // Harita alanının ekran boyutu belli olunca çağrılır
    const onLayout = useCallback(
        (e) => {
            const { width, height } = e.nativeEvent.layout;
            const s = { w: width, h: height };
            sizeRef.current = s;
            setSize(s);
            if (!initialized.current && width > 0 && height > 0) {
                initialized.current = true;
                setCam(fitCam(HOME, FIT_PAD, s)); // açılışta tüm katı sığdır
            }
        },
        [setCam]
    );

    const fitAll = useCallback(() => {
        if (sizeRef.current.w > 0) animateTo(fitCam(HOME, FIT_PAD, sizeRef.current));
    }, [animateTo]);

    // Verilen alanı (ör. rota) ekrana sığdır
    const fitBounds = useCallback(
        (b) => {
            if (sizeRef.current.w > 0) animateTo(fitCam(b, FIT_PAD + 20, sizeRef.current));
        },
        [animateTo]
    );

    // Ekranın ortasına doğru yakınlaştır/uzaklaştır (f < 1 yakınlaştırır)
    const zoomBy = useCallback(
        (f) => {
            const c = camRef.current;
            const s = sizeRef.current;
            if (!s.w) return;
            const nw = clamp(c.w * f, MIN_W, MAX_W);
            const px = c.x + c.w / 2;
            const py = c.y + (c.w * s.h) / s.w / 2;
            const k = nw / c.w;
            animateTo({ x: px - (px - c.x) * k, y: py - (py - c.y) * k, w: nw }, 200);
        },
        [animateTo]
    );

    const zoomIn = useCallback(() => zoomBy(1 / 1.3), [zoomBy]);
    const zoomOut = useCallback(() => zoomBy(1.3), [zoomBy]);

    // Ekrandaki bir vektörü harita açısının tersine çevirir
    const unrotate = (x, y) => {
        const a = (-rotRef.current * Math.PI) / 180;
        y /= TILT; // eğimi geri al
        return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
    };

    // Noktayı ortala ve haritayı verilen açıya yumuşakça döndür
    const focusOn = useCallback(
        (p, deg) => {
            const s = sizeRef.current;
            if (!s.w) return;
            const w = 320;
            animateTo({ x: p.x - w / 2, y: p.y - (w * s.h) / s.w / 2, w }, 350);
            setRot(rotRef.current + ((((deg - rotRef.current) % 360) + 540) % 360) - 180);
        },
        [animateTo, setRot]
    );

    // Tek parmak kaydırır, iki parmak yakınlaştırır ve döndürür, dokunma seçer
    const gesture = useMemo(() => {
        let panStart = null;
        const pan = Gesture.Pan()
            .runOnJS(true)
            .minPointers(1)
            .maxPointers(1)
            .onBegin(() => {
                stopAnim();
                panStart = { ...camRef.current };
            })
            .onUpdate((e) => {
                const s = sizeRef.current;
                if (!panStart || !s.w) return;
                const k = panStart.w / s.w;
                const [dx, dy] = unrotate(e.translationX * k, e.translationY * k);
                setCam({ x: panStart.x - dx, y: panStart.y - dy, w: panStart.w });
            });

        let rotStart = 0;
        const rotate = Gesture.Rotation()
            .runOnJS(true)
            .onStart(() => (rotStart = rotRef.current))
            .onUpdate((e) => setRot(rotStart + (e.rotation * 180) / Math.PI));

        let pinchStart = null;
        const pinch = Gesture.Pinch()
            .runOnJS(true)
            .onStart(() => {
                stopAnim();
                const c = camRef.current;
                const s = sizeRef.current;
                pinchStart = { w: c.w, mx: c.x + c.w / 2, my: c.y + (c.w * s.h) / s.w / 2 };
            })
            .onUpdate((e) => {
                const s = sizeRef.current;
                if (!pinchStart || !s.w) return;
                const nw = clamp(pinchStart.w / e.scale, MIN_W, MAX_W);
                setCam({ x: pinchStart.mx - nw / 2, y: pinchStart.my - (nw * s.h) / s.w / 2, w: nw });
            });

        // Parmak kaymadan kaldırılırsa "dokunma" sayılır
        const tap = Gesture.Tap()
            .runOnJS(true)
            .maxDistance(10)
            .onEnd((e, success) => {
                if (!success) return;
                const c = camRef.current;
                const s = sizeRef.current;
                if (!s.w) return;
                const k = c.w / s.w;
                const [dx, dy] = unrotate((e.x - s.w / 2) * k, (e.y - s.h / 2) * k);
                if (tapRef.current) tapRef.current(c.x + c.w / 2 + dx, c.y + (s.h / 2) * k + dy);
            });

        return Gesture.Simultaneous(pan, pinch, rotate, tap);
    }, [setCam, stopAnim, setRot]);

    return { cam, rot, setRot, focusOn, size, onLayout, gesture, zoomIn, zoomOut, fitAll, fitBounds };
}