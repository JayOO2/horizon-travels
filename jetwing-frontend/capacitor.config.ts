import type { CapacitorConfig } from '@capacitor/cli'

/**
 * Horizon Travels LK — native shell for Play Store / App Store
 * Web assets are built into dist/ then synced with `npx cap sync`
 */
const config: CapacitorConfig = {
  appId: 'lk.horizontravels.app',
  appName: 'Horizon Travels',
  webDir: 'dist',
  server: {
    // For live reload against PC (optional, dev only):
    // url: 'http://192.168.1.68:5173',
    // cleartext: true,
    androidScheme: 'https',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      backgroundColor: '#0b3d2e',
      showSpinner: false,
    },
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#0b3d2e',
    },
    Geolocation: {
      // permissions declared in AndroidManifest via Capacitor
    },
  },
  android: {
    allowMixedContent: true,
  },
}

export default config
