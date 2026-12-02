import React, { useState, useEffect } from 'react'
import { useApp } from '../../context/AppContext'

interface ChildSosModalProps {
  isOpen: boolean
  onClose: () => void
}

export const ChildSosModal: React.FC<ChildSosModalProps> = ({ isOpen, onClose }) => {
  const { triggerSos, cancelSos, isSosActive, showToast } = useApp()
  const [countdown, setCountdown] = useState(3)
  const [isBeaconActive, setIsBeaconActive] = useState(false)

  useEffect(() => {
    let timer: NodeJS.Timeout
    if (isOpen && countdown > 0 && !isBeaconActive) {
      timer = setTimeout(() => {
        setCountdown(prev => prev - 1)
      }, 1000)
    } else if (isOpen && countdown === 0 && !isBeaconActive) {
      setIsBeaconActive(true)
      triggerSos(true)
    }
    return () => clearTimeout(timer)
  }, [isOpen, countdown, isBeaconActive, triggerSos])

  if (!isOpen) return null

  const handleCancel = () => {
    cancelSos()
    setIsBeaconActive(false)
    setCountdown(3)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-surface-container-low rounded-3xl border-2 border-primary-container shadow-[0_0_40px_rgba(255,82,99,0.5)] overflow-hidden flex flex-col text-center p-6 space-y-4">
        {/* Animated Beacon Circle */}
        <div className="relative mx-auto w-24 h-24 rounded-full bg-primary-container/20 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-primary-container animate-ping"></div>
          <span className="material-symbols-outlined text-[48px] text-primary-container">
            fmd_bad
          </span>
        </div>

        {!isBeaconActive ? (
          <div className="space-y-2">
            <h2 className="font-headline-lg text-xl font-extrabold text-white">
              Mengaktifkan SOS dalam {countdown} detik...
            </h2>
            <p className="text-xs text-on-surface-variant">
              Jika salah pencet, sentuh tombol batal di bawah segera.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <h2 className="font-headline-lg text-xl font-extrabold text-primary-container animate-pulse">
              🚨 Sinyal Darurat Disiarkan!
            </h2>
            <p className="text-xs text-white leading-relaxed">
              Lokasi koordinat GPS Anda telah dikirim langsung ke HP Ibu Rina & Ayah. Kanal audio darurat satu arah sedang aktif.
            </p>

            <div className="p-3 rounded-2xl bg-surface-container-lowest border border-primary-container/30 text-xs font-mono-metric space-y-1 text-left">
              <div className="text-secondary font-bold">Koordinat: -6.1969, 106.8324</div>
              <div className="text-on-surface-variant">Akurasi GPS: ±4 meter</div>
              <div className="text-tertiary">Sirine HP: Berbunyi</div>
            </div>
          </div>
        )}

        <div className="pt-2 flex flex-col gap-2">
          {isBeaconActive && (
            <a
              href="tel:112"
              className="w-full py-3 rounded-xl bg-primary-container text-white font-label-md text-sm font-bold shadow-lg flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">call</span>
              <span>Hubungi Polisi / Layanan Darurat (112)</span>
            </a>
          )}

          <button
            type="button"
            onClick={handleCancel}
            className="w-full py-2.5 rounded-xl bg-surface-container-high hover:bg-surface-bright text-on-surface font-label-md text-sm font-semibold transition-all"
          >
            {isBeaconActive ? 'Matikan Sinyal Darurat' : 'Batalkan (Salah Pencet)'}
          </button>
        </div>
      </div>
    </div>
  )
}

