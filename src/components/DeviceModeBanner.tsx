import React from 'react'
import { useApp } from '../context/AppContext'

export const DeviceModeBanner: React.FC = () => {
  const { deviceMode, setDeviceMode, isSosActive, cancelSos, socketStatus } = useApp()

  return (
    <div className="w-full bg-surface-container-lowest border-b border-surface-container-high px-3 py-2 flex items-center justify-between z-40 text-xs">
      <div className="flex items-center gap-2 min-w-0">
        <span
          className={`w-2 h-2 rounded-full flex-shrink-0 ${
            socketStatus === 'connected'
              ? 'bg-secondary animate-pulse'
              : socketStatus === 'connecting'
              ? 'bg-tertiary animate-ping'
              : 'bg-error'
          }`}
        ></span>
        <span className="font-label-sm text-[10px] text-on-surface-variant font-bold uppercase tracking-wider truncate">
          {socketStatus === 'connected'
            ? 'Server Live'
            : socketStatus === 'connecting'
            ? 'Menghubungkan...'
            : 'Mode Lokal'}
        </span>
      </div>

      <div className="flex items-center gap-1 bg-surface-container p-0.5 rounded-lg border border-surface-container-high">
        <button
          type="button"
          onClick={() => setDeviceMode('parent')}
          className={`px-2.5 py-1 rounded-md font-label-sm text-[11px] flex items-center gap-1 transition-all ${
            deviceMode === 'parent'
              ? 'bg-primary-container text-white font-bold shadow-[0_0_10px_rgba(255,82,99,0.4)]'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[14px]">shield</span>
          <span>HP Orang Tua</span>
        </button>

        <button
          type="button"
          onClick={() => setDeviceMode('child')}
          className={`px-2.5 py-1 rounded-md font-label-sm text-[11px] flex items-center gap-1 transition-all ${
            deviceMode === 'child'
              ? 'bg-secondary text-surface-container-lowest font-bold shadow-[0_0_10px_rgba(1,229,153,0.4)]'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[14px]">smart_toy</span>
          <span>HP Anak</span>
        </button>
      </div>

      {isSosActive && (
        <button
          onClick={cancelSos}
          className="ml-2 px-2 py-0.5 rounded bg-error text-on-error font-mono-metric text-[10px] font-bold animate-pulse"
        >
          Reset SOS
        </button>
      )}
    </div>
  )
}
