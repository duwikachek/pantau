import React from 'react'
import { useApp } from '../../context/AppContext'
import { TacticalRadarMap } from '../../components/TacticalRadarMap'

export const LocationView: React.FC = () => {
  const {
    selectedChild,
    isSyncingGps,
    triggerGpsSync,
    setIsRouteSheetOpen,
    setIsLiveScreenOpen,
    setIsListenAudioOpen,
    isAlarmActive,
    triggerAlarm,
    isDeviceLocked,
    toggleDeviceLock,
  } = useApp()

  const handleLockPhone = () => {
    if (!isDeviceLocked) {
      const confirmed = window.confirm(
        `Kunci HP ${selectedChild.name} sekarang? Panggilan darurat dan tombol SOS akan tetap berfungsi.`
      )
      if (!confirmed) return
    }
    toggleDeviceLock()
  }

  return (
    <div className="flex flex-col w-full relative px-margin gap-space-md pb-28 pt-2 max-w-lg mx-auto">
      {/* Floating Telemetry Header Card */}
      <div className="w-full bg-surface-container-high rounded-2xl p-space-md shadow-xl flex flex-col gap-space-sm relative overflow-hidden border border-surface-container-highest">
        {/* Top Glow Accent Line */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-secondary via-secondary-container to-primary-container"></div>

        <div className="flex items-start justify-between gap-space-sm pt-1">
          <div className="flex items-center gap-space-sm min-w-0">
            <div className="relative flex-shrink-0">
              <img
                src={selectedChild.avatar}
                alt={selectedChild.name}
                className="w-12 h-12 rounded-full object-cover ring-2 ring-secondary/50 shadow-md"
              />
              <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-secondary rounded-full ring-2 ring-surface-container-high flex items-center justify-center">
                <span className="w-1.5 h-1.5 bg-surface-container-lowest rounded-full animate-ping"></span>
              </span>
            </div>

            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-space-xs">
                <h1 className="font-headline-sm text-base text-on-surface font-bold truncate">
                  {selectedChild.name}
                </h1>
                <span className="font-label-sm text-xs text-on-surface-variant">
                  ({selectedChild.age} thn)
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-secondary shadow-[0_0_8px_rgba(1,229,153,0.8)]"></span>
                <span className="font-label-sm text-xs text-secondary font-bold tracking-tight truncate">
                  {selectedChild.geofence}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-secondary/15 px-2.5 py-1 rounded-full flex-shrink-0 border border-secondary/20">
            <span className="material-symbols-outlined text-[14px] text-secondary font-bold">
              verified_user
            </span>
            <span className="font-label-sm text-[10px] text-secondary font-bold uppercase tracking-wider">
              Aman
            </span>
          </div>
        </div>

        {/* Telemetry Micro Metrics Grid */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          <div className="bg-surface-container rounded-xl p-2 flex flex-col items-center justify-center text-center border border-surface-container-high">
            <div className="flex items-center gap-1 text-secondary mb-0.5">
              <span className="material-symbols-outlined text-[16px]">
                {selectedChild.isCharging ? 'battery_charging_80' : 'battery_std'}
              </span>
              <span className="font-mono-metric text-xs font-bold text-on-surface">
                {selectedChild.battery}%
              </span>
            </div>
            <span className="font-body-sm text-[10px] text-on-surface-variant truncate">
              Baterai HP
            </span>
          </div>

          <div className="bg-surface-container rounded-xl p-2 flex flex-col items-center justify-center text-center border border-surface-container-high">
            <div className="flex items-center gap-1 text-tertiary mb-0.5">
              <span className="material-symbols-outlined text-[16px]">radar</span>
              <span className="font-mono-metric text-xs font-bold text-on-surface">
                {selectedChild.gpsAccuracy}
              </span>
            </div>
            <span className="font-body-sm text-[10px] text-on-surface-variant truncate">
              Akurasi GPS
            </span>
          </div>

          <div className="bg-surface-container rounded-xl p-2 flex flex-col items-center justify-center text-center border border-surface-container-high">
            <div className="flex items-center gap-1 text-secondary mb-0.5">
              <span className="material-symbols-outlined text-[16px]">volume_up</span>
              <span className="font-mono-metric text-xs font-bold text-on-surface">
                {selectedChild.soundMode}
              </span>
            </div>
            <span className="font-body-sm text-[10px] text-on-surface-variant truncate">
              Mode Suara
            </span>
          </div>
        </div>

        {/* Update Timestamp Pill */}
        <div className="flex items-center justify-between bg-surface-container-low px-3 py-1.5 rounded-xl border border-surface-container-high text-xs">
          <div className="flex items-center gap-1.5 text-on-surface-variant">
            <span className="material-symbols-outlined text-[14px]">history</span>
            <span>
              Pembaruan: <span className="text-on-surface font-semibold">{selectedChild.lastSync}</span>
            </span>
          </div>
          <span className="font-mono-metric text-[10px] text-secondary font-bold tracking-tight">
            Sync OK
          </span>
        </div>
      </div>

      {/* Interactive Map Canvas Container */}
      <TacticalRadarMap onOpenRouteSheet={() => setIsRouteSheetOpen(true)} />

      {/* Tactical Operational Actions Drawer */}
      <div className="w-full bg-surface-container-high rounded-2xl p-space-md shadow-xl flex flex-col gap-space-sm border border-surface-container-highest">
        <div className="flex items-center justify-between border-b border-surface-container/60 pb-2">
          <span className="font-label-sm text-xs font-bold text-on-surface tracking-wider uppercase flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[16px] text-primary">sensors</span>
            Kontrol Telemetri & Keamanan
          </span>
          <span className="font-mono-metric text-[10px] text-secondary">
            Respons: ~1.2 dtk
          </span>
        </div>

        {/* Big On-Demand Refresh Button */}
        <button
          type="button"
          onClick={triggerGpsSync}
          disabled={isSyncingGps}
          className="w-full bg-gradient-to-r from-secondary/20 to-secondary-container/20 hover:from-secondary/30 hover:to-secondary-container/30 border border-secondary/40 text-secondary py-3 px-4 rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all shadow-[0_0_16px_rgba(1,229,153,0.15)] focus:outline-none"
        >
          <span className={`material-symbols-outlined text-[20px] ${isSyncingGps ? 'animate-spin' : ''}`}>
            {isSyncingGps ? 'sync' : 'bolt'}
          </span>
          <span className="font-label-md text-sm font-bold">
            {isSyncingGps ? 'Menghubungkan GPS Satelit...' : 'Cari Sekarang (On-Demand Update)'}
          </span>
        </button>

        {/* 4-Grid Tactical Control Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          {/* Action 1: Dengar Sekitar */}
          <button
            type="button"
            onClick={() => setIsListenAudioOpen(true)}
            className="bg-surface-container hover:bg-surface-bright border border-surface-container-highest text-on-surface py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-[18px] text-secondary">mic</span>
            <span className="font-label-md text-xs font-semibold truncate">
              Dengar Sekitar
            </span>
          </button>

          {/* Action 2: Kunci HP Sementara */}
          <button
            type="button"
            onClick={handleLockPhone}
            className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all border ${
              isDeviceLocked
                ? 'bg-tertiary/20 border-tertiary text-tertiary shadow-[0_0_12px_rgba(255,186,32,0.35)]'
                : 'bg-surface-container hover:bg-surface-bright border-surface-container-highest text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[18px] text-tertiary">
              {isDeviceLocked ? 'lock' : 'lock_clock'}
            </span>
            <span className="font-label-md text-xs font-semibold truncate">
              {isDeviceLocked ? 'Buka Kunci HP' : 'Kunci HP Sementara'}
            </span>
          </button>

          {/* Action 3: Minta Izin Layar */}
          <button
            type="button"
            onClick={() => setIsLiveScreenOpen(true)}
            className="bg-surface-container hover:bg-surface-bright border border-surface-container-highest text-on-surface py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-[18px] text-primary">screen_share</span>
            <span className="font-label-md text-xs font-semibold truncate">
              Minta Izin Layar
            </span>
          </button>

          {/* Action 4: Bunyikan Alarm */}
          <button
            type="button"
            onClick={triggerAlarm}
            className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all border ${
              isAlarmActive
                ? 'bg-primary-container text-white border-primary animate-pulse shadow-[0_0_20px_rgba(255,82,99,0.7)]'
                : 'bg-error-container/30 hover:bg-error-container/50 text-error border-error-container/40'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">ring_volume</span>
            <span className="font-label-md text-xs font-bold truncate">
              {isAlarmActive ? 'Alarm Berbunyi...' : 'Bunyikan Alarm'}
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}

