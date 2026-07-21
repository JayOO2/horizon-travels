# Horizon Travels LK

Sri Lanka travel platform — hotel ads, member commissions (1% wallet), taxi booking, admin.

## Stack

- **Frontend:** Vue 3 + Vite + Pinia + Element Plus / Vant + Capacitor
- **Backend:** Express + MongoDB + JWT
- **Apps:** Android (Play Store) + iOS (App Store via Mac)

## Folders

| Folder | What |
|--------|------|
| `jetwing-frontend` | Web UI + Capacitor native app |
| `jetwing-backend` | API + MongoDB models |
| `START-PLATFORM.bat` | Start backend + frontend (Windows) |
| `BUILD-MOBILE-APP.bat` | Build Android app |

## Quick start

### Backend
```bash
cd jetwing-backend
cp .env.example .env
# edit .env — set MongoDB + secrets
npm install
npm run seed   # if available
npm run dev    # http://0.0.0.0:5000
```

### Frontend (web)
```bash
cd jetwing-frontend
cp .env.example .env
npm install
npm run dev    # http://localhost:5173
```

### Android app
```bash
cd jetwing-frontend
cp .env.native.example .env.native
# set your PC LAN IP in .env.native
npm run app:android:local
```
See `jetwing-frontend/STORE-RELEASE.md`.

### iOS app (Mac only) — one command

```bash
chmod +x SETUP-MAC.sh
./SETUP-MAC.sh --api-url https://api.yourdomain.com/api
```

Full guide: **[SETUP-MAC.md](./SETUP-MAC.md)**

Manual:
```bash
cd jetwing-frontend
npm install
npm install @capacitor/ios
npx cap add ios
npm run app:ios
```

## Default superadmin (after seed / .env)

Check `jetwing-backend/.env` (local only — not committed).  
Example email pattern: `superadmin@horizontravels.lk`

## Security

- Real `.env` files are **gitignored**
- Copy from `*.example` files on each machine
- Change `JWT_SECRET` and superadmin password before production
