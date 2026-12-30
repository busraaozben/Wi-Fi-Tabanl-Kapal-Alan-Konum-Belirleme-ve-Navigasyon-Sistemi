import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, BackHandler, useColorScheme, Animated } from 'react-native';
import Favorites from './screens/Favorites';
import Intro from './components/Intro';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MapScreen from './screens/MapScreen';
import { Home, Floors, Empty, Settings } from './screens/Screens';
import { lightTheme, darkTheme } from './theme';

const TITLES = { home: 'Ana Sayfa', floors: 'Katlar', map: 'Zemin Kat', empty: 'Kat Planı', settings: 'Ayarlar', fav: 'Favoriler' };
const TABS = [['home', '🏠', 'Ana Sayfa'], ['map', '🗺️', 'Harita'], ['fav', '⭐', 'Favoriler'], ['settings', '⚙️', 'Ayarlar']];
const DEFAULTS = { voice: true, volume: 1, mode: 'light', stepM: 0.7, offset: null, favorites: [], seenIntro: false };

export default function App() {
  const system = useColorScheme();
  const [settings, setSettings] = useState(DEFAULTS);
  const [loaded, setLoaded] = useState(false);
  const [target, setTarget] = useState(null);
  const fade = React.useRef(new Animated.Value(1)).current;
  const [nav, setNav] = useState({ list: ['home'], i: 0 });
  const screen = nav.list[nav.i];
  const dark = (settings.mode === 'system' ? system : settings.mode) === 'dark';
  const theme = dark ? darkTheme : lightTheme;

  useEffect(() => {
    AsyncStorage.getItem('settings')
      .then((s) => s && setSettings({ ...DEFAULTS, ...JSON.parse(s) }))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);
  useEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 320, useNativeDriver: true }).start();
  }, [screen]);
  const update = (change) =>
    setSettings((old) => {
      const next = { ...old, ...change };
      AsyncStorage.setItem('settings', JSON.stringify(next)).catch(() => {});
      return next;
    });

  const go = (to) => setNav(({ list, i }) => ({ list: [...list.slice(0, i + 1), to], i: i + 1 }));
  const step = (d) => setNav(({ list, i }) => ({ list, i: Math.max(0, Math.min(list.length - 1, i + d)) }));
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (nav.i === 0) return false;
      step(-1);
      return true;
    });
    return () => sub.remove();
  }, [nav.i]);

  const arrow = (text, d, enabled) => (
    <Pressable onPress={() => step(d)} disabled={!enabled} style={{ padding: 10, opacity: enabled ? 1 : 0.3 }}>
      <Text style={{ color: theme.blue, fontSize: 24 }}>{text}</Text>
    </Pressable>
  );
  const Page = { home: Home, floors: Floors, map: MapScreen, empty: Empty, settings: Settings, fav: Favorites }[screen];

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.land }}>
          <StatusBar style={dark ? 'light' : 'dark'} />
          <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: theme.pinkSoft, paddingHorizontal: 6 }}>
            {arrow('‹', -1, nav.i > 0)}
            {arrow('›', 1, nav.i < nav.list.length - 1)}
            <Text style={{ flex: 1, textAlign: 'center', color: theme.tx, fontWeight: '700', fontSize: 16 }}>{TITLES[screen]}</Text>
            <Pressable onPress={() => screen !== 'settings' && go('settings')} style={{ padding: 10, width: 88, alignItems: 'flex-end' }}>
              <Text style={{ fontSize: 20 }}>⚙️</Text>
            </Pressable>
          </View>
          <Animated.View style={{ flex: 1, opacity: fade, transform: [{ translateY: fade.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }] }}>
            <Page theme={theme} go={go} settings={settings} update={update} target={target}
              openPlace={(id) => { setTarget(id); go('map'); }} />
          </Animated.View>
          <View style={{ flexDirection: 'row', backgroundColor: theme.card, borderTopWidth: 1, borderTopColor: theme.bd }}>
            {TABS.map(([to, icon, name]) => (
              <Pressable key={to} onPress={() => { if (to !== screen) { setTarget(null); go(to); } }} style={{ flex: 1, alignItems: 'center', paddingVertical: 7 }}>
                <Text style={{ fontSize: 20, opacity: screen === to ? 1 : 0.5 }}>{icon}</Text>
                <Text style={{ fontSize: 11, color: screen === to ? theme.blue : theme.mu, fontWeight: '700' }}>{name}</Text>
              </Pressable>
            ))}
          </View>
          {loaded && !settings.seenIntro && <Intro theme={theme} onDone={() => update({ seenIntro: true })} />}
        </SafeAreaView>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
