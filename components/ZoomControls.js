// components/ZoomControls.js
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

function ZoomButton({ label, onPress, theme, a11y }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={a11y}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: pressed ? theme.land : theme.card },
      ]}
    >
      <Text style={[styles.txt, { color: theme.tx }]}>{label}</Text>
    </Pressable>
  );
}

export default function ZoomControls({ theme, onZoomIn, onZoomOut, onFit }) {
  return (
    <View style={[styles.box, { borderColor: theme.bd }]}>
      <ZoomButton label="+" a11y="Yakınlaştır" onPress={onZoomIn} theme={theme} />
      <ZoomButton label="−" a11y="Uzaklaştır" onPress={onZoomOut} theme={theme} />
      <ZoomButton label="⌂" a11y="Tüm kat" onPress={onFit} theme={theme} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    position: 'absolute',
    right: 12,
    bottom: 16,
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 4,
  },
  btn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  txt: { fontSize: 20 },
});