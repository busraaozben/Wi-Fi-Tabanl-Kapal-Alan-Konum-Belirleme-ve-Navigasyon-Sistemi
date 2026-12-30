// components/RouteInfo.js
import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { formatDuration } from '../services/directions';

export default function RouteInfo({ theme, route, previewing, onPreview, onStop }) {
  const [open, setOpen] = useState(false);
  const { height } = useWindowDimensions();

  useEffect(() => setOpen(false), [route]); // yeni rotada panel kapalı başlar

  if (!route) return null;

  const row = (s, i) => (
    <View key={i} style={[styles.row, { borderTopColor: theme.bd }]}>
      <Text style={[styles.icon, { color: theme.blue }]}>{s.icon}</Text>
      <Text style={{ color: theme.tx, fontSize: 14, flex: 1 }}>{s.text}</Text>
    </View>
  );

  return (
    <View style={[styles.box, { backgroundColor: theme.card, borderTopColor: theme.bd }]}>
      <View style={styles.top}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.time, { color: theme.blue }]}>{formatDuration(route.seconds)}</Text>
        </View>
        <Pressable
          onPress={previewing ? onStop : onPreview}
          style={[styles.btn, { backgroundColor: theme.blue }]}
        >
          <Text style={[styles.btnTxt, { color: theme.card }]}>
            {previewing ? 'Durdur' : 'Önizleme'}
          </Text>
        </Pressable>
      </View>

      {open ? (
        <ScrollView style={{ maxHeight: height * 0.28 }}>{route.steps.map(row)}</ScrollView>
      ) : (
        row(route.steps[0], 0)
      )}

      <Pressable onPress={() => setOpen(!open)} style={styles.toggle}>
        <Text style={{ color: theme.blue, fontSize: 13, fontWeight: '600' }}>
          {open ? 'Adımları gizle ▼' : `Tüm adımlar (${route.steps.length}) ▲`}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderTopWidth: 1, paddingHorizontal: 16, paddingTop: 10 },
  top: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  time: { fontSize: 22, fontWeight: '700' },
  btn: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 22 },
  btnTxt: { fontWeight: '600', fontSize: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9, borderTopWidth: 1 },
  icon: { fontSize: 20, width: 24, textAlign: 'center' },
  toggle: { alignItems: 'center', paddingVertical: 10 },
});