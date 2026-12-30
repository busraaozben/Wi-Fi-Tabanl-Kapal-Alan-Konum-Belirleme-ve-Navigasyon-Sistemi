// services/wifiScan.js — yalnızca Android development build'de çalışır (Expo Go'da değil)
import { PermissionsAndroid, Platform } from 'react-native';

// Çevredeki Wi-Fi ağlarını tarar: { bssid: rssi }
export async function scanWifi() {
  if (Platform.OS !== 'android') throw new Error('Yalnızca Android');

  const izin = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
  );
  if (izin !== PermissionsAndroid.RESULTS.GRANTED) throw new Error('Konum izni yok');

  const WifiManager = require('react-native-wifi-reborn').default;
  let list;
  try {
    list = await WifiManager.reScanAndLoadWifiList();
  } catch (e) {
    console.warn('Yeni tarama yapılamadı:', e.message);
  }
  // Android yeni taramayı sınırlarsa son sonuçlar kullanılır
  if (!Array.isArray(list) || !list.length) list = await WifiManager.loadWifiList();

  const readings = {};
  list.forEach((w) => (readings[w.BSSID.toUpperCase()] = w.level));
  return readings;
}
