import React, { useState } from 'react';
import { View, Text, Pressable, Modal } from 'react-native';

const PAGES = [
  ['📍', 'Konumunu bul', 'Haritada “Mevcut konumu kullan” düğmesine bas.'],
  ['🎯', 'Hedef seç', 'Listeden ya da haritadan bir yer seç, sonra “Rotayı başlat”.'],
  ['⭐', 'Favorile', 'Sık gittiğin yerleri favorilere ekle.'],
];

export default function Intro({ theme, onDone }) {
  const [i, setI] = useState(0);
  const [icon, title, text] = PAGES[i];
  return (
    <Modal transparent animationType="fade">
      <View style={{ flex: 1, backgroundColor: '#0007', justifyContent: 'center', padding: 28 }}>
        <View style={{ backgroundColor: theme.card, borderRadius: 24, padding: 26, alignItems: 'center', gap: 12 }}>
          <Text style={{ fontSize: 52 }}>{icon}</Text>
          <Text style={{ color: theme.tx, fontSize: 20, fontWeight: '700' }}>{title}</Text>
          <Text style={{ color: theme.mu, textAlign: 'center' }}>{text}</Text>
          <Pressable onPress={() => (i < PAGES.length - 1 ? setI(i + 1) : onDone())}
            style={{ backgroundColor: theme.blue, borderRadius: 22, paddingHorizontal: 34, paddingVertical: 12 }}>
            <Text style={{ color: theme.card, fontWeight: '700' }}>{i < PAGES.length - 1 ? 'İleri' : 'Başla'}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
