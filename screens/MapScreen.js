import React, { useState, useRef, useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import * as Speech from 'expo-speech';
import MapView from '../components/MapView';
import ZoomControls from '../components/ZoomControls';
import LocationSelector from '../components/LocationSelector';
import MockLocationBar from '../components/MockLocationBar';
import useMapCamera from '../hooks/useMapCamera';
import useRoute from '../hooks/useRoute';
import usePreview from '../hooks/usePreview';
import useLocation from '../hooks/useLocation';
import useWalker from '../hooks/useWalker';
import { guide, dist } from '../services/guidance';
import { door } from '../services/doors';
import { findPlaceAt } from '../services/hitTest';
import { N, SELECTABLE_IDS } from '../data/mapData';

export default function MapScreen({ theme, settings, update, target }) {
  const location = useLocation();
  const [startId, setStartId] = useState(null);
  const [endId, setEndId] = useState(target || null);
  const [follow, setFollow] = useState(true);
  const taps = useRef(0);
  const [started, setStarted] = useState(false);
  const [walker, info] = useWalker(location, endId, settings.offset, settings.stepM);
  const live = follow && !!walker;
  const nearest = live
    ? SELECTABLE_IDS.reduce((a, b) => (dist(walker, N[b]) < dist(walker, N[a]) ? b : a))
    : startId;

  const chooseStart = (id) => {
    setStarted(false);
    setFollow(false);
    setStartId(id);
  };
  const camera = useMapCamera((x, y) => {
    const id = findPlaceAt(x, y);
    if (!id) return;
    if (live) return setEndId(id);
    if (taps.current++ % 2 === 0) chooseStart(id);
    else setEndId(id);
  });

  const fixed = useRoute(live ? null : startId, endId);
  useEffect(() => setStarted(false), [endId]);
  const g = live && endId ? guide(walker, door(endId)) : null;
  const arrived = !!g && g.total < 25;
  let route = fixed;
  if (g && !arrived) {
    const text = !g.turn ? 'Düz ilerleyin' : g.turn.m <= 3 ? `${g.turn.dir} dönün` : `Düz ilerleyin, sonra ${g.turn.dir.toLowerCase()} dönün`;
    route = {
      points: g.pts.map((p) => `${p.x},${p.y}`).join(' '),
      pts: g.pts,
      cum: g.pts.reduce((c, p, i) => (i ? [...c, c[i - 1] + dist(p, g.pts[i - 1])] : [0]), []),
      meters: g.m,
      seconds: g.m / 1.3,
      steps: [
        { icon: g.turn ? (g.turn.dir === 'Sağa' ? '↱' : '↰') : '↑', text },
        { icon: '⚑', text: `Hedef: ${N[endId].l}` },
      ],
    };
  }
  const preview = usePreview(live ? null : fixed);

  // Sesli yönlendirme: her cümle bir kez söylenir
  const said = useRef(new Set());
  useEffect(() => {
    said.current.clear();
    Speech.stop();
  }, [endId]);
  const say = (key, text) => {
    if (!settings.voice || said.current.has(key)) return;
    said.current.add(key);
    Speech.speak(text, { language: 'tr-TR', volume: settings.volume });
  };
  useEffect(() => {
    if (!started) {
      said.current.clear();
      return;
    }
    if (!g) {
      if (route) say('go', route.steps[0].text);
      return;
    }
    if (arrived) return say('end', 'Hedefe vardınız');
    const t = g.turn;
    if (!t) say('straight', 'Düz ilerleyin');
    else if (t.m <= 3) say(t.id + 'now', `${t.dir} dönün`);
    else if (t.m <= 10) say(t.id + 'far', `İleride ${t.dir.toLowerCase()} dönün`);
    else say('straight', 'Düz ilerleyin');
  }, [started, g?.turn?.id, g?.turn?.m, !!g, arrived]);
  useEffect(() => () => Speech.stop(), []);

  // Rota başlayınca gidilecek yön ekranda yukarı baksın
  const pts = started ? route?.pts : null;
  const from = pts?.[0];
  const next = pts?.find((p) => dist(p, from) > 8);
  const heading = next ? Math.round((Math.atan2(next.y - from.y, next.x - from.x) * 180) / Math.PI) : null;
  useEffect(() => {
    if (heading !== null) camera.focusOn(from, -90 - heading);
  }, [started, heading, live ? walker.x : 0, live ? walker.y : 0]);

  useEffect(() => {
    if (route) camera.fitAll();
  }, [endId, camera.size.w, camera.size.h]);

  return (
    <View style={{ flex: 1 }}>
      {started && !!route && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, padding: 18, backgroundColor: theme.blue }}>
          <Text style={{ color: theme.card, fontSize: 52, fontWeight: '800' }}>{arrived ? '⚑' : route.steps[0].icon}</Text>
          <Text style={{ flex: 1, color: theme.card, fontSize: 22, fontWeight: '700' }}>{arrived ? 'Hedefe vardınız' : route.steps[0].text}</Text>
          <Pressable onPress={() => { setStarted(false); Speech.stop(); }} style={{ backgroundColor: theme.pinkSoft, borderRadius: 20, padding: 12 }}>
            <Text style={{ color: theme.tx, fontWeight: '700' }}>Bitir</Text>
          </Pressable>
        </View>
      )}
      <View style={{ display: started ? 'none' : 'flex' }}>
      <LocationSelector
        theme={theme}
        startId={nearest}
        endId={endId}
        onChangeStart={chooseStart}
        onChangeEnd={setEndId}
        onSwap={() => {
          chooseStart(endId);
          setEndId(nearest);
        }}
      />
      <MockLocationBar theme={theme} location={location} onFollow={() => setFollow(true)} />
      </View>
      {!!endId && !started && (
        <Pressable
          onPress={() => update({ favorites: settings.favorites.includes(endId) ? settings.favorites.filter((f) => f !== endId) : [...settings.favorites, endId] })}
          style={{ paddingHorizontal: 16, paddingVertical: 6 }}
        >
          <Text style={{ color: theme.pink, fontWeight: '700' }}>{settings.favorites.includes(endId) ? '★ Favorilerde' : '☆ Favorilere ekle'}</Text>
        </Pressable>
      )}
      {!!walker && (
        <Text style={{ paddingHorizontal: 16, color: theme.mu, fontSize: 11 }}>
          Adım: {info.steps} · Pusula: {info.heading ?? '-'}°
        </Text>
      )}
      {arrived && <Text style={{ padding: 8, color: theme.pink, fontWeight: '700' }}>Hedefe vardınız</Text>}
      <View style={{ flex: 1, backgroundColor: theme.land }}>
        <GestureDetector gesture={camera.gesture}>
          <View style={{ flex: 1 }} onLayout={camera.onLayout}>
            <MapView
              theme={theme}
              cam={camera.cam}
              rot={camera.rot}
              size={camera.size}
              startId={live ? null : startId}
              endId={endId}
              route={started ? route : null}
              previewPos={preview.pos}
              myPos={walker}
            />
          </View>
        </GestureDetector>
        <ZoomControls theme={theme} onZoomIn={camera.zoomIn} onZoomOut={camera.zoomOut} onFit={() => {
          camera.setRot(0);
          camera.fitAll();
        }} />
      </View>
      {!started && !!route && (
        <Pressable onPress={() => setStarted(true)} style={{ margin: 12, padding: 15, borderRadius: 26, alignItems: 'center', backgroundColor: theme.blue }}>
          <Text style={{ color: theme.card, fontWeight: '700', fontSize: 16 }}>Rotayı başlat</Text>
        </Pressable>
      )}
    </View>
  );
}
