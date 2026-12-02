import React, { useState } from 'react'
import { useApp } from '../../context/AppContext'

interface ChildRequestTimeModalProps {
  isOpen: boolean
  onClose: () => void
}

export const ChildRequestTimeModal: React.FC<ChildRequestTimeModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { appUsageList, createChildRequest, showToast } = useApp()
  const [selectedApp, setSelectedApp] = useState('Google Classroom')
  const [selectedMinutes, setSelectedMinutes] = useState(30)
  const [reason, setReason] = useState('')

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!reason.trim()) {
      showToast('Harap tuliskan alasan singkat untuk Ibu.')
      return
    }
    createChildRequest(selectedApp, selectedMinutes, reason.trim())
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-surface-container-low rounded-3xl border border-surface-container-high shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 bg-surface-container flex items-center justify-between border-b border-surface-container-high">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary text-[20px]">
              more_time
            </span>
            <span className="font-label-md text-sm font-bold text-on-surface">
              Minta Tambahan Waktu
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-container-high text-on-surface-variant hover:text-on-surface flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">
              Pilih Aplikasi
            </label>
            <select
              value={selectedApp}
              onChange={e => setSelectedApp(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-surface-container border border-surface-container-highest text-sm text-on-surface focus:outline-none focus:border-secondary"
            >
              {appUsageList.map(app => (
                <option key={app.id} value={app.name} className="bg-surface-container">
                  {app.name} ({app.usedMinutes}m terpakai)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">
              Berapa Menit?
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[15, 30, 60].map(mins => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setSelectedMinutes(mins)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                    selectedMinutes === mins
                      ? 'bg-secondary text-surface-container-lowest border-secondary shadow-[0_0_12px_rgba(1,229,153,0.4)]'
                      : 'bg-surface-container text-on-surface border-surface-container-highest hover:bg-surface-bright'
                  }`}
                >
                  +{mins} Menit
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">
              Alasan untuk Ibu / Orang Tua
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder="Contoh: Ada tugas PR Matematika kelompok yang harus dikumpulkan sore ini..."
              className="w-full px-3 py-2.5 rounded-xl bg-surface-container border border-surface-container-highest text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-secondary resize-none"
            />
          </div>

          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-surface-container text-on-surface-variant hover:text-on-surface font-label-md text-xs font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-secondary text-surface-container-lowest font-label-md text-xs font-bold shadow-[0_0_12px_rgba(1,229,153,0.3)] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px]">send</span>
              <span>Kirim ke Orang Tua</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

