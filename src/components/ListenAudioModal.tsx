import React, { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext'

interface ListenAudioModalProps {
  isOpen: boolean
  onClose: () => void
}

export const ListenAudioModal: React.FC<ListenAudioModalProps> = ({ isOpen, onClose }) => {
  const { selectedChild, showToast } = useApp()
  const [secondsRemaining, setSecondsRemaining] = useState(120) // 2 minutes limit
  const [isRecordingLocally, setIsRecordingLocally] = useState(false)

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isOpen) {
      setSecondsRemaining(120)
      interval = setInterval(() => {
        setSecondsRemaining(prev => {
          if (prev <= 1) {
            clearInterval(interval)
            onClose()
            showToast('Sesi dengar suara 2 menit telah selesai.')
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m}:${s < 10 ? '0' : ''}${s}`
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-surface-container-low rounded-3xl border border-surface-container-high shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 bg-surface-container flex items-center justify-between border-b border-surface-container-high">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary text-[20px] animate-pulse">
              mic
            </span>
            <span className="font-label-md text-sm font-bold text-on-surface">
              Dengar Suara Sekitar
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-container-high text-on-surface-variant hover:text-on-surface flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Visualizer Area */}
        <div className="p-6 flex flex-col items-center text-center space-y-4">
          <div className="relative w-28 h-28 rounded-full bg-surface-container flex items-center justify-center border-2 border-secondary/40 shadow-[0_0_24px_rgba(1,229,153,0.3)]">
            <div className="absolute inset-2 rounded-full border border-secondary/20 animate-ping pointer-events-none"></div>
            <span className="material-symbols-outlined text-[48px] text-secondary">
              graphic_eq
            </span>
          </div>

          <div>
            <div className="font-headline-sm text-base font-bold text-on-surface">
              Terhubung ke HP {selectedChild.name}
            </div>
            <div className="font-mono-metric text-lg font-bold text-secondary mt-1">
              {formatTime(secondsRemaining)} tersisa
            </div>
          </div>

          {/* Animated Audio Frequency Bars */}
          <div className="flex items-center justify-center gap-1.5 h-12 w-full px-4">
            {[40, 75, 30, 90, 60, 100, 45, 80, 50, 95, 65, 35].map((height, i) => (
              <div
                key={i}
                className="w-1.5 bg-gradient-to-t from-secondary to-primary-container rounded-full animate-pulse"
                style={{
                  height: `${height}%`,
                  animationDelay: `${i * 0.1}s`,
                  animationDuration: '0.8s',
                }}
              />
            ))}
          </div>

          {/* Privacy Note Badge */}
          <div className="p-2.5 rounded-xl bg-surface-container text-left text-xs text-on-surface-variant space-y-1">
            <div className="font-semibold text-secondary flex items-center gap-1 text-[11px]">
              <span className="material-symbols-outlined text-[14px]">verified_user</span>
              <span>Transparansi Kepatuhan (PRD FR-6)</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Indikator mikrofon aktif menyala di HP anak dan sesi tercatat otomatis di Log Transparansi anak.
            </p>
          </div>

          {/* Local Record Switch */}
          <div className="w-full flex items-center justify-between p-2 rounded-xl bg-surface-container-lowest border border-surface-container-high">
            <span className="text-xs text-on-surface font-medium">
              Simpan Rekaman Lokal di HP Orang Tua
            </span>
            <button
              type="button"
              onClick={() => {
                setIsRecordingLocally(!isRecordingLocally)
                showToast(
                  !isRecordingLocally
                    ? 'Rekaman audio lokal diaktifkan (tersimpan di HP ini saja).'
                    : 'Rekaman lokal dimatikan.'
                )
              }}
              className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                isRecordingLocally ? 'bg-primary-container' : 'bg-surface-container-high'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  isRecordingLocally ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-surface-container border-t border-surface-container-high">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-surface-container-highest hover:bg-surface-bright text-on-surface font-label-md text-sm font-semibold transition-all"
          >
            Selesai / Tutup Audio
          </button>
        </div>
      </div>
    </div>
  )
}

