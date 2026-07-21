# Horizon Travels — App Store & Play Store guide

This project uses **Capacitor**: the Vue web app is packaged as a real native app for **Google Play** and **Apple App Store**.

| Platform | App ID | Name | Version |
|----------|--------|------|---------|
| Android / iOS | `lk.horizontravels.app` | Horizon Travels | 1.0 |

---

## Status on this PC

| Step | Status |
|------|--------|
| Capacitor installed | Done |
| `android/` project | Done |
| Location + Internet permissions | Done |
| Cleartext LAN API (dev) | Done |
| App Store (iOS) project | Needs a **Mac** + Xcode |
| Public HTTPS API | **Required before store upload** |
| Android Studio | Install if missing: https://developer.android.com/studio |

---

## Quick start — test app on your Android phone

### 1) Install Android Studio (one time)
https://developer.android.com/studio  
Open it once so SDK + platform tools install.

### 2) Start backend (PC)
```bat
cd C:\Users\nimes\israel-portal-clone\jetwing-backend
npm run dev
```
API must listen on `0.0.0.0:5000` (already configured).

### 3) Phone + PC same Wi‑Fi
LAN IP in `.env.native` is currently `http://192.168.1.68:5000/api`  
If your PC IP changed, edit:
- `jetwing-frontend\.env.native`
- `jetwing-frontend\.env`

### 4) Build + open Android Studio
Double‑click:
```
jetwing-frontend\build-android.bat
```
Choose **1** (local test).

Or:
```bat
cd C:\Users\nimes\israel-portal-clone\jetwing-frontend
npm run app:android:local
```

### 5) Run on phone
- USB cable + **USB debugging** on phone
- Android Studio → green **Run**
- Allow location when taxi/maps ask

---

## Play Store release (Android)

### Accounts & tools
1. [Google Play Console](https://play.google.com/console) (~USD 25 one-time)
2. Android Studio + JDK 17+
3. **Public HTTPS API** (Railway / Render / VPS / Cloudflare tunnel permanent domain)

### 1) Point app to production API
Edit `jetwing-frontend\.env.production`:
```env
VITE_API_URL=https://api.YOURDOMAIN.com/api
VITE_NATIVE_API_URL=https://api.YOURDOMAIN.com/api
```

### 2) Build production bundle
```bat
cd C:\Users\nimes\israel-portal-clone\jetwing-frontend
npm run app:android
```
Or `build-android.bat` → choose **2**.

### 3) Signed AAB in Android Studio
1. **Build → Generate Signed Bundle / APK**
2. Choose **Android App Bundle (.aab)**
3. Create a **keystore** (password + file — keep forever; losing it = cannot update app)
4. Upload AAB in Play Console

### 4) Play Console checklist
- [ ] App icon 512×512
- [ ] Feature graphic 1024×500
- [ ] Phone screenshots
- [ ] Privacy policy **public URL** (required)
- [ ] Content rating
- [ ] Data safety form (login, location, bank details)
- [ ] Store listing (EN + optional SI)

Bump version before each store upload in:
`android/app/build.gradle` → `versionCode` / `versionName`

---

## App Store release (iOS) — Mac required

Windows cannot build iOS apps.

On a Mac:
```bash
cd jetwing-frontend
npm install
npx cap add ios
npm run app:ios
```
Then Xcode → Signing (Apple Developer team) → **Archive** → App Store Connect.

Apple Developer: ~USD 99/year.

---

## Commands

| Command | Use |
|---------|-----|
| `npm run app:android:local` | Phone test via LAN API |
| `npm run app:android` | Production build + open Android Studio |
| `npm run app:build` | Web build + cap sync (prod env) |
| `npm run app:build:local` | Web build + cap sync (LAN env) |
| `npm run app:ios` | iOS (Mac only) |
| `npx cap sync` | Copy `dist` into native projects |
| `build-android.bat` | Menu: local vs store |

---

## Architecture

```
Vue app (dist/)
    ↓ Capacitor shell
Android (Play Store)  +  iOS (App Store)
    ↓ HTTPS API
Node (Express) + MongoDB
```

Same UI as the website — change once, rebuild app.

---

## Privacy (store requirement)

App collects: account data, location (taxi/maps), bank details for withdraw.

You **must** host a Privacy Policy URL before store approval.
Suggested later route: `/privacy` on your public site.

---

## After API is public

1. Set HTTPS URLs in `.env.production`
2. Host backend + MongoDB online
3. Rebuild with `npm run app:android`
4. Sign AAB → upload Play Console
5. (Mac) Archive iOS → App Store Connect
