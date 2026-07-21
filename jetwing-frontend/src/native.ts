/**
 * Capacitor native bootstrap (safe no-op on web)
 */
export async function initNativeApp() {
  try {
    const Cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } })
      .Capacitor
    if (!Cap?.isNativePlatform?.()) return

    const { StatusBar, Style } = await import('@capacitor/status-bar')
    const { SplashScreen } = await import('@capacitor/splash-screen')
    const { App } = await import('@capacitor/app')

    await StatusBar.setBackgroundColor({ color: '#0b3d2e' }).catch(() => undefined)
    await StatusBar.setStyle({ style: Style.Dark }).catch(() => undefined)
    await SplashScreen.hide().catch(() => undefined)

    // Android back button → history back, else minimize-friendly exit on root
    App.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack) {
        window.history.back()
      } else {
        App.exitApp()
      }
    })
  } catch (e) {
    console.warn('Native init skipped', e)
  }
}
