import React, { useState } from 'react'
import { useApp } from '../../context/AppContext'

export const ScreenTimeView: React.FC = () => {
  const {
    selectedChild,
    appUsageList,
    toggleAppLock,
    updateAppLimit,
    screenTimeRequests,
    approveRequest,
    rejectRequest,
    showToast,
  } = useApp()

  const [studyModeActive, setStudyModeActive] = useState(true)
  const [bedtimeModeActive, setBedtimeModeActive] = useState(true)
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('all')

  const pendingRequests = screenTimeRequests.filter(r => r.status === 'pending')

  const totalUsedMinutes = appUsageList.reduce((acc, app) => acc + app.usedMinutes, 0)
  const totalLimitMinutes = 300 // 5 hours default

  const formatHoursMins = (minutes: number) => {
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    return `${h}j ${m > 0 ? `${m}m` : ''}`
  }

  const filteredApps =
    activeCategoryFilter === 'all'
      ? appUsageList
      : appUsageList.filter(app => app.category === activeCategoryFilter)

  return (
    <div className="flex flex-col w-full px-margin pb-28 pt-2 max-w-lg mx-auto gap-space-md">
      {/* Interactive Alert Banner: Screen Time Extension Request */}
      {pendingRequests.length > 0 && (
        <section className="relative overflow-hidden rounded-2xl bg-surface-container-high shadow-xl border border-primary-container/40">
          <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-primary-container/10 blur-2xl pointer-events-none"></div>

          <div className="p-space-md flex flex-col gap-space-sm relative z-10">
            <div className="flex items-start justify-between gap-space-sm">
              <div className="flex items-center gap-2">
                <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-primary-container/20 text-primary-container">
                  <span className="material-symbols-outlined text-[18px]">notifications_active</span>
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-primary-container animate-ping"></span>
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-primary-container"></span>
                </div>
                <div className="flex flex-col">
                  <span className="font-label-sm text-xs text-primary-container uppercase tracking-wider font-bold">
                    Permintaan Tambahan Waktu
                  </span>
                  <span className="font-mono-metric text-[11px] text-on-surface-variant">
                    {pendingRequests[0].timestamp}
                  </span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-tertiary-container/30 text-tertiary font-label-sm text-[10px] font-bold tracking-tight border border-tertiary/20">
                Penting
              </span>
            </div>

            <div className="flex items-center gap-space-sm bg-surface-container-lowest/80 p-2.5 rounded-xl border border-surface-container-high">
              <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0">
                <span className="material-symbols-outlined text-[24px]">school</span>
              </div>
              <div className="flex flex-col min-w-0">
                <p className="font-headline-sm text-sm text-on-surface font-semibold truncate leading-tight">
                  {pendingRequests[0].appName}
                </p>
                <p className="font-body-sm text-xs text-on-surface-variant truncate">
                  Alasan: <span className="text-tertiary font-medium">“{pendingRequests[0].reason}”</span>
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-1.5 text-on-surface-variant">
                <span className="material-symbols-outlined text-[16px] text-tertiary">more_time</span>
                <span className="font-label-md text-xs font-semibold text-on-surface">
                  Ajuan: +{pendingRequests[0].requestedMinutes} Menit
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => rejectRequest(pendingRequests[0].id)}
                  className="px-3 py-1.5 rounded-xl bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-bright font-label-md text-xs font-semibold transition-colors"
                >
                  Tolak
                </button>
                <button
                  type="button"
                  onClick={() => approveRequest(pendingRequests[0].id)}
                  className="px-3.5 py-1.5 rounded-xl bg-primary-container text-white font-label-md text-xs font-bold shadow-[0_0_16px_rgba(255,82,99,0.4)] hover:brightness-110 active:scale-95 transition-all flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[15px]">check_circle</span>
                  <span>Setujui +30m</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Screen Time Usage Overview Card */}
      <section className="bg-surface-container-high rounded-2xl p-space-md shadow-xl border border-surface-container-highest flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px] text-primary">pie_chart</span>
            <h2 className="font-headline-sm text-sm font-bold text-on-surface">
              Penggunaan Hari Ini
            </h2>
          </div>
          <span className="font-mono-metric text-xs text-secondary font-semibold">
            Sisa: {formatHoursMins(selectedChild.remainingScreenTimeMinutes)}
          </span>
        </div>

        {/* Big Metric Display */}
        <div className="flex items-baseline justify-between pt-1">
          <div>
            <span className="font-mono-metric text-2xl font-extrabold text-on-surface">
              {formatHoursMins(totalUsedMinutes)}
            </span>
            <span className="text-xs text-on-surface-variant ml-2 font-mono-metric">
              / batas {formatHoursMins(totalLimitMinutes)}
            </span>
          </div>
          <span className="font-mono-metric text-xs text-primary font-bold">
            {Math.round((totalUsedMinutes / totalLimitMinutes) * 100)}% Terpakai
          </span>
        </div>

        {/* Multi-segmented Progress Bar */}
        <div className="w-full h-3 rounded-full bg-surface-container-lowest overflow-hidden flex gap-0.5 p-0.5">
          <div className="h-full bg-rose-500 rounded-l-full" style={{ width: '35%' }} title="Sosial 35%" />
          <div className="h-full bg-emerald-400" style={{ width: '30%' }} title="Game 30%" />
          <div className="h-full bg-blue-400" style={{ width: '25%' }} title="Edukasi 25%" />
          <div className="h-full bg-amber-400 rounded-r-full" style={{ width: '10%' }} title="Hiburan 10%" />
        </div>

        {/* Categories Legend */}
        <div className="grid grid-cols-4 gap-1 pt-1 text-[11px] font-mono-metric text-on-surface-variant">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
            <span>Sosial</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>Game</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue-400"></span>
            <span>Edukasi</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            <span>Hiburan</span>
          </div>
        </div>
      </section>

      {/* Scheduled Rules: Study & Bedtime */}
      <section className="bg-surface-container-high rounded-2xl p-space-md shadow-xl border border-surface-container-highest space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-label-sm text-xs font-bold text-on-surface uppercase tracking-wider flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[16px] text-tertiary">bedtime</span>
            Jadwal Rutin Otomatis
          </span>
          <span className="text-[10px] text-secondary font-mono-metric">Aktif</span>
        </div>

        <div className="space-y-2">
          {/* Rule 1: Jam Belajar */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-surface-container border border-surface-container-highest">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-blue-400 text-[20px]">menu_book</span>
              <div>
                <div className="text-xs font-bold text-on-surface">Jam Belajar Sore</div>
                <div className="text-[11px] text-on-surface-variant font-mono-metric">
                  19:00 - 21:00 WIB (Hanya aplikasi belajar)
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setStudyModeActive(!studyModeActive)
                showToast(
                  !studyModeActive ? 'Jadwal Jam Belajar diaktifkan.' : 'Jadwal Jam Belajar dinonaktifkan.'
                )
              }}
              className={`w-10 h-5 flex items-center rounded-full p-0.5 transition-colors ${
                studyModeActive ? 'bg-primary-container' : 'bg-surface-bright'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow transform transition-transform ${
                  studyModeActive ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Rule 2: Jam Tidur */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-surface-container border border-surface-container-highest">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-purple-400 text-[20px]">nightlight</span>
              <div>
                <div className="text-xs font-bold text-on-surface">Jam Tidur Malam</div>
                <div className="text-[11px] text-on-surface-variant font-mono-metric">
                  21:30 - 05:30 WIB (Kunci otomatis seluruh HP)
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setBedtimeModeActive(!bedtimeModeActive)
                showToast(
                  !bedtimeModeActive ? 'Jadwal Jam Tidur diaktifkan.' : 'Jadwal Jam Tidur dinonaktifkan.'
                )
              }}
              className={`w-10 h-5 flex items-center rounded-full p-0.5 transition-colors ${
                bedtimeModeActive ? 'bg-primary-container' : 'bg-surface-bright'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow transform transition-transform ${
                  bedtimeModeActive ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
        {[
          { id: 'all', label: 'Semua Aplikasi' },
          { id: 'social', label: 'Sosial' },
          { id: 'games', label: 'Game' },
          { id: 'education', label: 'Edukasi' },
          { id: 'entertainment', label: 'Hiburan' },
        ].map(cat => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategoryFilter(cat.id)}
            className={`px-3 py-1.5 rounded-xl font-label-sm text-xs font-semibold whitespace-nowrap transition-all ${
              activeCategoryFilter === cat.id
                ? 'bg-primary-container text-white shadow-[0_0_10px_rgba(255,82,99,0.3)]'
                : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Individual App Limits & Locks */}
      <section className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="font-label-sm text-xs font-bold text-on-surface-variant uppercase tracking-wider">
            Batas Harian Per Aplikasi
          </span>
          <span className="text-[11px] text-on-surface-variant">
            {filteredApps.length} Aplikasi
          </span>
        </div>

        {filteredApps.map(app => {
          const percentage = Math.min(100, Math.round((app.usedMinutes / app.limitMinutes) * 100))
          const isOverLimit = app.usedMinutes >= app.limitMinutes
          return (
            <div
              key={app.id}
              className={`p-3 rounded-2xl bg-surface-container-high border transition-all ${
                app.isLocked
                  ? 'border-error-container/60 bg-error-container/10'
                  : isOverLimit
                  ? 'border-tertiary/50'
                  : 'border-surface-container-highest'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shadow-inner flex-shrink-0"
                    style={{ backgroundColor: app.color }}
                  >
                    {app.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-headline-sm text-sm font-bold text-on-surface truncate">
                      {app.name}
                    </span>
                    <span className="font-mono-metric text-[11px] text-on-surface-variant">
                      Terpakai: <span className="text-on-surface font-semibold">{app.usedMinutes}m</span> /{' '}
                      {app.limitMinutes}m
                    </span>
                  </div>
                </div>

                {/* Instant Lock Switch */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleAppLock(app.id)}
                    className={`p-2 rounded-xl flex items-center gap-1 text-xs font-bold transition-all ${
                      app.isLocked
                        ? 'bg-error-container text-on-error-container shadow-[0_0_12px_rgba(255,82,99,0.5)]'
                        : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                    }`}
                    title={app.isLocked ? 'Buka Kunci' : 'Kunci Sekarang'}
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {app.isLocked ? 'lock' : 'lock_open'}
                    </span>
                    <span className="text-[11px]">{app.isLocked ? 'Terkunci' : 'Aktif'}</span>
                  </button>
                </div>
              </div>

              {/* Progress Bar & Quick Adjust */}
              <div className="mt-2 space-y-1.5">
                <div className="w-full h-1.5 rounded-full bg-surface-container-lowest overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      app.isLocked
                        ? 'bg-error'
                        : isOverLimit
                        ? 'bg-tertiary'
                        : 'bg-secondary'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-on-surface-variant pt-0.5">
                  <span className="font-mono-metric">{percentage}% kuota</span>

                  {/* Limit Adjusters */}
                  <div className="flex items-center gap-1.5 font-mono-metric">
                    <button
                      type="button"
                      onClick={() => updateAppLimit(app.id, Math.max(15, app.limitMinutes - 15))}
                      className="px-2 py-0.5 rounded bg-surface-container hover:bg-surface-bright text-on-surface font-bold"
                    >
                      -15m
                    </button>
                    <button
                      type="button"
                      onClick={() => updateAppLimit(app.id, app.limitMinutes + 15)}
                      className="px-2 py-0.5 rounded bg-surface-container hover:bg-surface-bright text-on-surface font-bold"
                    >
                      +15m
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </section>
    </div>
  )
}

