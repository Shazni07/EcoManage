import { Platform } from 'react-native';
const DEFAULT_HOST = '10.190.144.163';
// IMPORTANT (mobile devices):
//   `localhost` resolves to the phone, not your dev machine. When running on a
//   real device or a real Android device, replace this with your computer's
//   LAN IP, e.g. http://192.168.1.42:5000/api .
//   - Android emulator (AVD):       http://10.0.2.2:5000/api
//   - iOS simulator:                http://localhost:5000/api
//   - Real device on the same Wi-Fi: http://<your-LAN-IP>:5000/api
//   - Web (`expo start --web`):     http://localhost:5000/api
// const DEFAULT_HOST = Platform.select({
//   android: '10.0.2.2',
//   ios: 'localhost',
//   default: 'localhost',
// });

export const API_BASE_URL = `http://${DEFAULT_HOST}:5000/api`;
