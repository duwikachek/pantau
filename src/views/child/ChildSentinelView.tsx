import React, { useState, useEffect } from 'react'
import { useApp } from '../../context/AppContext'
import { ChildSosModal } from './ChildSosModal'
import { ChildRequestTimeModal } from './ChildRequestTimeModal'
import {
  getNativePermissions,
  openNativePermissionSettings,
  isAndroidNative,
  PermissionStatusResult,
} from '../../services/nativeBridge'

export const ChildSentinelView: React.FC = () => {
  const {
    selectedChild,
    transparencyLogs,
    isDeviceLocked,
    pendingLiveScreenPrompt,
    respondLiveScreenPrompt,
    isChildPaired,
    pairChildWithCode,
    serverUrl,
    updateServerUrl,
    simulateSocialMessageCheck,
    showToast,
  } = useApp()

  const [isSosModalOpen, setIsSosModalOpen] = useState(false)
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false)
  const [showPairingForm, setShowPairingForm] = useState(!isChildPaired)
  const [pairCodeInput, setPairCodeInput] = useState('')
  const [childNameInput, setChildNameInput] = useState(selectedChild.name)
  const [childAgeInput, setChildAgeInput] = useState(String(selectedChild.age))
  const [serverInput, setServerInput] = useState(serverUrl)
  const [isPairingLoading, setIsPairingLoading] = useState(false)
  const [permissions, setPermissions] = useState<PermissionStatusResult>({
    location: true,
    usageStats: true,
    overlay: true,
    notificationListener: true,
  })
  const [testMessageText, setTestMessageText] = useState('')

  useEffect(() => {
    getNativePermissions().then(setPermissions)
  }, [])

  const formatHoursMins = (minutes: number) => {
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    return `${h}j ${m > 0 ? `${m}m` : ''}`
  }

  const handleJoinPairing = async (e: React.FormEvent) => {
    e.preventDefault()
    if (pairCodeInput.trim().length !== 6) {
      showToast('Masukkan 6 digit kode pairing dari HP Orang Tua.')
      return
    }
    setIsPairingLoading(true)
    try {
      await pairChildWithCode(
        pairCodeInput.trim(),
        childNameInput.trim() || 'Dimas Aditya',
        Number(childAgeInput) || 11
      )
      setShowPairingForm(false)
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menghubungkan ke server.')
    } finally {
      setIsPairingLoading(false)
    }
  }

  return (
    <div className="flex flex-col w-full px-margin pb-28 pt-2 max-w-lg mx-auto gap-space-md">
      {/* Remote Device Lock Overlay (When Parent locks child's phone) */}
      {isDeviceLocked && (
        <div className="fixed inset-0 z-50 bg-surface/95 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center space-y-5">
          <div className="w-20 h-20 rounded-full bg-tertiary/20 border-2 border-tertiary flex items-center justify-center text-tertiary shadow-[0_0_30px_rgba(255,186,32,0.4)]">
            <span className="material-symbols-outlined text-[42px]">lock_clock</span>
          </div>
          <div className="space-y-2 max-w-xs">
            <h2 className="font-headline-lg text-xl font-extrabold text-on-surface">
              HP Dikunci Sementara
            </h2>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Orang tua sedang mengaktifkan mode istirahat / belajar. Aplikasi hiburan dikunci sementara, namun panggilan darurat dan tombol SOS tetap aktif.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsSosModalOpen(true)}
            className="w-full max-w-xs py-3.5 px-4 rounded-2xl bg-primary-container text-white font-label-md text-sm font-bold shadow-[0_0_20px_rgba(255,82,99,0.5)] flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[20px]">emergency</span>
            <span>Tombol SOS Darurat</span>
          </button>
        </div>
      )}

      {/* Live Screen Consent Dialog (MediaProjection PRD FR-4.1) */}
      {pendingLiveScreenPrompt && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-surface-container-low rounded-3xl border border-primary-container/50 p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-container/20 text-primary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">screen_share</span>
              </div>
              <div>
                <h3 className="font-headline-sm text-sm font-bold text-on-surface">
                  Permintaan Lihat Layar
                </h3>
                <p className="text-[11px] text-on-surface-variant">
                  Dari Ibu Rina (Aplikasi Orang Tua)
                </p>
              </div>
            </div>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Ibu meminta izin untuk melihat layar HP kamu selama 10 menit. Kamu dapat menghentikan sesi ini kapan saja.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => respondLiveScreenPrompt(false)}
                className="flex-1 py-2.5 rounded-xl bg-surface-container text-on-surface-variant text-xs font-bold"
              >
                Tolak
              </button>
              <button
                type="button"
                onClick={() => respondLiveScreenPrompt(true)}
                className="flex-1 py-2.5 rounded-xl bg-secondary text-surface-container-lowest text-xs font-bold"
              >
                Izinkan Layar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Permanent Persistent Android Notification Banner (PRD FR-1.7) */}
      <div className="w-full bg-surface-container-high rounded-2xl p-3 border border-secondary/40 shadow-lg flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-secondary/20 flex items-center justify-center text-secondary">
            <span className="material-symbols-outlined text-[18px]">security</span>
          </div>
          <div className="flex flex-col">
            <span className="font-label-sm text-xs font-bold text-on-surface">
              Perangkat Ini Dipantau Oleh Orang Tua
            </span>
            <span className="text-[11px] text-secondary font-mono-metric">
              Terhubung dengan Ibu Rina • Notifikasi Permanen
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowPairingForm(!showPairingForm)}
          className="px-2 py-1 rounded-lg bg-surface-container text-[10px] font-bold text-on-surface-variant hover:text-on-surface border border-surface-container-highest"
        >
          {showPairingForm ? 'Tutup' : 'Pairing'}
        </button>
      </div>

      {/* Real Pairing Form (Connect Child Phone to Parent via 6-Digit Code) */}
      {showPairingForm && (
        <form
          onSubmit={handleJoinPairing}
          className="p-space-md rounded-2xl bg-surface-container-lowest border border-secondary/40 space-y-3 shadow-xl"
        >
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-xs font-bold text-secondary uppercase tracking-wider">
              Hubungkan ke HP Orang Tua
            </span>
            <span className="text-[10px] font-mono-metric text-on-surface-variant">
              {isChildPaired ? 'Sudah Terhubung' : 'Belum Terhubung'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              value={childNameInput}
              onChange={(e) => setChildNameInput(e.target.value)}
              placeholder="Nama Anak"
              className="col-span-2 px-3 py-2 rounded-xl bg-surface-container border border-surface-container-highest text-xs text-on-surface focus:outline-none focus:border-secondary"
            />
            <input
              type="number"
              value={childAgeInput}
              onChange={(e) => setChildAgeInput(e.target.value)}
              placeholder="Usia"
              className="px-3 py-2 rounded-xl bg-surface-container border border-surface-container-highest text-xs text-on-surface focus:outline-none focus:border-secondary"
            />
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              maxLength={6}
              value={pairCodeInput}
              onChange={(e) => setPairCodeInput(e.target.value.replace(/\D/g, ''))}
              placeholder="Kode 6 Digit (misal: 748291)"
              className="flex-1 px-3 py-2 rounded-xl bg-surface-container border border-surface-container-highest text-sm font-mono-metric tracking-widest text-on-surface focus:outline-none focus:border-secondary"
            />
            <button
              type="submit"
              disabled={isPairingLoading}
              className="px-4 py-2 rounded-xl bg-secondary text-surface-container-lowest font-label-sm text-xs font-bold hover:brightness-110 active:scale-95 transition-all"
            >
              {isPairingLoading ? 'Proses...' : 'Hubungkan'}
            </button>
          </div>

          <div className="flex gap-2 pt-1">
            <input
              type="text"
              value={serverInput}
              onChange={(e) => setServerInput(e.target.value)}
              placeholder="URL Server (http://192.168.x.x:4000)"
              className="flex-1 px-2.5 py-1.5 rounded-lg bg-surface-container border border-surface-container-highest text-[11px] font-mono-metric text-on-surface-variant"
            />
            <button
              type="button"
              onClick={() => updateServerUrl(serverInput)}
              className="px-2.5 py-1.5 rounded-lg bg-surface-container-high text-[11px] font-bold text-on-surface"
            >
              Set Server
            </button>
          </div>
        </form>
      )}

      {/* Hero Card: Dimas Status */}
      <div className="relative overflow-hidden rounded-2xl bg-surface-container-low p-space-md border border-surface-container-high shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={selectedChild.avatar}
              alt={selectedChild.name}
              className="w-12 h-12 rounded-full object-cover ring-2 ring-secondary/50 shadow"
            />
            <div>
              <h2 className="font-headline-sm text-base font-bold text-on-surface">
                Halo, {selectedChild.name}!
              </h2>
              <div className="text-xs text-on-surface-variant flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
                <span className="text-secondary font-semibold">Semua Sistem Terlindungi</span>
              </div>
            </div>
          </div>

          <div className="px-2.5 py-1 rounded-xl bg-surface-container text-right">
            <div className="text-[10px] text-on-surface-variant">Baterai HP</div>
            <div className="font-mono-metric text-xs font-bold text-secondary">
              {selectedChild.battery}%
            </div>
          </div>
        </div>

        {/* Big Tactile SOS Emergency Button (PRD FR-8.3) */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setIsSosModalOpen(true)}
            className="w-full py-4 px-4 rounded-2xl bg-gradient-to-r from-primary-container via-red-600 to-primary-container text-white font-headline-sm text-sm font-extrabold uppercase tracking-wider shadow-[0_0_24px_rgba(255,82,99,0.5)] active:scale-95 transition-all flex items-center justify-center gap-2 border border-primary-fixed/30"
          >
            <span className="material-symbols-outlined text-[24px] animate-pulse">emergency</span>
            <span>Saya Merasa Tidak Aman (SOS Darurat)</span>
          </button>
          <p className="text-center text-[11px] text-on-surface-variant mt-1.5">
            Tekan jika kamu dalam bahaya. Lokasi & suara darurat akan langsung dikirim ke orang tua.
          </p>
        </div>
      </div>

      {/* Android Native Permissions Onboarding (PRD FR-1.4) */}
      {isAndroidNative() && (
        <section className="p-3.5 rounded-2xl bg-surface-container-high border border-surface-container-highest space-y-2">
          <div className="text-xs font-bold text-on-surface uppercase tracking-wider">
            Izin Perangkat Android (Wajib untuk Pemantauan Nyata)
          </div>
          {[
            { key: 'usageStats' as const, label: 'Usage Access (Statistik & Blokir Aplikasi)', ok: permissions.usageStats },
            { key: 'overlay' as const, label: 'Display Over Other Apps (Layar Kunci)', ok: permissions.overlay },
            { key: 'notificationListener' as const, label: 'Notification Listener (AI Anti-Bullying)', ok: permissions.notificationListener },
          ].map((p) => (
            <div key={p.key} className="flex items-center justify-between text-xs bg-surface-container p-2 rounded-xl">
              <span className="text-on-surface truncate pr-2">{p.label}</span>
              {p.ok ? (
                <span className="text-secondary font-mono-metric font-bold">Aktif</span>
              ) : (
                <button
                  type="button"
                  onClick={() => openNativePermissionSettings(p.key)}
                  className="px-2.5 py-1 rounded-lg bg-primary-container text-white font-bold text-[11px]"
                >
                  Aktifkan
                </button>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Transparency Section: Apa Yang Sedang Dipantau (PRD FR-8.1) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="font-label-sm text-xs font-bold text-on-surface-variant uppercase tracking-wider flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px] text-secondary">visibility</span>
            Transparansi: Apa yang Sedang Dipantau
          </span>
          <span className="text-[10px] text-secondary font-mono-metric">Terbuka 100%</span>
        </div>

        <div className="space-y-2">
          {/* Card 1: Lokasi */}
          <div className="p-3.5 rounded-2xl bg-surface-container-high border border-surface-container-highest space-y-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[20px]">
                  farsight_digital
                </span>
                <span className="text-xs font-bold text-on-surface">Lokasi GPS Terkini</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-secondary/15 text-secondary text-[10px] font-bold">
                Aktif
              </span>
            </div>
            <p className="text-xs text-on-surface-variant">
              Posisi kamu di <span className="text-on-surface font-semibold">{selectedChild.geofence}</span> dibagikan ke Ibu Rina agar orang tua tahu kamu sudah sampai dengan selamat.
            </p>
          </div>

          {/* Card 2: Screen Time */}
          <div className="p-3.5 rounded-2xl bg-surface-container-high border border-surface-container-highest space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-tertiary text-[20px]">
                  hourglass_top
                </span>
                <span className="text-xs font-bold text-on-surface">Waktu Layar (Screen Time)</span>
              </div>
              <span className="font-mono-metric text-xs text-secondary font-bold">
                Sisa: {formatHoursMins(selectedChild.remainingScreenTimeMinutes)}
              </span>
            </div>
            <p className="text-xs text-on-surface-variant">
              Durasi bermain aplikasi game & sosial dibatasi untuk menjaga kesehatan matamu dan jadwal belajar.
            </p>

            {/* Quick Button: Minta Tambahan Waktu */}
            <button
              type="button"
              onClick={() => setIsRequestModalOpen(true)}
              className="w-full py-2 px-3 rounded-xl bg-surface-container hover:bg-surface-bright border border-surface-container-highest text-xs font-bold text-on-surface flex items-center justify-center gap-1.5 transition-all"
            >
              <span className="material-symbols-outlined text-[16px] text-secondary">more_time</span>
              <span>Minta Tambahan Waktu untuk Tugas / PR</span>
            </button>
          </div>

          {/* Card 3: Cyberbullying Protection + Live On-Device AI Tester */}
          <div className="p-3.5 rounded-2xl bg-surface-container-high border border-surface-container-highest space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-container text-[20px]">
                  security_update_warning
                </span>
                <span className="text-xs font-bold text-on-surface">
                  Perlindungan Anti-Cyberbullying
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-secondary/15 text-secondary text-[10px] font-bold">
                AI On-Device
              </span>
            </div>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              AI lokal di HP ini mendeteksi kata-kata kasar, ancaman, atau pesan mencurigakan dari orang asing agar kamu terhindar dari perundungan online.
            </p>
            <div className="flex gap-1.5 pt-1">
              <input
                type="text"
                value={testMessageText}
                onChange={(e) => setTestMessageText(e.target.value)}
                placeholder="Uji deteksi AI (misal: kamu cupu banget)..."
                className="flex-1 px-2.5 py-1.5 rounded-lg bg-surface-container border border-surface-container-highest text-[11px] text-on-surface focus:outline-none focus:border-secondary"
              />
              <button
                type="button"
                onClick={() => {
                  if (!testMessageText.trim()) return
                  simulateSocialMessageCheck('WhatsApp', testMessageText)
                  setTestMessageText('')
                }}
                className="px-2.5 py-1.5 rounded-lg bg-surface-container-highest text-[11px] font-bold text-secondary hover:bg-surface-bright"
              >
                Uji AI
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Monitoring Transparency Activity Log (PRD FR-8.2) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="font-label-sm text-xs font-bold text-on-surface-variant uppercase tracking-wider flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px] text-tertiary">history</span>
            Log Aktivitas Pemantauan
          </span>
          <span className="text-[10px] text-on-surface-variant font-mono-metric">
            {transparencyLogs.length} Catatan
          </span>
        </div>

        <div className="space-y-1.5">
          {transparencyLogs.map(log => (
            <div
              key={log.id}
              className="p-3 rounded-xl bg-surface-container-high border border-surface-container-highest flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-secondary flex-shrink-0"></span>
                <div className="flex flex-col min-w-0">
                  <span className="font-bold text-on-surface truncate">{log.action}</span>
                  <span className="text-[11px] text-on-surface-variant">{log.performedBy}</span>
                </div>
              </div>
              <span className="font-mono-metric text-[11px] text-on-surface-variant flex-shrink-0">
                {log.timestamp}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Child SOS & Request Time Modals */}
      <ChildSosModal isOpen={isSosModalOpen} onClose={() => setIsSosModalOpen(false)} />
      <ChildRequestTimeModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
      />
    </div>
  )
}
