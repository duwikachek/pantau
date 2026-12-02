import React, { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext'

interface LiveScreenModalProps {
  isOpen: boolean
  onClose: () => void
}

export const LiveScreenModal: React.FC<LiveScreenModalProps> = ({ isOpen, onClose }) => {
  const { selectedChild, showToast } = useApp()
  const [secondsRemaining, setSecondsRemaining] = useState(600) // 10 minutes
  const [sessionActive, setSessionActive] = useState(false)
  const [childAccepted, setChildAccepted] = useState(false)

  useEffect(() => {
    let timer: NodeJS.Timeout
    if (isOpen) {
      setSecondsRemaining(600)
      setSessionActive(false)
      setChildAccepted(false)

      // Simulate child consent approval prompt (MediaProjection API dialog)
      const consentTimeout = setTimeout(() => {
        setChildAccepted(true)
        setSessionActive(true)
        showToast(`✓ ${selectedChild.name} menyetujui sesi berbagi layar.`)
      }, 1800)

      return () => clearTimeout(consentTimeout)
    }
  }, [isOpen, selectedChild.name])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (sessionActive && secondsRemaining > 0) {
      interval = setInterval(() => {
        setSecondsRemaining(prev => prev - 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [sessionActive, secondsRemaining])

  if (!isOpen) return null

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m}:${s < 10 ? '0' : ''}${s}`
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-surface-container-low rounded-3xl border border-surface-container-high shadow-2xl overflow-hidden flex flex-col">
        {/* Top Header */}
        <div className="p-4 bg-surface-container flex items-center justify-between border-b border-surface-container-high">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-primary-container animate-ping"></span>
            <span className="font-label-md text-sm font-bold text-on-surface">
              Live Screen Sentinel (WebRTC)
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-container-high text-on-surface-variant hover:text-on-surface flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Stream Simulation Frame */}
        <div className="p-4 flex flex-col items-center">
          {!childAccepted ? (
            <div className="py-12 flex flex-col items-center text-center space-y-3">
              <span className="material-symbols-outlined text-[44px] text-primary animate-spin">
                sync
              </span>
              <div className="font-headline-sm text-sm font-bold text-on-surface">
                Menunggu Persetujuan {selectedChild.name}...
              </div>
              <p className="text-xs text-on-surface-variant max-w-xs">
                Sesuai kebijakan Google Play, dialog MediaProjection muncul di HP anak untuk konfirmasi berbagi layar.
              </p>
            </div>
          ) : (
            <div className="w-full space-y-3">
              {/* Phone Frame Simulator */}
              <div className="relative w-full h-80 rounded-2xl bg-surface-container-lowest border-2 border-surface-container-highest overflow-hidden flex flex-col shadow-inner">
                {/* Red Banner Mandatory Indicator (PRD FR-4.2) */}
                <div className="w-full bg-error-container/90 px-3 py-1 text-center flex items-center justify-between z-10 text-[11px] font-bold text-on-error-container">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-error animate-ping"></span>
                    <span>Layar dibagikan ke Ibu</span>
                  </span>
                  <span className="font-mono-metric">{formatTime(secondsRemaining)}</span>
                </div>

                {/* Simulated Screen Content: Google Classroom / Study App */}
                <div className="flex-1 bg-gradient-to-b from-[#1E293B] to-[#0F172A] p-3 flex flex-col justify-between text-white select-none">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Google Classroom</span>
                      <span>14:32</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700">
                      <div className="text-xs font-semibold text-emerald-400">
                        Matematika Kelas 5B
                      </div>
                      <div className="text-[11px] text-slate-300 mt-0.5">
                        Tugas Pecahan Desimal Bab 3 - Menunggu Pengumpulan
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
                      <div className="text-xs font-semibold text-blue-400">
                        Bahasa Indonesia
                      </div>
                      <div className="text-[11px] text-slate-300 mt-0.5">
                        Membaca Cerita Rakyat Bab 4
                      </div>
                    </div>
                  </div>

                  <div className="p-2 rounded-lg bg-surface/90 backdrop-blur-sm text-center text-[10px] text-slate-400">
                    Sesi P2P Terenkripsi TLS 1.3 • Latensi 0.8s
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-between text-xs text-on-surface-variant font-mono-metric px-1">
                <span>FPS: 30 / 1080p</span>
                <span className="text-secondary font-semibold">WebRTC Aman</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-surface-container border-t border-surface-container-high flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-error-container/40 text-error hover:bg-error-container/60 font-label-md text-sm font-bold transition-all"
          >
            Hentikan Sesi Layar
          </button>
        </div>
      </div>
    </div>
  )
}

