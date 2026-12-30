import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, Switch } from 'react-native';
import * as Speech from 'expo-speech';
import * as Location from 'expo-location';

const card = (t, bg) => ({ backgroundColor: bg || t.card, borderColor: t.bd, borderWidth: 1, borderRadius: 18, padding: 18, gap: 10 });

function Button({ theme, title, onPress, color }) {
  return (
    <Pressable onPress={onPress} style={{ backgroundColor: color || theme.blue, borderRadius: 24, padding: 14, alignItems: 'center' }}>
      <Text style={{ color: theme.card, fontWeight: '700', fontSize: 15 }}>{title}</Text>
    </Pressable>
  );
}

const Page = ({ children }) => (
  <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 20, gap: 14, justifyContent: 'center' }}>{children}</ScrollView>
);

export function Home({ theme, go }) {
  return (
    <Page>
      <View style={[card(theme, theme.pinkSoft), { alignItems: 'center', paddingVertical: 36 }]}>
        <Text style={{ fontSize: 48 }}>🏛️</Text>
        <Text style={{ color: theme.tx, fontSize: 24, fontWeight: '700', textAlign: 'center' }}>
          Necmettin Erbakan Üniversitesi Mühendislik Fakültesine Hoş Geldiniz
        </Text>
        <Text style={{ color: theme.mu, textAlign: 'center' }}>Bina içinde yolunuzu kolayca bulun</Text>
      </View>
      <Button theme={theme} title="Başla" onPress={() => go('floors')} />
      <Button theme={theme} color={theme.pink} title="Ayarlar" onPress={() => go('settings')} />
    </Page>
  );
}

export function Floors({ theme, go }) {
  return (
    <Page>
      {[['-1. Kat'], ['Zemin Kat', 'map'], ['1. Kat'], ['2. Kat']].map(([name, to]) => (
        <Pressable key={name} onPress={() => go(to || 'empty')} style={card(theme, to ? theme.sf : theme.card)}>
          <Text style={{ color: theme.tx, fontSize: 18, fontWeight: '700' }}>{name}</Text>
          <Text style={{ color: to ? theme.rc : theme.pink }}>{to ? 'Haritayı aç' : 'Yakında'}</Text>
        </Pressable>
      ))}
    </Page>
  );
}

export const Empty = ({ theme }) => (
  <Page>
    <Text style={{ color: theme.mu, textAlign: 'center' }}>Bu katın haritası henüz eklenmedi.</Text>
  </Page>
);

export function Settings({ theme, settings, update }) {
  const [note, setNote] = useState('');
  const [sound, setSound] = useState('');
  const testSound = async () => {
    try {
      const all = await Speech.getAvailableVoicesAsync();
      const tr = all.filter((v) => v.language?.toLowerCase().startsWith('tr')).length;
      const info = `${all.length} ses, ${tr} Türkçe`;
      setSound(info);
      Speech.speak('Sağa dönün', {
        language: 'tr-TR',
        volume: settings.volume,
        onStart: () => setSound(`${info} · okunuyor`),
        onError: (e) => setSound(`Ses hatası: ${e.message}`),
      });
    } catch (e) {
      setSound(e.message);
    }
  };
  const label = { color: theme.tx, fontSize: 15, fontWeight: '600' };
  const choices = (key, list) => (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {list.map(([name, v]) => (
        <Pressable key={name} onPress={() => update({ [key]: v })}
          style={{ flex: 1, padding: 10, borderRadius: 20, alignItems: 'center', backgroundColor: settings[key] === v ? theme.pinkSoft : theme.land }}>
          <Text style={{ color: theme.tx }}>{name}</Text>
        </Pressable>
      ))}
    </View>
  );
  const calibrate = async () => {
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) return setNote('Konum izni gerekli');
      const h = await Location.getHeadingAsync();
      update({ offset: Math.round(h.magHeading) });
      setNote(`Kaydedildi (${Math.round(h.magHeading)}°)`);
    } catch (e) {
      setNote(e.message);
    }
  };
  return (
    <Page>
      <View style={card(theme)}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={label}>Sesli yönlendirme</Text>
          <Switch value={settings.voice} onValueChange={(voice) => update({ voice })} trackColor={{ true: theme.blue }} />
        </View>
        <Text style={label}>Ses seviyesi</Text>
        {choices('volume', [['Kısık', 0.3], ['Orta', 0.6], ['Yüksek', 1]])}
        <Button theme={theme} title="Sesi dene" onPress={testSound} />
        <Text style={{ color: theme.mu }}>{sound}</Text>
      </View>
      <View style={card(theme)}>
        <Text style={label}>Tema</Text>
        {choices('mode', [['Açık', 'light'], ['Koyu', 'dark'], ['Sistem', 'system']])}
        <Text style={label}>Adım uzunluğu</Text>
        {choices('stepM', [['Kısa', 0.55], ['Orta', 0.7], ['Uzun', 0.85]])}
      </View>
      <View style={card(theme)}>
        <Text style={label}>Harita yönünü ayarla</Text>
        <Text style={{ color: theme.mu }}>Üst koridorda CZ10 yönüne (haritada sağa) dönün, telefonu düz tutup basın.</Text>
        <Button theme={theme} color={theme.pink} title="Yönü kaydet" onPress={calibrate} />
        <Text style={{ color: theme.mu }}>{note || (settings.offset === null ? 'Ayarlanmadı' : `Ayarlı: ${settings.offset}°`)}</Text>
      </View>
    </Page>
  );
}
