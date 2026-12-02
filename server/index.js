import express from 'express'
import cors from 'cors'
import http from 'http'
import { WebSocketServer, WebSocket } from 'ws'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const DATA_DIR = path.join(__dirname, 'data')
const STORE_FILE = path.join(DATA_DIR, 'store.json')

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
}

// Persistent family store
let store = {
  pairingCodes: {}, // code -> { familyId, parentName, expiresAt }
  families: {},     // familyId -> { children: {}, requests: [], incidents: [], logs: [] }
}

if (fs.existsSync(STORE_FILE)) {
  try {
    store = JSON.parse(fs.readFileSync(STORE_FILE, 'utf-8'))
  } catch (e) {
    console.warn('Failed to parse store.json, starting fresh')
  }
}

function saveStore() {
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2))
  } catch (e) {
    console.error('Failed to save store:', e)
  }
}

function ensureFamily(familyId) {
  if (!store.families[familyId]) {
    store.families[familyId] = {
      children: {},
      requests: [],
      incidents: [],
      logs: [],
    }
  }
  return store.families[familyId]
}

const app = express()
app.use(cors())
app.use(express.json())

const server = http.createServer(app)
const wss = new WebSocketServer({ server, path: '/ws' })

// Connected WebSocket clients: Map<WebSocket, { role, familyId, deviceId }>
const clients = new Map()

function broadcastToFamily(familyId, targetRole, payload, excludeWs = null) {
  const message = JSON.stringify(payload)
  for (const [ws, meta] of clients.entries()) {
    if (
      ws !== excludeWs &&
      ws.readyState === WebSocket.OPEN &&
      meta.familyId === familyId &&
      (!targetRole || meta.role === targetRole)
    ) {
      ws.send(message)
    }
  }
}

// REST Endpoints
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'FamSafe Real-Time Signaling Server',
    connectedClients: clients.size,
    timestamp: new Date().toISOString(),
  })
})

app.post('/api/pairing/create', (req, res) => {
  const { familyId = 'family-default', parentName = 'Orang Tua' } = req.body || {}
  ensureFamily(familyId)

  // Generate unique 6-digit code
  const code = Math.floor(100000 + Math.random() * 900000).toString()
  const expiresAt = Date.now() + 10 * 60 * 1000 // 10 minutes

  store.pairingCodes[code] = { familyId, parentName, expiresAt }
  saveStore()

  res.json({ code, familyId, expiresAt })
})

app.post('/api/pairing/join', (req, res) => {
  const { code, childId, childName = 'Anak', age = 11, deviceModel = 'Android Device' } = req.body || {}
  const entry = store.pairingCodes[code]

  if (!entry) {
    return res.status(404).json({ error: 'Kode pairing tidak ditemukan.' })
  }
  if (Date.now() > entry.expiresAt) {
    delete store.pairingCodes[code]
    saveStore()
    return res.status(410).json({ error: 'Kode pairing sudah kedaluwarsa. Minta kode baru.' })
  }

  const family = ensureFamily(entry.familyId)
  const resolvedChildId = childId || `child-${Date.now()}`
  const childRecord = {
    id: resolvedChildId,
    name: childName,
    age: Number(age),
    deviceModel,
    pairedAt: new Date().toISOString(),
    battery: 100,
    isCharging: false,
    gpsAccuracy: '±5m',
    network: 'Online',
    soundMode: 'Suara On',
    lastSync: 'Baru saja',
    geofence: 'Terhubung',
    isSafe: true,
    isDeviceLocked: false,
    coords: { lat: -6.1969, lng: 106.8324 },
  }

  family.children[resolvedChildId] = childRecord
  delete store.pairingCodes[code]
  saveStore()

  // Notify parent immediately
  broadcastToFamily(entry.familyId, 'parent', {
    type: 'CHILD_PAIRED',
    child: childRecord,
  })

  res.json({
    ok: true,
    familyId: entry.familyId,
    parentName: entry.parentName,
    child: childRecord,
  })
})

app.get('/api/family/:familyId', (req, res) => {
  const family = ensureFamily(req.params.familyId)
  res.json(family)
})

// WebSocket Real-Time Relay & Persistence
wss.on('connection', (ws) => {
  ws.on('message', (raw) => {
    let data
    try {
      data = JSON.parse(raw.toString())
    } catch {
      return
    }

    if (data.type === 'REGISTER') {
      const { role, familyId = 'family-default', deviceId } = data
      clients.set(ws, { role, familyId, deviceId })
      ensureFamily(familyId)

      // Notify peer of online status
      broadcastToFamily(
        familyId,
        role === 'parent' ? 'child' : 'parent',
        {
          type: 'PEER_STATUS',
          role,
          deviceId,
          online: true,
        },
        ws
      )

      ws.send(JSON.stringify({ type: 'REGISTERED', role, familyId, deviceId }))
      return
    }

    const meta = clients.get(ws)
    if (!meta) return
    const { familyId } = meta
    const family = ensureFamily(familyId)

    switch (data.type) {
      case 'TELEMETRY_UPDATE': {
        if (data.childId && family.children[data.childId]) {
          family.children[data.childId] = {
            ...family.children[data.childId],
            ...data.telemetry,
            lastSync: 'Baru saja (Real-time)',
          }
          saveStore()
        }
        broadcastToFamily(familyId, 'parent', data, ws)
        break
      }

      case 'COMMAND': {
        // Parent sends remote command to Child
        if (data.command === 'LOCK_DEVICE' && data.childId && family.children[data.childId]) {
          family.children[data.childId].isDeviceLocked = true
          saveStore()
        } else if (data.command === 'UNLOCK_DEVICE' && data.childId && family.children[data.childId]) {
          family.children[data.childId].isDeviceLocked = false
          saveStore()
        }
        broadcastToFamily(familyId, 'child', data, ws)
        break
      }

      case 'WEBRTC_SIGNAL': {
        // Relay WebRTC offer/answer/ICE between parent and child
        const targetRole = meta.role === 'parent' ? 'child' : 'parent'
        broadcastToFamily(familyId, targetRole, data, ws)
        break
      }

      case 'SOS_ALERT':
      case 'SOS_CANCEL': {
        broadcastToFamily(familyId, null, data, ws)
        break
      }

      case 'SCREEN_TIME_REQUEST': {
        family.requests.unshift(data.request)
        saveStore()
        broadcastToFamily(familyId, 'parent', data, ws)
        break
      }

      case 'SCREEN_TIME_RESPONSE': {
        family.requests = family.requests.map((r) =>
          r.id === data.requestId ? { ...r, status: data.status } : r
        )
        saveStore()
        broadcastToFamily(familyId, 'child', data, ws)
        break
      }

      case 'AI_INCIDENT': {
        family.incidents.unshift(data.incident)
        saveStore()
        broadcastToFamily(familyId, 'parent', data, ws)
        break
      }

      case 'TRANSPARENCY_LOG': {
        family.logs.unshift(data.log)
        family.logs = family.logs.slice(0, 50)
        saveStore()
        broadcastToFamily(familyId, null, data, ws)
        break
      }

      default:
        break
    }
  })

  ws.on('close', () => {
    const meta = clients.get(ws)
    if (meta) {
      broadcastToFamily(
        meta.familyId,
        meta.role === 'parent' ? 'child' : 'parent',
        {
          type: 'PEER_STATUS',
          role: meta.role,
          deviceId: meta.deviceId,
          online: false,
        },
        ws
      )
      clients.delete(ws)
    }
  })
})

const PORT = process.env.PORT || 4000
server.listen(PORT, '0.0.0.0', () => {
  console.log(`FamSafe Signaling & Telemetry Server running on http://0.0.0.0:${PORT}`)
})
