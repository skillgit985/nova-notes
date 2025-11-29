import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.novanotes.app',
  appName: 'Nova Notes',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
