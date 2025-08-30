import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'chat.tnsaai.com',
  appName: 'GensChat',
  webDir: '.next',
  server: {
    url: 'http://chat.tnsaai.com',
    cleartext: true,
    androidScheme: 'https',
    hostname: 'chat.tnsaai.com',
    allowNavigation: ['*']
  },
  plugins: {
    GoogleAuth: {
      scopes: ['profile', 'email'],
      serverClientId: '354168800277-1838s51ga78u85bvni6aruhjjm9gm6oc.apps.googleusercontent.com',
      forceCodeForRefreshToken: true,
    },
  }
};

export default config;
