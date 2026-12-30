// components/LocationSelector.js
import React, { useState } from 'react';
import { View, Text, Pressable, Modal, FlatList, StyleSheet } from 'react-native';
import { N, SELECTABLE_IDS } from '../data/mapData';

const END_RED = '#d5788f';

function Field({ title, valueId, color, theme, onPress }) {
  const text = valueId ? (N[valueId].l || 'Mevcut konum') : title;
  return (
    <Pressable
      onPress={onPress}
      style={[styles.field, { borderColor: theme.bd, backgroundColor: theme.card }]}
    >
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text
        numberOfLines={1}
        style={[styles.fieldTxt, { color: valueId ? theme.tx : theme.mu }]}
      >
        {text}
      </Text>
    </Pressable>
  );
}

export default function LocationSelector({
  theme, startId, endId, onChangeStart, onChangeEnd, onSwap,
}) {
  const [picking, setPicking] = useState(null); // 'start' | 'end' | null

  const choose = (id) => {
    if (picking === 'start') onChangeStart(id);
    else onChangeEnd(id);
    setPicking(null);
  };

  return (
    <View style={[styles.wrap, { backgroundColor: theme.card, borderBottomColor: theme.bd }]}>
      <View style={styles.fields}>
        <Field
          title="Başlangıç seçin" valueId={startId} color={theme.blue}
          theme={theme} onPress={() => setPicking('start')}
        />
        <Field
          title="Hedef seçin" valueId={endId} color={END_RED}
          theme={theme} onPress={() => setPicking('end')}
        />
      </View>
      <Pressable
        onPress={onSwap}
        accessibilityLabel="Ters çevir"
        style={[styles.swap, { borderColor: theme.bd, backgroundColor: theme.card }]}
      >
        <Text style={{ color: theme.tx, fontSize: 16 }}>⇅</Text>
      </Pressable>

      <Modal
        visible={picking !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setPicking(null)}
      >
        <Pressable style={styles.backdrop} onPress={() => setPicking(null)} />
        <View style={[styles.sheet, { backgroundColor: theme.card }]}>
          <Text style={[styles.sheetTitle, { color: theme.tx }]}>
            {picking === 'start' ? 'Başlangıç noktası' : 'Hedef noktası'}
          </Text>
          <FlatList
            data={SELECTABLE_IDS}
            keyExtractor={(k) => k}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => choose(item)}
                style={[styles.row, { borderBottomColor: theme.bd }]}
              >
                <Text style={{ color: theme.tx, fontSize: 15 }}>{N[item].l}</Text>
              </Pressable>
            )}
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 12, paddingVertical: 8, borderBottomWidth: 1,
  },
  fields: { flex: 1, gap: 6 },
  field: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 9,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  fieldTxt: { flex: 1, fontSize: 14 },
  swap: {
    width: 36, height: 36, borderRadius: 18, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' },
  sheet: {
    maxHeight: '60%', borderTopLeftRadius: 16, borderTopRightRadius: 16,
    paddingTop: 14, paddingBottom: 24,
  },
  sheetTitle: { fontSize: 16, fontWeight: '600', paddingHorizontal: 16, paddingBottom: 8 },
  row: { paddingHorizontal: 16, paddingVertical: 13, borderBottomWidth: 1 },
});