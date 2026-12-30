// components/MockLocationBar.js — mevcut konumu kullan / takibi durdur
import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { N } from '../data/mapData';
import { clearLocation } from '../services/locationService';
import { testPrediction } from '../services/predictionClient';
import useTracking from '../hooks/useTracking';

export default function MockLocationBar({ theme, location, onFollow }) {
  const [active, setActive] = useState(false);
  const status = useTracking(active);
  const place = location?.nodeId ? N[location.nodeId].l : 'henüz yok';

  const use = () => {
    onFollow();
    setActive(true);
    // Konum zaten biliniyorsa hemen başlangıç yap
    if (location) onFollow(location.nodeId);
  };

  return (
    <View style={[styles.bar, { backgroundColor: theme.card, borderBottomColor: theme.bd }]}>
      {/* Basılı tutmak: fakülte dışında kayıtlı örnekle deneme */}
      <Pressable
        style={styles.main}
        onLongPress={() => {
          onFollow();
          testPrediction().catch((e) => console.warn(e.message));
        }}
      >
        <Text style={{ color: theme.tx, fontSize: 13, fontWeight: '600' }}>📍 {place}</Text>
        {!!status && <Text style={{ color: theme.mu, fontSize: 12 }}>{status}</Text>}
      </Pressable>
      <Pressable onPress={use} style={[styles.btn, { backgroundColor: theme.blue }]}>
        <Text style={{ color: theme.card, fontSize: 12, fontWeight: '600' }}>Mevcut konumu kullan</Text>
      </Pressable>
      {active && (
        <Pressable
          onPress={() => {
            setActive(false);
            clearLocation();
          }}
        >
          <Text style={{ color: theme.blue, fontSize: 12 }}>Durdur</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 7, borderBottomWidth: 1 },
  main: { flex: 1 },
  btn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 18 },
});
