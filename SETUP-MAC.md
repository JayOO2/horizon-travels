# Mac එකේ setup (iOS / App Store)

මම Windows එකෙන් ඔබේ **Mac control කරන්න බෑ** — නමුත් clone කරාම **එක script එකකින්** හැමදේම setup වෙන විදිහට හදලා තියෙනවා.

---

## Mac එකේ ඔබ install කරන්න ඕන (එක පාරක්)

1. **Xcode** — Mac App Store (free) → open කරලා license accept  
2. **Xcode CLT** (Terminal):
   ```bash
   xcode-select --install
   ```
3. **Node.js 20+** — https://nodejs.org හෝ:
   ```bash
   brew install node
   ```
4. **Apple Developer account** — App Store එකට upload කරන්න ~$99/year  
   (Simulator test කරන්න free Apple ID එකකුත් පුළුවන්)

5. **Git** (usually already on Mac):
   ```bash
   git --version
   ```

---

## Project ගන්න

GitHub push උනාට පස්සේ:

```bash
git clone https://github.com/YOUR_USERNAME/horizon-travels.git
cd horizon-travels
```

USB / AirDrop / cloud zip නම් folder එක open කරලා:

```bash
cd /path/to/israel-portal-clone   # හෝ horizon-travels
```

---

## එක command එකෙන් setup

```bash
chmod +x SETUP-MAC.sh
./SETUP-MAC.sh --api-url https://api.yourdomain.com/api
```

Script එක කරන දේ:
- backend `npm install` + `.env` create
- frontend `npm install` + production API set
- `@capacitor/ios` install
- `npx cap add ios` (පළවෙනි පාර)
- location permission text (Info.plist)
- web build + `cap sync`
- **Xcode open**

### Options

| Command | Meaning |
|---------|---------|
| `./SETUP-MAC.sh` | Default placeholder API + full iOS |
| `./SETUP-MAC.sh --api-url https://...` | Real production API |
| `./SETUP-MAC.sh --web-only` | Web only, no iOS |
| `./SETUP-MAC.sh --no-open` | Don't open Xcode |

---

## Xcode ඇතුළේ (script ඊට පස්සේ)

1. Left → **App** project  
2. **Signing & Capabilities**  
3. **Team** = ඔබේ Apple ID / Developer team  
4. Bundle ID: `lk.horizontravels.app`  
5. Simulator හෝ iPhone → ▶ **Run**

### App Store upload
1. **Product → Archive**  
2. **Distribute App → App Store Connect**  
3. [appstoreconnect.apple.com](https://appstoreconnect.apple.com) listing

---

## Local test (Mac එකේ web)

Terminal 1:
```bash
cd jetwing-backend
# MongoDB running ඕන (local හෝ Atlas URI in .env)
npm run seed
npm run dev
```

Terminal 2:
```bash
cd jetwing-frontend
npm run dev
```

Browser: http://localhost:5173

---

## Grok / මම Mac එකේ help කරන්නේ කොහොමද?

| මට පුළුවන් | මට බෑ |
|-----------|--------|
| Script + docs repo එකේ හදනවා | ඔබේ Mac remote control |
| GitHub එකට code push (login ඊට පස්සේ) | Xcode signing ඔබේ Apple ID නැතුව |
| Clone steps guide | Physical Mac නැතුව iOS build |

**Mac එකේ Cursor / Grok Build / Terminal** open කරලා project folder එක open කරන්න — එතනදීත් setup help ගන්න පුළුවන්.

---

## Common errors

| Error | Fix |
|-------|-----|
| `xcode-select` error | Install Xcode, run once, `sudo xcode-select -s /Applications/Xcode.app` |
| Signing failed | Free Apple ID add in Xcode → Settings → Accounts |
| API not working on phone | Must use **HTTPS public** URL, not `localhost` |
| CocoaPods issues | `sudo gem install cocoapods` then `cd ios/App && pod install` |
| Node old | `brew install node@20` |

---

## Checklist before App Store

- [ ] Public HTTPS API live  
- [ ] `.env.production` correct  
- [ ] Privacy Policy URL  
- [ ] Location permission text  
- [ ] Screenshots + 1024 icon  
- [ ] Test account for Apple review  
