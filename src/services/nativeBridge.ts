import { Capacitor, registerPlugin } from '@capacitor/core'

export interface DeviceTelemetryResult {
  battery: number
  isCharging: boolean
  soundMode: string
  network: string
  coords?: { lat: number; lng: number }
  gpsAccuracy?: string
  deviceModel?: string
}

export interface PermissionStatusResult {
  location: boolean
  usageStats: boolean
  overlay: boolean
  notificationListener: boolean
}

export interface SocialNotificationEvent {
  packageName: string
  appName: string
  title: string
  text: string
  timestamp: number
}

interface FamSafeNativePluginInterface {
  getDeviceTelemetry(): Promise<DeviceTelemetryResult>
  getPermissionStatus(): Promise<PermissionStatusResult>
  openPermissionSettings(options: { type: 'usageStats' | 'overlay' | 'notificationListener' }): Promise<void>
  getAppUsageStats(): Promise<{ granted: boolean; apps: { packageName: string; usedMinutes: number }[] }>
  triggerAlarm(options?: { durationMs?: number }): Promise<void>
  stopAlarm(): Promise<void>
  startChildSentinelService(options: { parentName: string }): Promise<void>
  updateLockPolicy(options: { deviceLocked: boolean; lockedPackages: string[] }): Promise<void>
  addListener(
    eventName: 'onSocialNotification',
    listenerFunc: (event: SocialNotificationEvent) => void
  ): Promise<{ remove: () => Promise<void> }>
}

const FamSafeNative = registerPlugin<FamSafeNativePluginInterface>('FamSafeNative')

// Browser Web Audio API Siren fallback for testing in browser
let audioCtx: AudioContext | null = null
let sirenInterval: number | null = null

export const isAndroidNative = () => Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android'

export async function fetchRealTelemetry(): Promise<DeviceTelemetryResult> {
  if (isAndroidNative()) {
    try {
      return await FamSafeNative.getDeviceTelemetry()
    } catch (e) {
      console.warn('Native telemetry fallback:', e)
    }
  }

  // Browser fallback using Geolocation & Battery API
  let battery = 85
  let isCharging = false
  try {
    const nav = navigator as Navigator & {
      getBattery?: () => Promise<{ level: number; charging: boolean }>
    }
    if (nav.getBattery) {
      const b = await nav.getBattery()
      battery = Math.round(b.level * 100)
      isCharging = b.charging
    }
  } catch {
    // ignore
  }

  let coords: { lat: number; lng: number } | undefined
  let gpsAccuracy = '±12m'
  if (navigator.geolocation) {
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 3000 })
      )
      coords = { lat: pos.coords.latitude, lng: pos.coords.longitude }
      gpsAccuracy = `±${Math.round(pos.coords.accuracy)}m`
    } catch {
      // ignore if user denies geolocation in browser
    }
  }

  return {
    battery,
    isCharging,
    soundMode: 'Suara On',
    network: navigator.onLine ? 'Online' : 'Offline',
    coords,
    gpsAccuracy,
    deviceModel: isAndroidNative() ? 'Android Device' : 'Browser Simulator',
  }
}

export async function getNativePermissions(): Promise<PermissionStatusResult> {
  if (isAndroidNative()) {
    return FamSafeNative.getPermissionStatus()
  }
  return {
    location: true,
    usageStats: true,
    overlay: true,
    notificationListener: true,
  }
}

export async function openNativePermissionSettings(type: 'usageStats' | 'overlay' | 'notificationListener') {
  if (isAndroidNative()) {
    await FamSafeNative.openPermissionSettings({ type })
  }
}

export async function fetchAppUsageStats() {
  if (isAndroidNative()) {
    return FamSafeNative.getAppUsageStats()
  }
  return { granted: false, apps: [] }
}

export async function triggerDeviceAlarm(durationMs = 10000) {
  if (isAndroidNative()) {
    await FamSafeNative.triggerAlarm({ durationMs })
    return
  }

  // Web Audio API Siren fallback
  try {
    stopDeviceAlarm()
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    audioCtx = new AudioContextClass()
    const osc = audioCtx.createOscillator()
    const gain = audioCtx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.value = 880
    gain.gain.value = 0.15
    osc.connect(gain)
    gain.connect(audioCtx.destination)
    osc.start()

    let high = true
    sirenInterval = window.setInterval(() => {
      if (osc && audioCtx) {
        osc.frequency.setValueAtTime(high ? 660 : 990, audioCtx.currentTime)
        high = !high
      }
    }, 350)

    setTimeout(() => stopDeviceAlarm(), durationMs)
  } catch {
    // AudioContext might require user gesture in browser
  }
}

export async function stopDeviceAlarm() {
  if (isAndroidNative()) {
    await FamSafeNative.stopAlarm()
    return
  }
  if (sirenInterval) {
    clearInterval(sirenInterval)
    sirenInterval = null
  }
  if (audioCtx) {
    try {
      await audioCtx.close()
    } catch {
      // ignore
    }
    audioCtx = null
  }
}

export async function startChildSentinel(parentName: string) {
  if (isAndroidNative()) {
    await FamSafeNative.startChildSentinelService({ parentName })
  }
}

export async function syncLockPolicyToAndroid(deviceLocked: boolean, lockedAppIds: string[]) {
  if (!isAndroidNative()) return
  const packageMap: Record<string, string> = {
    tiktok: 'com.zhiliaoapp.musically',
    youtube: 'com.google.android.youtube',
    mlbb: 'com.mobile.legends',
    roblox: 'com.roblox.client',
    whatsapp: 'com.whatsapp',
    classroom: 'com.google.android.apps.classroom',
  }
  const lockedPackages = lockedAppIds.map((id) => packageMap[id]).filter(Boolean)
  await FamSafeNative.updateLockPolicy({ deviceLocked, lockedPackages })
}

export async function subscribeSocialNotifications(cb: (event: SocialNotificationEvent) => void) {
  if (!isAndroidNative()) return () => {}
  const handle = await FamSafeNative.addListener('onSocialNotification', cb)
  return () => {
    handle.remove()
  }
}
