// src/api/api.ts
import axios from 'axios';
import { Platform } from 'react-native';

const isAndroid = Platform.OS === 'android';

// Si vous testez sur un véritable appareil iOS/Android, remplacez
// '127.0.0.1' par l’adresse IP locale de votre Mac (du type 192.168.x.x).
const LOCAL_HOST = 'mel.maximuss-dev.com';

export const api = axios.create({
  baseURL: isAndroid
    ? 'https://mel.maximuss-dev.com' // Android Device :
    : `https://${LOCAL_HOST}`,       // iOS Simulator : 127.0.0.1 → localhost Mac
  headers: {
    'Content-Type': 'application/json',
  },
});
