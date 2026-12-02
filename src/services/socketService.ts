export type SocketStatus = 'disconnected' | 'connecting' | 'connected'

const DEFAULT_SERVER_URL =
  typeof window !== 'undefined'
    ? localStorage.getItem('famsafe_server_url') || `http://${window.location.hostname || 'localhost'}:4000`
    : 'http://localhost:4000'

export function getServerUrl(): string {
  return localStorage.getItem('famsafe_server_url') || DEFAULT_SERVER_URL
}

export function setServerUrl(url: string) {
  localStorage.setItem('famsafe_server_url', url.replace(/\/+$/, ''))
}

export function getWsUrl(serverUrl: string): string {
  const cleaned = serverUrl.replace(/\/+$/, '')
  if (cleaned.startsWith('https://')) {
    return cleaned.replace('https://', 'wss://') + '/ws'
  }
  return cleaned.replace('http://', 'ws://') + '/ws'
}

export async function apiCreatePairingCode(familyId: string, parentName: string) {
  const res = await fetch(`${getServerUrl()}/api/pairing/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ familyId, parentName }),
  })
  if (!res.ok) throw new Error('Gagal membuat kode pairing')
  return res.json() as Promise<{ code: string; familyId: string; expiresAt: number }>
}

export async function apiJoinPairing(payload: {
  code: string
  childId: string
  childName: string
  age: number
  deviceModel: string
}) {
  const res = await fetch(`${getServerUrl()}/api/pairing/join`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Gagal pairing perangkat')
  return data
}

export async function apiCheckServerHealth(url?: string): Promise<boolean> {
  try {
    const target = (url || getServerUrl()).replace(/\/+$/, '')
    const controller = new AbortController()
    const id = setTimeout(() => controller.abort(), 2500)
    const res = await fetch(`${target}/api/health`, { signal: controller.signal })
    clearTimeout(id)
    return res.ok
  } catch {
    return false
  }
}

export class FamSafeSocket {
  private ws: WebSocket | null = null
  private reconnectTimer: number | null = null
  private onMessageCb: (data: Record<string, unknown>) => void
  private onStatusCb: (status: SocketStatus) => void
  private registration: { role: 'parent' | 'child'; familyId: string; deviceId: string } | null = null
  private manuallyClosed = false

  constructor(
    onMessage: (data: Record<string, unknown>) => void,
    onStatus: (status: SocketStatus) => void
  ) {
    this.onMessageCb = onMessage
    this.onStatusCb = onStatus
  }

  connect(role: 'parent' | 'child', familyId: string, deviceId: string) {
    this.manuallyClosed = false
    this.registration = { role, familyId, deviceId }
    this.openSocket()
  }

  private openSocket() {
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }

    this.onStatusCb('connecting')
    try {
      const wsUrl = getWsUrl(getServerUrl())
      this.ws = new WebSocket(wsUrl)

      this.ws.onopen = () => {
        this.onStatusCb('connected')
        if (this.registration) {
          this.send({ type: 'REGISTER', ...this.registration })
        }
      }

      this.ws.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data)
          this.onMessageCb(parsed)
        } catch {
          // ignore invalid json
        }
      }

      this.ws.onclose = () => {
        this.onStatusCb('disconnected')
        if (!this.manuallyClosed) {
          this.reconnectTimer = window.setTimeout(() => this.openSocket(), 3500)
        }
      }

      this.ws.onerror = () => {
        this.onStatusCb('disconnected')
      }
    } catch {
      this.onStatusCb('disconnected')
    }
  }

  send(payload: Record<string, unknown>) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload))
      return true
    }
    return false
  }

  disconnect() {
    this.manuallyClosed = true
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    this.onStatusCb('disconnected')
  }
}
