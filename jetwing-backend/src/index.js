import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import { connectDb } from './config/db.js'
import authRoutes from './routes/auth.js'
import membersRoutes from './routes/members.js'
import adsRoutes from './routes/ads.js'
import walletRoutes from './routes/wallet.js'
import taxiRoutes from './routes/taxi.js'

const app = express()
const PORT = process.env.PORT || 5000
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/horizon_travels'

app.use(cors({ origin: true, credentials: true }))
app.use(express.json({ limit: '15mb' }))
app.use(morgan('dev'))

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, currency: 'LKR', db: 'mongodb' })
})

app.use('/api/auth', authRoutes)
app.use('/api/members', membersRoutes)
app.use('/api/ads', adsRoutes)
app.use('/api/wallet', walletRoutes)
app.use('/api/taxi', taxiRoutes)

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Server error' })
})

await connectDb(MONGODB_URI)

// 0.0.0.0 so phones / Capacitor apps on LAN can reach the API
app.listen(PORT, '0.0.0.0', () => {
  console.log(`API running http://0.0.0.0:${PORT}`)
  console.log(`Health  http://127.0.0.1:${PORT}/api/health`)
})
