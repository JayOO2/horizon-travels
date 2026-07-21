# Horizon Travels — MongoDB API

## Prerequisites
- MongoDB Windows service running (`MongoDB` service — you already have this)
- Node.js

## Start

```bat
cd C:\Users\nimes\israel-portal-clone\jetwing-backend
start.bat
```

Or:

```bat
npm install
npm run seed
npm run dev
```

API: http://127.0.0.1:5000  
Health: http://127.0.0.1:5000/api/health  
Database: `mongodb://127.0.0.1:27017/horizon_travels`

## Seed accounts

| Role | Email | Password |
|------|-------|----------|
| Super Admin | superadmin@horizontravels.lk | SuperAdmin@2026 |
| Demo member (verified) | member@demo.local | member123 |
| Agent invite code | HORIZON-WORK-2026 | |

## Frontend

```bat
cd C:\Users\nimes\israel-portal-clone\jetwing-frontend
npm run dev -- --port 5173
```

Uses `VITE_API_URL=http://127.0.0.1:5000/api`
