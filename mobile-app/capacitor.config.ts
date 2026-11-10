import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.voltgrid.ev.mobile',
  appName: 'E-way',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: false,
  },
  plugins: {
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#030B17',
    },
    Keyboard: {
      resize: 'body',
    },
  },
};

export default config;
