export type DeviceMode = 'parent' | 'child'

export type TabType = 'lokasi' | 'screen-time' | 'peringatan-ai' | 'perangkat'

export interface ChildProfile {
  id: string
  name: string
  age: number
  avatar: string
  battery: number
  isCharging: boolean
  gpsAccuracy: string
  network: string
  soundMode: string
  lastSync: string
  geofence: string
  isSafe: boolean
  coords: { lat: number; lng: number }
  remainingScreenTimeMinutes: number
}

export interface AppUsageItem {
  id: string
  name: string
  category: 'social' | 'games' | 'education' | 'entertainment'
  iconUrl?: string
  iconName?: string
  usedMinutes: number
  limitMinutes: number
  isLocked: boolean
  color: string
}

export interface AiIncident {
  id: string
  childId: string
  timestamp: string
  severity: 'critical' | 'warning' | 'info'
  category: 'cyberbullying' | 'stranger' | 'grooming' | 'toxic_words' | 'late_night'
  appName: string
  title: string
  summary: string
  quoteSnippet?: string
  contextExplanation: string
  actionAdvice: string[]
  status: 'pending' | 'resolved' | 'ignored'
}

export interface RouteStop {
  id: string
  timeArrival: string
  timeDeparture: string
  duration: string
  locationName: string
  address: string
  category: 'school' | 'recreation' | 'transit' | 'home'
  isSafe: boolean
  batteryRemaining: number
}

export interface ScreenTimeRequest {
  id: string
  childName: string
  appName: string
  appIcon?: string
  requestedMinutes: number
  reason: string
  timestamp: string
  status: 'pending' | 'approved' | 'rejected'
}

export interface TransparencyLogItem {
  id: string
  action: string
  performedBy: string
  timestamp: string
  type: 'location' | 'screen' | 'audio' | 'limit'
}

