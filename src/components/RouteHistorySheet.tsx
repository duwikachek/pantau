import React, { useState } from 'react'
import { useApp } from '../context/AppContext'

interface RouteHistorySheetProps {
  isOpen: boolean
  onClose: () => void
}

export const RouteHistorySheet: React.FC<RouteHistorySheetProps> = ({ isOpen, onClose }) => {
  const { routeStops, showToast } = useApp()
  const [isPlayingSimulation, setIsPlayingSimulation] = useState(false)
  const [activeStepIndex, setActiveStepIndex] = useState<number | null>(null)

  if (!isOpen) return null

  const handleStartSimulation = () => {
    setIsPlayingSimulation(true)
    showToast('Memutar ulang simulasi pergerakan GPS rute hari ini...')
    let step = 0
    setActiveStepIndex(0)
    const interval = setInterval(() => {
      step++
      if (step < routeStops.length) {
        setActiveStepIndex(step)
      } else {
        clearInterval(interval)
        setIsPlayingSimulation(false)
        setActiveStepIndex(null)
        showToast('✓ Simulasi rute selesai.')
      }
    }, 1500)
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/60 backdrop-blur-sm transition-all duration-300">
      {/* Backdrop tap to close */}
      <div className="flex-1" onClick={onClose} />

      {/* Sheet Content Container */}
      <div className="w-full max-w-lg mx-auto bg-surface-container-low rounded-t-3xl shadow-[0_-8px_32px_rgba(0,0,0,0.8)] border-t border-surface-container-high flex flex-col max-h-[88vh] overflow-hidden animate-in slide-in-from-bottom duration-300">
        {/* Top Grab Handle */}
        <div className="w-full pt-3 pb-1 flex flex-col items-center justify-center cursor-grab">
          <div className="w-12 h-1.5 rounded-full bg-surface-bright"></div>
        </div>

        {/* Header */}
        <div className="px-margin pt-2 pb-3 flex items-start justify-between border-b border-surface-container-high/40">
          <div className="flex flex-col min-w-0 pr-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[22px]">route</span>
              <h2 className="font-headline-md text-headline-md text-on-surface font-bold tracking-tight truncate">
                Riwayat Rute & Perhentian
              </h2>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-surface-container text-on-surface-variant text-xs">
                <span className="material-symbols-outlined text-[14px] text-tertiary">calendar_today</span>
                <span>Hari ini, 11 Nov 2026</span>
              </span>
              <span className="font-mono-metric text-[11px] text-secondary px-2 py-0.5 rounded-full bg-secondary/10 flex items-center gap-1 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-ping"></span>
                Live Telemetri
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup sheet"
            className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-bright transition-all flex-shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto px-margin py-4 space-y-4 no-scrollbar">
          {/* Quick Stats Bento Grid (4 Columns) */}
          <div className="grid grid-cols-4 gap-2 bg-surface-container-lowest p-3 rounded-2xl border border-surface-container-high">
            <div className="flex flex-col items-center text-center p-1.5 rounded-xl bg-surface-container-low/80">
              <span className="material-symbols-outlined text-[18px] text-primary mb-0.5">straighten</span>
              <span className="font-mono-metric text-[15px] font-bold text-on-surface leading-tight">
                8.4<span className="text-[10px] font-normal text-on-surface-variant ml-0.5">km</span>
              </span>
              <span className="font-label-sm text-[10px] text-on-surface-variant mt-0.5">Total Jarak</span>
            </div>

            <div className="flex flex-col items-center text-center p-1.5 rounded-xl bg-surface-container-low/80">
              <span className="material-symbols-outlined text-[18px] text-tertiary mb-0.5">timelapse</span>
              <span className="font-mono-metric text-[15px] font-bold text-on-surface leading-tight">
                5j 20m
              </span>
              <span className="font-label-sm text-[10px] text-on-surface-variant mt-0.5">Di Luar</span>
            </div>

            <div className="flex flex-col items-center text-center p-1.5 rounded-xl bg-surface-container-low/80">
              <span className="material-symbols-outlined text-[18px] text-secondary mb-0.5">location_on</span>
              <span className="font-mono-metric text-[15px] font-bold text-on-surface leading-tight">
                4 <span className="text-[10px] font-normal text-on-surface-variant">Titik</span>
              </span>
              <span className="font-label-sm text-[10px] text-on-surface-variant mt-0.5">Perhentian</span>
            </div>

            <div className="flex flex-col items-center text-center p-1.5 rounded-xl bg-surface-container-low/80">
              <span className="material-symbols-outlined text-[18px] text-primary-container mb-0.5">timer_pause</span>
              <span className="font-mono-metric text-[15px] font-bold text-on-surface leading-tight">
                3j 45m
              </span>
              <span className="font-label-sm text-[10px] text-on-surface-variant mt-0.5">Waktu Diam</span>
            </div>
          </div>

          {/* Timeline Section */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <span className="font-label-sm text-xs uppercase tracking-wider text-on-surface-variant font-bold">
                Timeline Perhentian
              </span>
              <button
                type="button"
                onClick={handleStartSimulation}
                disabled={isPlayingSimulation}
                className="text-xs text-secondary hover:text-white flex items-center gap-1 font-semibold transition-colors"
              >
                <span className={`material-symbols-outlined text-[15px] ${isPlayingSimulation ? 'animate-spin' : ''}`}>
                  play_circle
                </span>
                <span>{isPlayingSimulation ? 'Memutar...' : 'Putar Jalur GPS'}</span>
              </button>
            </div>

            <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-surface-container-highest">
              {routeStops.map((stop, index) => {
                const isActive = activeStepIndex === index
                return (
                  <div
                    key={stop.id}
                    className={`relative flex flex-col p-3 rounded-xl transition-all duration-300 ${
                      isActive
                        ? 'bg-secondary/10 border border-secondary shadow-[0_0_16px_rgba(1,229,153,0.3)]'
                        : 'bg-surface-container hover:bg-surface-container-high border border-surface-container-high'
                    }`}
                  >
                    {/* Step Icon Node */}
                    <div
                      className={`absolute -left-[27px] top-3.5 w-5 h-5 rounded-full flex items-center justify-center ring-2 ring-surface ${
                        isActive
                          ? 'bg-secondary text-surface-container-lowest animate-bounce'
                          : index === routeStops.length - 1
                          ? 'bg-secondary text-surface-container-lowest'
                          : 'bg-surface-container-highest text-on-surface'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[12px] font-bold">
                        {index === routeStops.length - 1 ? 'place' : 'trip_origin'}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-col min-w-0">
                        <span className="font-headline-sm text-sm font-bold text-on-surface truncate">
                          {stop.locationName}
                        </span>
                        <span className="font-body-sm text-[11px] text-on-surface-variant line-clamp-1 mt-0.5">
                          {stop.address}
                        </span>
                      </div>

                      <span className="px-2 py-0.5 rounded-full bg-secondary/15 text-secondary font-mono-metric text-[10px] font-bold whitespace-nowrap">
                        {stop.duration}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-surface-container-lowest text-xs text-on-surface-variant font-mono-metric">
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[14px] text-tertiary">schedule</span>
                        <span>
                          {stop.timeArrival} - {stop.timeDeparture}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 text-[11px]">
                        <span className="material-symbols-outlined text-[13px] text-secondary">battery_std</span>
                        <span>{stop.batteryRemaining}%</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-margin border-t border-surface-container-high bg-surface-container-low pb-safe flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-surface-container text-on-surface font-label-md text-sm font-semibold hover:bg-surface-bright transition-all"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => showToast('Log rute 30 hari telah diunduh.')}
            className="flex-1 py-2.5 rounded-xl bg-primary-container text-white font-label-md text-sm font-bold shadow-[0_0_12px_rgba(255,82,99,0.3)] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Ekspor Rute</span>
          </button>
        </div>
      </div>
    </div>
  )
}

