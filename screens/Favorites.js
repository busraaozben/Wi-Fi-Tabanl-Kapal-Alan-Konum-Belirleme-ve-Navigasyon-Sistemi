import React from 'react';
import { ScrollView, View, Text, Pressable } from 'react-native';
import { N } from '../data/mapData';

export default function Favorites({ theme, settings, update, openPlace }) {
  return (
    <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
      {!settings.favorites.length && (
        <Text style={{ color: theme.mu, textAlign: 'center' }}>Haritada hedef seçip “☆ Favorilere ekle”ye dokunun.</Text>
      )}
      {settings.favorites.map((id) => (
        <View key={id} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: theme.card, borderRadius: 18, padding: 16 }}>
          <Pressable style={{ flex: 1 }} onPress={() => openPlace(id)}>
            <Text style={{ color: theme.tx, fontSize: 17, fontWeight: '700' }}>{N[id].l}</Text>
            <Text style={{ color: theme.blue }}>Yol tarifi için dokun</Text>
          </Pressable>
          <Pressable onPress={() => update({ favorites: settings.favorites.filter((f) => f !== id) })}>
            <Text style={{ color: theme.pink, fontSize: 24 }}>★</Text>
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}
