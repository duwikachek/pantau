import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react'
import {
  DeviceMode,
  TabType,
  ChildProfile,
  AppUsageItem,
  AiIncident,
  RouteStop,
  ScreenTimeRequest,
  TransparencyLogItem,
} from '../types'
import {
  FamSafeSocket,
  SocketStatus,
  apiCreatePairingCode,
  apiJoinPairing,
  getServerUrl,
  setServerUrl as persistServerUrl,
} from '../services/socketService'
import {
  fetchRealTelemetry,
  triggerDeviceAlarm,
  stopDeviceAlarm,
  startChildSentinel,
  syncLockPolicyToAndroid,
  subscribeSocialNotifications,
} from '../services/nativeBridge'
import { classifyNotificationOnDevice } from '../services/onDeviceAi'

interface AppContextType {
  deviceMode: DeviceMode
  setDeviceMode: (mode: DeviceMode) => void
  currentTab: TabType
  setCurrentTab: (tab: TabType) => void

  // Server & Real-time Connection
  socketStatus: SocketStatus
  serverUrl: string
  updateServerUrl: (url: string) => void
  familyId: string
  isChildPaired: boolean
  pairChildWithCode: (code: string, childName: string, age: number) => Promise<void>

  // Children
  childrenList: ChildProfile[]
  selectedChildId: string
  selectedChild: ChildProfile
  setSelectedChildId: (id: string) => void

  // Location & Telemetry
  isSyncingGps: boolean
  triggerGpsSync: () => void

  // Emergency / SOS
  isSosActive: boolean
  triggerSos: (fromChild?: boolean) => void
  cancelSos: () => void

  // Remote Device Lock
  isDeviceLocked: boolean
  toggleDeviceLock: () => void

  // Modals & Panels
  isRouteSheetOpen: boolean
  setIsRouteSheetOpen: (open: boolean) => void
  isLiveScreenOpen: boolean
  setIsLiveScreenOpen: (open: boolean) => void
  isListenAudioOpen: boolean
  setIsListenAudioOpen: (open: boolean) => void
  isAlarmActive: boolean
  triggerAlarm: () => void
  pendingLiveScreenPrompt: boolean
  respondLiveScreenPrompt: (accepted: boolean) => void

  // Route History
  routeStops: RouteStop[]

  // App Usage & Screen Time
  appUsageList: AppUsageItem[]
  toggleAppLock: (id: string) => void
  updateAppLimit: (id: string, newLimitMinutes: number) => void
  screenTimeRequests: ScreenTimeRequest[]
  approveRequest: (id: string) => void
  rejectRequest: (id: string) => void
  createChildRequest: (appName: string, requestedMinutes: number, reason: string) => void

  // AI Incidents
  aiIncidents: AiIncident[]
  resolveIncident: (id: string) => void
  simulateSocialMessageCheck: (appName: string, text: string) => void

  // Child Transparency Logs
  transparencyLogs: TransparencyLogItem[]

  // Pairing
  pairingCode: string
  regeneratePairingCode: () => void
  copyPairingCode: () => void
  codeCopied: boolean

  // Toast notifications
  toastMessage: string | null
  showToast: (msg: string) => void
}

const initialChildren: ChildProfile[] = [
  {
    id: 'dimas',
    name: 'Dimas Aditya',
    age: 11,
    avatar: 'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=150&auto=format&fit=crop&q=80',
    battery: 82,
    isCharging: false,
    gpsAccuracy: '±4m',
    network: 'Live 4G',
    soundMode: 'Suara On',
    lastSync: 'Baru saja (14:32 WIB)',
    geofence: 'SDN Menteng 01 Jakarta',
    isSafe: true,
    coords: { lat: -6.1969, lng: 106.8324 },
    remainingScreenTimeMinutes: 75,
  },
  {
    id: 'salsa',
    name: 'Salsa Kirana',
    age: 15,
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    battery: 64,
    isCharging: true,
    gpsAccuracy: '±6m',
    network: 'Live 5G',
    soundMode: 'Getar',
    lastSync: '1 menit lalu',
    geofence: 'Bimbel Ganesha Menteng',
    isSafe: true,
    coords: { lat: -6.1912, lng: 106.8361 },
    remainingScreenTimeMinutes: 120,
  },
]

const initialAppUsage: AppUsageItem[] = [
  { id: 'tiktok', name: 'TikTok', category: 'social', usedMinutes: 48, limitMinutes: 60, isLocked: false, color: '#FF5263' },
  { id: 'youtube', name: 'YouTube', category: 'entertainment', usedMinutes: 72, limitMinutes: 90, isLocked: false, color: '#FFBA20' },
  { id: 'mlbb', name: 'Mobile Legends', category: 'games', usedMinutes: 55, limitMinutes: 60, isLocked: false, color: '#01E599' },
  { id: 'roblox', name: 'Roblox', category: 'games', usedMinutes: 40, limitMinutes: 45, isLocked: false, color: '#38BDF8' },
  { id: 'whatsapp', name: 'WhatsApp', category: 'social', usedMinutes: 35, limitMinutes: 120, isLocked: false, color: '#22C55E' },
  { id: 'classroom', name: 'Google Classroom', category: 'education', usedMinutes: 65, limitMinutes: 180, isLocked: false, color: '#10B981' },
]

const initialAiIncidents: AiIncident[] = [
  {
    id: 'inc-1',
    childId: 'dimas',
    timestamp: 'Hari ini • 13:45 WIB',
    severity: 'critical',
    category: 'toxic_words',
    appName: 'WhatsApp',
    title: 'Kata Kasar & Tekanan Teman Sebaya',
    summary: 'Terdeteksi bahasa perundungan di obrolan grup game antar teman sekolah.',
    quoteSnippet: '“Jangan ajak Dimas lagi, cupu banget mainnya gak usah diajak mabar selamanya...”',
    contextExplanation: 'Pesan berulang dari 2 kontak yang sama mengandung ejekan dan ancaman isolasi sosial.',
    actionAdvice: [
      'Tanyakan santai saat makan malam: "Tadi seru gak main gamenya sama teman-teman?"',
      'Hindari menyita HP langsung agar anak tetap merasa aman bercerita.',
      'Bantu Dimas menetapkan batasan atau keluar dari grup yang membuatnya tertekan.',
    ],
    status: 'pending',
  },
  {
    id: 'inc-2',
    childId: 'dimas',
    timestamp: 'Kemarin • 22:15 WIB',
    severity: 'warning',
    category: 'stranger',
    appName: 'Instagram DM',
    title: 'Kontak Tidak Dikenal Mengirim Tautan Larut Malam',
    summary: 'Akun luar tanpa mutual mengirim direct message berisi tautan mencurigakan.',
    quoteSnippet: '“Hai kamu yang main ML kemarin ya? Cek link diamond gratis ini...”',
    contextExplanation: 'Potensi tautan phishing pencurian akun game anak atau kontak asing yang mencurigakan.',
    actionAdvice: [
      'Blokir dan laporkan akun tersebut di aplikasi Instagram.',
      'Ingatkan anak agar tidak mengklik tautan hadiah gratis di media sosial.',
    ],
    status: 'pending',
  },
]

const initialRouteStops: RouteStop[] = [
  {
    id: 'stop-1',
    timeArrival: '06:50 WIB',
    timeDeparture: '12:30 WIB',
    duration: '5 jam 40 mnt',
    locationName: 'SDN Menteng 01 Jakarta',
    address: 'Jl. Besuki No.4, Menteng, Kec. Menteng, Kota Jakarta Pusat',
    category: 'school',
    isSafe: true,
    batteryRemaining: 92,
  },
  {
    id: 'stop-2',
    timeArrival: '12:45 WIB',
    timeDeparture: '13:30 WIB',
    duration: '45 menit',
    locationName: 'Toko Buku Gramedia Matraman',
    address: 'Jl. Matraman Raya No.46, Jakarta Timur',
    category: 'recreation',
    isSafe: true,
    batteryRemaining: 86,
  },
  {
    id: 'stop-3',
    timeArrival: '13:50 WIB',
    timeDeparture: '14:20 WIB',
    duration: '30 menit',
    locationName: 'Taman Suropati (Istirahat)',
    address: 'Jl. Taman Suropati No.5, Menteng, Jakarta Pusat',
    category: 'transit',
    isSafe: true,
    batteryRemaining: 84,
  },
  {
    id: 'stop-4',
    timeArrival: '14:32 WIB',
    timeDeparture: 'Sekarang',
    duration: 'Aktif di sini',
    locationName: 'Kembali ke Area Sekolah (SDN Menteng 01)',
    address: 'Jl. Besuki No.4, Menteng, Jakarta Pusat',
    category: 'school',
    isSafe: true,
    batteryRemaining: 82,
  },
]

const initialRequests: ScreenTimeRequest[] = [
  {
    id: 'req-1',
    childName: 'Dimas Aditya',
    appName: 'Google Classroom',
    appIcon: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=100&auto=format&fit=crop&q=80',
    requestedMinutes: 30,
    reason: 'Tugas PR Matematika pecahan belum selesai dikumpulkan ke guru',
    timestamp: '16:42 WIB • Menunggu',
    status: 'pending',
  },
]

const initialTransparencyLogs: TransparencyLogItem[] = [
  {
    id: 'log-1',
    action: 'Pembaruan Lokasi GPS Satelit',
    performedBy: 'Ibu Rina (Otomatis & On-Demand)',
    timestamp: '14:32 WIB',
    type: 'location',
  },
  {
    id: 'log-2',
    action: 'Pemeriksaan Kesehatan Baterai & Suara',
    performedBy: 'Sistem Telemetri FamSafe',
    timestamp: '14:30 WIB',
    type: 'limit',
  },
  {
    id: 'log-3',
    action: 'Penyaringan On-Device Cyberbullying v4.2',
    performedBy: 'FamSafe AI Guardian',
    timestamp: '13:45 WIB',
    type: 'limit',
  },
]

const AppContext = createContext<AppContextType | undefined>(undefined)

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [deviceMode, setDeviceMode] = useState<DeviceMode>(() => {
    return (localStorage.getItem('famsafe_device_mode') as DeviceMode) || 'parent'
  })
  const [currentTab, setCurrentTab] = useState<TabType>('lokasi')
  const [familyId, setFamilyId] = useState<string>(() => localStorage.getItem('famsafe_family_id') || 'family-default')
  const [isChildPaired, setIsChildPaired] = useState<boolean>(() => localStorage.getItem('famsafe_child_paired') === 'true')
  const [serverUrl, setServerUrlState] = useState<string>(getServerUrl())
  const [socketStatus, setSocketStatus] = useState<SocketStatus>('disconnected')

  const [childrenList, setChildrenList] = useState<ChildProfile[]>(initialChildren)
  const [selectedChildId, setSelectedChildId] = useState<string>('dimas')

  const [isSyncingGps, setIsSyncingGps] = useState(false)
  const [isSosActive, setIsSosActive] = useState(false)
  const [isDeviceLocked, setIsDeviceLocked] = useState(false)
  const [isRouteSheetOpen, setIsRouteSheetOpen] = useState(false)
  const [isLiveScreenOpen, setIsLiveScreenOpen] = useState(false)
  const [isListenAudioOpen, setIsListenAudioOpen] = useState(false)
  const [isAlarmActive, setIsAlarmActive] = useState(false)
  const [pendingLiveScreenPrompt, setPendingLiveScreenPrompt] = useState(false)

  const [routeStops] = useState<RouteStop[]>(initialRouteStops)
  const [appUsageList, setAppUsageList] = useState<AppUsageItem[]>(initialAppUsage)
  const [screenTimeRequests, setScreenTimeRequests] = useState<ScreenTimeRequest[]>(initialRequests)
  const [aiIncidents, setAiIncidents] = useState<AiIncident[]>(initialAiIncidents)
  const [transparencyLogs, setTransparencyLogs] = useState<TransparencyLogItem[]>(initialTransparencyLogs)

  const [pairingCode, setPairingCode] = useState('748291')
  const [codeCopied, setCodeCopied] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const socketRef = useRef<FamSafeSocket | null>(null)
  const selectedChild = childrenList.find((c) => c.id === selectedChildId) || childrenList[0]

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3500)
  }, [])

  const appendLog = useCallback((action: string, performedBy: string, type: TransparencyLogItem['type']) => {
    const newLog: TransparencyLogItem = {
      id: `log-${Date.now()}`,
      action,
      performedBy,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB',
      type,
    }
    setTransparencyLogs((prev) => [newLog, ...prev])
    socketRef.current?.send({ type: 'TRANSPARENCY_LOG', log: newLog })
  }, [])

  // Handle incoming real-time WebSocket messages
  const handleSocketMessage = useCallback(
    (data: Record<string, unknown>) => {
      switch (data.type) {
        case 'CHILD_PAIRED': {
          const child = data.child as ChildProfile
          setChildrenList((prev) => {
            const exists = prev.some((c) => c.id === child.id)
            return exists
              ? prev.map((c) => (c.id === child.id ? { ...c, ...child } : c))
              : [{ ...initialChildren[0], ...child }, ...prev]
          })
          setSelectedChildId(child.id)
          showToast(`✓ Perangkat anak "${child.name}" berhasil terhubung!`)
          break
        }

        case 'TELEMETRY_UPDATE': {
          const childId = data.childId as string
          const telemetry = data.telemetry as Partial<ChildProfile>
          setChildrenList((prev) =>
            prev.map((c) =>
              c.id === childId || c.id === selectedChildId
                ? { ...c, ...telemetry, lastSync: 'Baru saja (Real-time)' }
                : c
            )
          )
          setIsSyncingGps(false)
          break
        }

        case 'COMMAND': {
          const command = data.command as string
          const payload = (data.payload || {}) as Record<string, unknown>

          if (command === 'REQUEST_GPS_SYNC') {
            fetchRealTelemetry().then((telemetry) => {
              socketRef.current?.send({
                type: 'TELEMETRY_UPDATE',
                childId: selectedChildId,
                telemetry,
              })
              appendLog('Permintaan Lokasi On-Demand', 'Orang Tua (Remote)', 'location')
            })
          } else if (command === 'TRIGGER_ALARM') {
            setIsAlarmActive(true)
            triggerDeviceAlarm(10000)
            appendLog('Sirine Alarm Darurat Dibunyikan', 'Orang Tua (Remote)', 'audio')
            showToast('🔊 Orang Tua membunyikan alarm darurat di HP ini!')
            setTimeout(() => setIsAlarmActive(false), 10000)
          } else if (command === 'LOCK_DEVICE') {
            setIsDeviceLocked(true)
            syncLockPolicyToAndroid(true, appUsageList.filter((a) => a.isLocked).map((a) => a.id))
            appendLog('Perangkat Dikunci Sementara', 'Orang Tua (Remote)', 'limit')
            showToast('🔒 HP dikunci sementara oleh Orang Tua.')
          } else if (command === 'UNLOCK_DEVICE') {
            setIsDeviceLocked(false)
            syncLockPolicyToAndroid(false, appUsageList.filter((a) => a.isLocked).map((a) => a.id))
            appendLog('Kunci Perangkat Dibuka', 'Orang Tua (Remote)', 'limit')
            showToast('🔓 Kunci HP dibuka oleh Orang Tua.')
          } else if (command === 'TOGGLE_APP_LOCK') {
            const appId = payload.appId as string
            const isLocked = payload.isLocked as boolean
            setAppUsageList((prev) => {
              const updated = prev.map((a) => (a.id === appId ? { ...a, isLocked } : a))
              syncLockPolicyToAndroid(
                isDeviceLocked,
                updated.filter((a) => a.isLocked).map((a) => a.id)
              )
              return updated
            })
            appendLog(`Aplikasi ${appId} ${isLocked ? 'dikunci' : 'dibuka'}`, 'Orang Tua (Remote)', 'limit')
          } else if (command === 'REQUEST_LIVE_SCREEN') {
            setPendingLiveScreenPrompt(true)
            appendLog('Permintaan Izin Berbagi Layar', 'Orang Tua (Remote)', 'screen')
          } else if (command === 'REQUEST_LISTEN_AUDIO') {
            appendLog('Sesi Dengar Suara Sekitar (2 mnt)', 'Orang Tua (Remote)', 'audio')
            showToast('🎙️ Orang Tua meminta sesi Dengar Sekitar (indikator aktif).')
          }
          break
        }

        case 'SOS_ALERT': {
          setIsSosActive(true)
          triggerDeviceAlarm(8000)
          showToast('🚨 DARURAT! Sinyal SOS diterima dari HP Anak!')
          break
        }

        case 'SOS_CANCEL': {
          setIsSosActive(false)
          stopDeviceAlarm()
          showToast('Sinyal SOS darurat telah dimatikan.')
          break
        }

        case 'SCREEN_TIME_REQUEST': {
          const req = data.request as ScreenTimeRequest
          setScreenTimeRequests((prev) => [req, ...prev])
          showToast(`📩 ${req.childName} meminta +${req.requestedMinutes}m untuk ${req.appName}`)
          break
        }

        case 'SCREEN_TIME_RESPONSE': {
          const { requestId, status, requestedMinutes, appName } = data as {
            requestId: string
            status: 'approved' | 'rejected'
            requestedMinutes: number
            appName: string
          }
          setScreenTimeRequests((prev) =>
            prev.map((r) => (r.id === requestId ? { ...r, status } : r))
          )
          if (status === 'approved') {
            setChildrenList((prev) =>
              prev.map((c) =>
                c.id === selectedChildId
                  ? { ...c, remainingScreenTimeMinutes: c.remainingScreenTimeMinutes + requestedMinutes }
                  : c
              )
            )
            showToast(`✓ Orang tua menyetujui +${requestedMinutes}m untuk ${appName}!`)
          } else {
            showToast(`Permintaan waktu tambahan ${appName} ditolak oleh Orang Tua.`)
          }
          break
        }

        case 'AI_INCIDENT': {
          const incident = data.incident as AiIncident
          setAiIncidents((prev) => [incident, ...prev])
          showToast(`⚠️ Peringatan AI (${incident.appName}): ${incident.title}`)
          break
        }

        case 'TRANSPARENCY_LOG': {
          const log = data.log as TransparencyLogItem
          setTransparencyLogs((prev) => [log, ...prev])
          break
        }

        default:
          break
      }
    },
    [appUsageList, appendLog, isDeviceLocked, selectedChildId, showToast]
  )

  // Connect WebSocket when mode or familyId changes
  useEffect(() => {
    localStorage.setItem('famsafe_device_mode', deviceMode)
    const sock = new FamSafeSocket(handleSocketMessage, setSocketStatus)
    socketRef.current = sock
    const deviceId = deviceMode === 'parent' ? 'parent-main' : selectedChildId
    sock.connect(deviceMode, familyId, deviceId)

    return () => {
      sock.disconnect()
    }
  }, [deviceMode, familyId, serverUrl])

  // Start Android Child Foreground Service + Periodic Telemetry + Notification Listener
  useEffect(() => {
    if (deviceMode !== 'child') return

    startChildSentinel('Ibu Rina')

    const syncNow = async () => {
      const telemetry = await fetchRealTelemetry()
      setChildrenList((prev) =>
        prev.map((c) => (c.id === selectedChildId ? { ...c, ...telemetry } : c))
      )
      socketRef.current?.send({
        type: 'TELEMETRY_UPDATE',
        childId: selectedChildId,
        telemetry,
      })
    }

    syncNow()
    const interval = setInterval(syncNow, 15000)

    let unsubNotif: (() => void) | undefined
    subscribeSocialNotifications((event) => {
      const incident = classifyNotificationOnDevice(event.text, event.appName, selectedChildId)
      if (incident) {
        setAiIncidents((prev) => [incident, ...prev])
        socketRef.current?.send({ type: 'AI_INCIDENT', incident })
      }
    }).then((fn) => {
      unsubNotif = fn
    })

    return () => {
      clearInterval(interval)
      if (unsubNotif) unsubNotif()
    }
  }, [deviceMode, selectedChildId])

  const updateServerUrl = (url: string) => {
    persistServerUrl(url)
    setServerUrlState(url)
    showToast(`Server URL diperbarui ke ${url}`)
  }

  const pairChildWithCode = async (code: string, childName: string, age: number) => {
    const telemetry = await fetchRealTelemetry()
    const res = await apiJoinPairing({
      code,
      childId: `child-${Date.now()}`,
      childName,
      age,
      deviceModel: telemetry.deviceModel || 'Android Device',
    })
    localStorage.setItem('famsafe_family_id', res.familyId)
    localStorage.setItem('famsafe_child_paired', 'true')
    setFamilyId(res.familyId)
    setIsChildPaired(true)
    setChildrenList((prev) => [{ ...initialChildren[0], ...res.child }, ...prev])
    setSelectedChildId(res.child.id)
    showToast(`✓ Berhasil terhubung ke keluarga ${res.parentName}!`)
  }

  const triggerGpsSync = () => {
    setIsSyncingGps(true)
    showToast('Menghubungkan GPS Satelit & mengirim permintaan real-time...')
    const sent = socketRef.current?.send({
      type: 'COMMAND',
      command: 'REQUEST_GPS_SYNC',
      childId: selectedChildId,
    })

    // Fallback update if testing single-device offline
    setTimeout(async () => {
      if (!sent || socketStatus !== 'connected') {
        const telemetry = await fetchRealTelemetry()
        setChildrenList((prev) =>
          prev.map((child) =>
            child.id === selectedChildId
              ? { ...child, ...telemetry, lastSync: 'Baru saja (Lokal)' }
              : child
          )
        )
        appendLog('Permintaan Lokasi On-Demand', 'Ibu Rina (Aplikasi Orang Tua)', 'location')
      }
      setIsSyncingGps(false)
      showToast('✓ Lokasi terkini HP anak berhasil diperbarui!')
    }, 1200)
  }

  const triggerSos = (fromChild = false) => {
    setIsSosActive(true)
    socketRef.current?.send({ type: 'SOS_ALERT', childId: selectedChildId, fromChild })
    if (fromChild) {
      showToast('🚨 SINYAL SOS DARURAT AKTIF! Lokasi disiarkan ke Orang Tua!')
    } else {
      showToast('🚨 Mode Darurat Diaktifkan dari HP Orang Tua!')
    }
  }

  const cancelSos = () => {
    setIsSosActive(false)
    stopDeviceAlarm()
    socketRef.current?.send({ type: 'SOS_CANCEL', childId: selectedChildId })
    showToast('Mode darurat telah dinonaktifkan.')
  }

  const toggleDeviceLock = () => {
    const nextLocked = !isDeviceLocked
    setIsDeviceLocked(nextLocked)
    socketRef.current?.send({
      type: 'COMMAND',
      command: nextLocked ? 'LOCK_DEVICE' : 'UNLOCK_DEVICE',
      childId: selectedChildId,
    })
    syncLockPolicyToAndroid(nextLocked, appUsageList.filter((a) => a.isLocked).map((a) => a.id))
    showToast(
      nextLocked
        ? `🔒 Perangkat ${selectedChild.name} berhasil dikunci sementara.`
        : `🔓 Kunci perangkat ${selectedChild.name} dibuka.`
    )
  }

  const triggerAlarm = () => {
    setIsAlarmActive(true)
    const sent = socketRef.current?.send({
      type: 'COMMAND',
      command: 'TRIGGER_ALARM',
      childId: selectedChildId,
    })
    if (!sent || socketStatus !== 'connected') {
      triggerDeviceAlarm(5000)
    }
    showToast(`🔊 Membunyikan sirine keras di HP ${selectedChild.name}!`)
    setTimeout(() => {
      setIsAlarmActive(false)
    }, 5000)
  }

  const respondLiveScreenPrompt = (accepted: boolean) => {
    setPendingLiveScreenPrompt(false)
    socketRef.current?.send({
      type: 'WEBRTC_SIGNAL',
      signal: accepted ? 'CHILD_ACCEPTED_SCREEN' : 'CHILD_REJECTED_SCREEN',
    })
    showToast(accepted ? 'Layar mulai dibagikan ke Orang Tua.' : 'Permintaan berbagi layar ditolak.')
  }

  const toggleAppLock = (id: string) => {
    setAppUsageList((prev) =>
      prev.map((app) => {
        if (app.id === id) {
          const newState = !app.isLocked
          socketRef.current?.send({
            type: 'COMMAND',
            command: 'TOGGLE_APP_LOCK',
            childId: selectedChildId,
            payload: { appId: id, isLocked: newState },
          })
          showToast(newState ? `🔒 ${app.name} telah dikunci.` : `🔓 ${app.name} dibuka kuncinya.`)
          return { ...app, isLocked: newState }
        }
        return app
      })
    )
  }

  const updateAppLimit = (id: string, newLimitMinutes: number) => {
    setAppUsageList((prev) =>
      prev.map((app) => (app.id === id ? { ...app, limitMinutes: newLimitMinutes } : app))
    )
    showToast(`Batas harian diperbarui: ${newLimitMinutes} menit`)
  }

  const approveRequest = (id: string) => {
    const req = screenTimeRequests.find((r) => r.id === id)
    if (req) {
      setScreenTimeRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'approved' } : r)))
      setChildrenList((prev) =>
        prev.map((c) =>
          c.id === selectedChildId
            ? { ...c, remainingScreenTimeMinutes: c.remainingScreenTimeMinutes + req.requestedMinutes }
            : c
        )
      )
      socketRef.current?.send({
        type: 'SCREEN_TIME_RESPONSE',
        requestId: id,
        status: 'approved',
        requestedMinutes: req.requestedMinutes,
        appName: req.appName,
      })
      showToast(`✓ Permintaan disetujui! +${req.requestedMinutes} mnt ditambahkan untuk ${req.appName}`)
    }
  }

  const rejectRequest = (id: string) => {
    const req = screenTimeRequests.find((r) => r.id === id)
    if (req) {
      setScreenTimeRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'rejected' } : r)))
      socketRef.current?.send({
        type: 'SCREEN_TIME_RESPONSE',
        requestId: id,
        status: 'rejected',
        requestedMinutes: req.requestedMinutes,
        appName: req.appName,
      })
      showToast(`Permintaan tambahan waktu untuk ${req.appName} ditolak.`)
    }
  }

  const createChildRequest = (appName: string, requestedMinutes: number, reason: string) => {
    const newReq: ScreenTimeRequest = {
      id: `req-${Date.now()}`,
      childName: selectedChild.name,
      appName,
      requestedMinutes,
      reason,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB • Menunggu',
      status: 'pending',
    }
    setScreenTimeRequests((prev) => [newReq, ...prev])
    socketRef.current?.send({ type: 'SCREEN_TIME_REQUEST', request: newReq })
    showToast('Permintaan dikirim ke Orang Tua!')
  }

  const resolveIncident = (id: string) => {
    setAiIncidents((prev) => prev.map((inc) => (inc.id === id ? { ...inc, status: 'resolved' } : inc)))
    showToast('Insiden ditandai telah diselesaikan bersama anak.')
  }

  const simulateSocialMessageCheck = (appName: string, text: string) => {
    const incident = classifyNotificationOnDevice(text, appName, selectedChildId)
    if (incident) {
      setAiIncidents((prev) => [incident, ...prev])
      socketRef.current?.send({ type: 'AI_INCIDENT', incident })
      showToast(`⚠️ AI Mendeteksi Risiko di ${appName}! Alert dikirim ke Orang Tua.`)
    } else {
      showToast(`✓ Pesan di ${appName} aman (tidak ditemukan indikasi risiko).`)
    }
  }

  const regeneratePairingCode = async () => {
    try {
      const res = await apiCreatePairingCode(familyId, 'Ibu Rina')
      setPairingCode(res.code)
      showToast('Kode pairing server dibuat: berlaku 10 menit.')
    } catch {
      const code = Math.floor(100000 + Math.random() * 900000).toString()
      setPairingCode(code)
      showToast('Kode pairing lokal dibuat (server offline).')
    }
  }

  const copyPairingCode = () => {
    navigator.clipboard?.writeText(pairingCode)
    setCodeCopied(true)
    showToast('Kode disalin ke papan klip!')
    setTimeout(() => setCodeCopied(false), 2000)
  }

  return (
    <AppContext.Provider
      value={{
        deviceMode,
        setDeviceMode,
        currentTab,
        setCurrentTab,
        socketStatus,
        serverUrl,
        updateServerUrl,
        familyId,
        isChildPaired,
        pairChildWithCode,
        childrenList,
        selectedChildId,
        selectedChild,
        setSelectedChildId,
        isSyncingGps,
        triggerGpsSync,
        isSosActive,
        triggerSos,
        cancelSos,
        isDeviceLocked,
        toggleDeviceLock,
        isRouteSheetOpen,
        setIsRouteSheetOpen,
        isLiveScreenOpen,
        setIsLiveScreenOpen,
        isListenAudioOpen,
        setIsListenAudioOpen,
        isAlarmActive,
        triggerAlarm,
        pendingLiveScreenPrompt,
        respondLiveScreenPrompt,
        routeStops,
        appUsageList,
        toggleAppLock,
        updateAppLimit,
        screenTimeRequests,
        approveRequest,
        rejectRequest,
        createChildRequest,
        aiIncidents,
        resolveIncident,
        simulateSocialMessageCheck,
        transparencyLogs,
        pairingCode,
        regeneratePairingCode,
        copyPairingCode,
        codeCopied,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return context
}
