import React, { useState, useEffect } from 'react'
import { useApp } from '../../context/AppContext'
import { apiCheckServerHealth } from '../../services/socketService'

export const PairingView: React.FC = () => {
  const {
    pairingCode,
    regeneratePairingCode,
    copyPairingCode,
    codeCopied,
    selectedChild,
    serverUrl,
    updateServerUrl,
    socketStatus,
    showToast,
  } = useApp()

  const [activeTab, setActiveTab] = useState<'new' | 'linked'>('new')
  const [codeMode, setCodeMode] = useState<'code' | 'qr'>('code')
  const [secondsRemaining, setSecondsRemaining] = useState(599) // 10 minutes
  const [serverInput, setServerInput] = useState(serverUrl)
  const [testingServer, setTestingServer] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining(prev => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const formatCountdown = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m}:${s < 10 ? '0' : ''}${s}`
  }

  const handleUnpair = () => {
    const confirmed = window.confirm(
      `Apakah Anda yakin ingin memutuskan sambungan pemantauan dengan HP ${selectedChild.name}?`
    )
    if (confirmed) {
      showToast(`Sambungan dengan HP ${selectedChild.name} telah diputus.`)
    }
  }

  return (
    <div className="flex flex-col w-full px-margin pb-28 pt-2 max-w-lg mx-auto gap-space-md">
      {/* Interactive View Toggle */}
      <div className="w-full p-1 bg-surface-container-lowest rounded-2xl flex items-center justify-between border border-surface-container-high shadow-inner">
        <button
          type="button"
          onClick={() => setActiveTab('new')}
          className={`flex-1 py-2.5 px-space-sm rounded-xl font-label-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-200 ${
            activeTab === 'new'
              ? 'bg-surface-container-high text-on-surface shadow-md border border-surface-container-highest'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span
            className="material-symbols-outlined text-[18px] text-primary-container"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            add_circle
          </span>
          <span>Hubungkan Baru</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('linked')}
          className={`flex-1 py-2.5 px-space-sm rounded-xl font-label-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-200 ${
            activeTab === 'linked'
              ? 'bg-surface-container-high text-on-surface shadow-md border border-surface-container-highest'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">devices</span>
          <span>Perangkat Terhubung</span>
          <span className="px-1.5 py-0.2 rounded-full bg-surface-bright text-secondary font-mono-metric text-[11px] font-bold">
            1/5
          </span>
        </button>
      </div>

      {activeTab === 'new' ? (
        /* Tab 1: New Device Pairing Flow */
        <section className="w-full bg-surface-container-low rounded-2xl p-space-md flex flex-col items-center relative overflow-hidden shadow-xl border border-surface-container-high">
          {/* Ambient Glow */}
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-48 bg-primary-container/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="w-full text-center z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container/15 text-primary-container font-label-sm text-xs border border-primary-container/30">
              <span className="material-symbols-outlined text-[14px]">sync</span>
              Koneksi Instan Cepat
            </span>
            <h2 className="mt-2 font-headline-md text-base font-bold text-on-surface tracking-tight">
              Hubungkan HP Anak dalam 3 Menit
            </h2>
            <p className="mt-1 text-on-surface-variant font-body-sm text-xs max-w-xs mx-auto leading-relaxed">
              Buka aplikasi <span className="text-secondary font-semibold">FamSafe Child</span> di HP anak Anda, lalu masukkan kode atau scan QR:
            </p>
          </div>

          {/* Interactive Mode Switcher: Code vs QR */}
          <div className="mt-4 flex p-1 bg-surface-container-lowest rounded-xl border border-surface-container-high z-10">
            <button
              type="button"
              onClick={() => setCodeMode('code')}
              className={`px-3.5 py-1.5 rounded-lg font-label-sm text-xs font-semibold flex items-center gap-1.5 transition-all ${
                codeMode === 'code'
                  ? 'bg-surface-container text-on-surface shadow'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">pin</span>
              <span>Kode 6 Digit</span>
            </button>
            <button
              type="button"
              onClick={() => setCodeMode('qr')}
              className={`px-3.5 py-1.5 rounded-lg font-label-sm text-xs font-semibold flex items-center gap-1.5 transition-all ${
                codeMode === 'qr'
                  ? 'bg-surface-container text-on-surface shadow'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">qr_code_scanner</span>
              <span>Pindai QR</span>
            </button>
          </div>

          {/* View 1: Numeric Code */}
          {codeMode === 'code' ? (
            <div className="w-full flex flex-col items-center mt-4 z-10 animate-in fade-in duration-200">
              <div className="w-full max-w-xs bg-surface-container-lowest rounded-2xl p-4 flex flex-col items-center shadow-lg border border-surface-container-high">
                <div className="text-on-surface-variant font-label-sm text-[11px] tracking-wider uppercase font-semibold">
                  Kode Pairing Sekali Pakai
                </div>

                <div className="mt-2 flex items-center justify-center gap-2 font-mono-metric text-3xl font-extrabold text-primary-container tracking-widest">
                  <span>{pairingCode.slice(0, 3)}</span>
                  <span className="w-3 h-0.5 bg-outline-variant rounded-full"></span>
                  <span>{pairingCode.slice(3, 6)}</span>
                </div>

                {/* Expiry Timer */}
                <div className="mt-2 text-xs text-on-surface-variant flex items-center gap-1 font-mono-metric">
                  <span className="material-symbols-outlined text-[14px] text-tertiary">timer</span>
                  <span>Berlaku: {formatCountdown(secondsRemaining)}</span>
                </div>

                {/* Action Buttons */}
                <div className="mt-4 flex items-center gap-2 w-full">
                  <button
                    type="button"
                    onClick={copyPairingCode}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-surface-container hover:bg-surface-bright text-on-surface font-label-md text-xs font-semibold transition-all active:scale-95 border border-surface-container-highest"
                  >
                    <span className="material-symbols-outlined text-[16px] text-secondary">
                      {codeCopied ? 'check' : 'content_copy'}
                    </span>
                    <span>{codeCopied ? 'Tersalin!' : 'Salin Kode'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      regeneratePairingCode()
                      setSecondsRemaining(599)
                    }}
                    className="p-2 rounded-xl bg-surface-container hover:bg-surface-bright text-on-surface-variant hover:text-on-surface transition-all active:scale-95 border border-surface-container-highest"
                    title="Perbarui Kode"
                  >
                    <span className="material-symbols-outlined text-[16px]">refresh</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* View 2: Tactical QR Code */
            <div className="w-full flex flex-col items-center mt-4 z-10 animate-in fade-in duration-200">
              <div className="p-3 bg-surface-container-lowest rounded-2xl flex flex-col items-center shadow-lg border border-surface-container-high">
                <div className="relative w-44 h-44 bg-surface-container rounded-xl p-2.5 flex items-center justify-center border border-surface-container-highest">
                  {/* Stylized Tactical SVG QR Code */}
                  <svg className="w-full h-full text-on-surface" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Corners */}
                    <rect x="5" y="5" width="26" height="26" rx="4" stroke="currentColor" strokeWidth="4" />
                    <rect x="11" y="11" width="14" height="14" rx="2" fill="#ff5263" />

                    <rect x="69" y="5" width="26" height="26" rx="4" stroke="currentColor" strokeWidth="4" />
                    <rect x="75" y="11" width="14" height="14" rx="2" fill="#ff5263" />

                    <rect x="5" y="69" width="26" height="26" rx="4" stroke="currentColor" strokeWidth="4" />
                    <rect x="11" y="75" width="14" height="14" rx="2" fill="#ff5263" />

                    {/* Data Matrix Bits */}
                    <rect x="37" y="7" width="6" height="6" rx="1" fill="currentColor" />
                    <rect x="47" y="7" width="14" height="6" rx="1" fill="currentColor" />
                    <rect x="37" y="17" width="8" height="8" rx="1" fill="#70ffba" />
                    <rect x="49" y="17" width="6" height="6" rx="1" fill="currentColor" />
                    <rect x="7" y="37" width="6" height="14" rx="1" fill="currentColor" />
                    <rect x="17" y="37" width="12" height="6" rx="1" fill="currentColor" />
                    <rect x="17" y="47" width="6" height="14" rx="1" fill="currentColor" />

                    {/* Center Safe Shield Logo in QR */}
                    <rect x="40" y="40" width="20" height="20" rx="4" fill="#10131a" />
                    <circle cx="50" cy="50" r="7" fill="#01e599" />
                  </svg>
                </div>
                <div className="mt-2 text-center text-[11px] text-on-surface-variant font-mono-metric">
                  Arahkan kamera HP anak ke QR ini
                </div>
              </div>
            </div>
          )}

          {/* 3 Step Instruction Guide */}
          <div className="w-full mt-5 space-y-2.5 pt-4 border-t border-surface-container-highest/60">
            <div className="font-label-sm text-xs font-bold text-on-surface-variant uppercase tracking-wider">
              Langkah Singkat Pairing:
            </div>
            {[
              {
                step: '1',
                title: 'Pasang FamSafe Child',
                desc: 'Download FamSafe Child di HP anak Anda dari Play Store.',
              },
              {
                step: '2',
                title: 'Beri Izin Akses',
                desc: 'Aktifkan izin Lokasi dan Notifikasi sesuai panduan transparan di HP anak.',
              },
              {
                step: '3',
                title: 'Masukkan Kode atau Scan QR',
                desc: 'Ketik 6 digit kode di atas dan kedua HP akan langsung tersinkronisasi.',
              },
            ].map(item => (
              <div key={item.step} className="flex items-start gap-2.5 text-xs">
                <span className="w-5 h-5 rounded-full bg-surface-container-high border border-surface-container-highest text-secondary font-mono-metric font-bold flex items-center justify-center flex-shrink-0 text-[11px]">
                  {item.step}
                </span>
                <div>
                  <div className="font-bold text-on-surface">{item.title}</div>
                  <div className="text-[11px] text-on-surface-variant">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        /* Tab 2: Linked Devices List */
        <section className="space-y-4">
          <div className="p-space-md rounded-2xl bg-surface-container-high border border-surface-container-highest space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-primary-container border border-surface-container-highest">
                  <span className="material-symbols-outlined text-[28px]">smartphone</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-headline-sm text-sm font-bold text-on-surface">
                      Samsung Galaxy A54 5G
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-secondary/15 text-secondary font-label-sm text-[10px] font-bold">
                      Terkoneksi
                    </span>
                  </div>
                  <div className="text-xs text-on-surface-variant mt-0.5">
                    Pengguna: <span className="text-on-surface font-semibold">{selectedChild.name} (11 thn)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Health Telemetry Row */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-surface-container-highest">
              <div className="p-2 rounded-xl bg-surface-container text-center">
                <div className="text-[10px] text-on-surface-variant">Baterai HP</div>
                <div className="font-mono-metric text-xs font-bold text-secondary">{selectedChild.battery}%</div>
              </div>
              <div className="p-2 rounded-xl bg-surface-container text-center">
                <div className="text-[10px] text-on-surface-variant">Jaringan</div>
                <div className="font-mono-metric text-xs font-bold text-on-surface">{selectedChild.network}</div>
              </div>
              <div className="p-2 rounded-xl bg-surface-container text-center">
                <div className="text-[10px] text-on-surface-variant">Sinkronisasi</div>
                <div className="font-mono-metric text-xs font-bold text-secondary">Real-time</div>
              </div>
            </div>

            {/* Permission Checklist (PRD Section 8) */}
            <div className="space-y-1.5 pt-2">
              <div className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                Status Izin Perangkat (Permission Matrix):
              </div>
              {[
                { name: 'Lokasi Background (GPS & Geofence)', status: 'Aktif (Akurat)', icon: 'location_on' },
                { name: 'Usage Access (Statistik Layar & Batas)', status: 'Aktif', icon: 'hourglass_top' },
                { name: 'Notification Listener (Anti-Bullying AI)', status: 'Aktif', icon: 'notifications' },
                { name: 'MediaProjection (Live Screen Sesi)', status: 'Izin Per Sesi', icon: 'screen_share' },
              ].map(perm => (
                <div
                  key={perm.name}
                  className="flex items-center justify-between p-2 rounded-xl bg-surface-container text-xs border border-surface-container-highest"
                >
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px] text-secondary">
                      {perm.icon}
                    </span>
                    <span className="text-on-surface">{perm.name}</span>
                  </div>
                  <span className="font-mono-metric text-[11px] text-secondary font-semibold">
                    {perm.status}
                  </span>
                </div>
              ))}
            </div>

            {/* Danger Zone: Unpair */}
            <div className="pt-2 border-t border-surface-container-highest">
              <button
                type="button"
                onClick={handleUnpair}
                className="w-full py-2.5 rounded-xl bg-error-container/20 text-error hover:bg-error-container/40 border border-error-container/30 font-label-md text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[16px]">link_off</span>
                <span>Putus Sambungan Pemantauan</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Server Real-time Connection Settings */}
      <section className="p-space-md rounded-2xl bg-surface-container-lowest border border-surface-container-high space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-secondary">dns</span>
            <span className="font-label-sm text-xs font-bold text-on-surface uppercase tracking-wider">
              Server Sinkronisasi Real-Time
            </span>
          </div>
          <span
            className={`px-2 py-0.5 rounded-full font-mono-metric text-[10px] font-bold ${
              socketStatus === 'connected'
                ? 'bg-secondary/15 text-secondary'
                : 'bg-error-container/30 text-error'
            }`}
          >
            {socketStatus === 'connected' ? 'TERHUBUNG' : 'OFFLINE'}
          </span>
        </div>

        <p className="text-[11px] text-on-surface-variant leading-relaxed">
          Untuk menghubungkan 2 HP berbeda melalui Wi-Fi, masukkan alamat IP server PC Anda (misal: <span className="font-mono-metric text-on-surface">http://192.168.1.10:4000</span>).
        </p>

        <div className="flex gap-2">
          <input
            type="text"
            value={serverInput}
            onChange={(e) => setServerInput(e.target.value)}
            placeholder="http://192.168.1.10:4000"
            className="flex-1 px-3 py-2 rounded-xl bg-surface-container border border-surface-container-highest text-xs font-mono-metric text-on-surface focus:outline-none focus:border-secondary"
          />
          <button
            type="button"
            disabled={testingServer}
            onClick={async () => {
              setTestingServer(true)
              const ok = await apiCheckServerHealth(serverInput)
              setTestingServer(false)
              if (ok) {
                updateServerUrl(serverInput)
              } else {
                updateServerUrl(serverInput)
                showToast('URL disimpan, namun server belum merespons. Pastikan `npm run server` aktif.')
              }
            }}
            className="px-3.5 py-2 rounded-xl bg-secondary text-surface-container-lowest font-label-sm text-xs font-bold hover:brightness-110 active:scale-95 transition-all"
          >
            {testingServer ? 'Cek...' : 'Simpan'}
          </button>
        </div>
      </section>
    </div>
  )
}

