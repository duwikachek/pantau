import React, { useState } from 'react'
import { useApp } from '../../context/AppContext'

export const AiAlertsView: React.FC = () => {
  const { aiIncidents, resolveIncident, showToast } = useApp()
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'resolved'>('all')
  const [expandedIncidentId, setExpandedIncidentId] = useState<string | null>('inc-1')

  const filteredIncidents = aiIncidents.filter(inc => {
    if (filter === 'all') return true
    if (filter === 'critical') return inc.severity === 'critical' && inc.status === 'pending'
    if (filter === 'warning') return inc.severity === 'warning' && inc.status === 'pending'
    if (filter === 'resolved') return inc.status === 'resolved'
    return true
  })

  const pendingCount = aiIncidents.filter(i => i.status === 'pending').length
  const criticalCount = aiIncidents.filter(i => i.severity === 'critical' && i.status === 'pending').length
  const warningCount = aiIncidents.filter(i => i.severity === 'warning' && i.status === 'pending').length

  return (
    <div className="flex flex-col w-full px-margin pb-28 pt-2 max-w-lg mx-auto gap-space-md">
      {/* Header Card: On-Device AI Guardian Status */}
      <section className="relative overflow-hidden rounded-2xl bg-surface-container-high p-space-md shadow-xl border border-surface-container-highest">
        <div className="absolute -right-8 -top-8 w-36 h-36 bg-primary-container/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col space-y-space-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-space-xs">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-secondary"></span>
              </span>
              <span className="font-label-sm text-xs uppercase tracking-wider text-secondary font-bold">
                On-Device AI Guardian Aktif
              </span>
            </div>

            <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-container-lowest text-on-surface-variant font-mono-metric text-[11px] border border-surface-container-high">
              <span className="material-symbols-outlined text-[14px] text-secondary">memory</span>
              <span>v4.2 Local ML</span>
            </div>
          </div>

          <div className="flex items-start justify-between gap-space-sm pt-1">
            <div>
              <h2 className="font-headline-md text-base font-bold text-on-surface tracking-tight">
                {pendingCount > 0 ? `${pendingCount} Insiden Perlu Perhatian` : 'Tidak Ada Ancaman Aktif'}
              </h2>
              <p className="font-body-sm text-xs text-on-surface-variant mt-0.5">
                Analisis real-time anti-cyberbullying & predator di HP Dimas hari ini.
              </p>
            </div>
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary-container/20 text-primary-container shrink-0 shadow-[0_0_16px_rgba(255,82,99,0.3)]">
              <span className="material-symbols-outlined text-[24px]">shield_with_heart</span>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-surface-container border border-surface-container-highest">
              <span className="material-symbols-outlined text-primary-container text-[20px]">gavel</span>
              <div className="flex flex-col">
                <span className="font-mono-metric text-on-surface text-xs font-bold">
                  {criticalCount} Kasus Kritis
                </span>
                <span className="font-label-sm text-[10px] text-on-surface-variant truncate">
                  Kata Kasar & Isolasi
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-surface-container border border-surface-container-highest">
              <span className="material-symbols-outlined text-tertiary text-[20px]">person_alert</span>
              <div className="flex flex-col">
                <span className="font-mono-metric text-on-surface text-xs font-bold">
                  {warningCount} Anomali Kontak
                </span>
                <span className="font-label-sm text-[10px] text-on-surface-variant truncate">
                  DM di Luar Jadwal
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Pills */}
      <section className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-label-md text-xs font-semibold whitespace-nowrap transition-all ${
            filter === 'all'
              ? 'bg-primary-container text-white shadow-[0_0_12px_rgba(255,82,99,0.35)]'
              : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span>Semua</span>
          <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-white font-mono-metric text-[10px]">
            {aiIncidents.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setFilter('critical')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-label-md text-xs font-semibold whitespace-nowrap transition-all ${
            filter === 'critical'
              ? 'bg-primary-container text-white shadow-[0_0_12px_rgba(255,82,99,0.35)]'
              : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
          <span>Kasus Kritis</span>
          <span className="px-1.5 py-0.2 rounded-full bg-surface-container text-rose-300 font-mono-metric text-[10px]">
            {criticalCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setFilter('warning')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-label-md text-xs font-semibold whitespace-nowrap transition-all ${
            filter === 'warning'
              ? 'bg-primary-container text-white shadow-[0_0_12px_rgba(255,82,99,0.35)]'
              : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
          <span>Anomali Kontak</span>
          <span className="px-1.5 py-0.2 rounded-full bg-surface-container text-amber-300 font-mono-metric text-[10px]">
            {warningCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setFilter('resolved')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-label-md text-xs font-semibold whitespace-nowrap transition-all ${
            filter === 'resolved'
              ? 'bg-primary-container text-white shadow-[0_0_12px_rgba(255,82,99,0.35)]'
              : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span>Selesai Dibahas</span>
        </button>
      </section>

      {/* Incidents Feed */}
      <section className="space-y-3">
        {filteredIncidents.length === 0 ? (
          <div className="p-8 text-center bg-surface-container-high rounded-2xl border border-surface-container-highest">
            <span className="material-symbols-outlined text-[36px] text-secondary">verified</span>
            <div className="font-bold text-sm text-on-surface mt-2">
              Tidak ada insiden dalam kategori ini
            </div>
            <p className="text-xs text-on-surface-variant mt-1">
              Semua aktivitas percakapan anak berada dalam batas aman dan terlindungi.
            </p>
          </div>
        ) : (
          filteredIncidents.map(inc => {
            const isCritical = inc.severity === 'critical'
            const isResolved = inc.status === 'resolved'
            const isExpanded = expandedIncidentId === inc.id

            return (
              <div
                key={inc.id}
                className={`rounded-2xl bg-surface-container-high border transition-all overflow-hidden ${
                  isResolved
                    ? 'border-surface-container-highest opacity-70'
                    : isCritical
                    ? 'border-primary-container/50 shadow-[0_4px_20px_rgba(255,82,99,0.15)]'
                    : 'border-tertiary/40'
                }`}
              >
                {/* Card Header */}
                <div className="p-space-md flex flex-col gap-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-lg bg-surface-container text-on-surface font-mono-metric text-xs font-semibold flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px] text-emerald-400">
                          chat
                        </span>
                        <span>{inc.appName}</span>
                      </span>

                      <span
                        className={`px-2 py-0.5 rounded-full font-label-sm text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${
                          isResolved
                            ? 'bg-secondary/15 text-secondary'
                            : isCritical
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        {isResolved ? 'Selesai' : isCritical ? 'Kritis' : 'Peringatan'}
                      </span>
                    </div>

                    <span className="font-mono-metric text-[11px] text-on-surface-variant">
                      {inc.timestamp}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-headline-sm text-sm font-bold text-on-surface leading-snug">
                      {inc.title}
                    </h3>
                    <p className="font-body-sm text-xs text-on-surface-variant mt-1 leading-relaxed">
                      {inc.summary}
                    </p>
                  </div>

                  {/* Cuplikan Berisiko (Risk Quote Snippet) */}
                  {inc.quoteSnippet && (
                    <div className="p-3 rounded-xl bg-surface-container-lowest border-l-2 border-primary-container text-xs text-on-surface italic leading-relaxed">
                      {inc.quoteSnippet}
                    </div>
                  )}

                  {/* Context explanation */}
                  <div className="text-[11px] text-on-surface-variant bg-surface-container p-2.5 rounded-xl border border-surface-container-highest">
                    <span className="font-semibold text-secondary">Analisis On-Device: </span>
                    {inc.contextExplanation}
                  </div>

                  {/* Expand / Collapse Discussion Advice */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setExpandedIncidentId(isExpanded ? null : inc.id)}
                      className="text-xs text-secondary hover:text-white flex items-center gap-1 font-semibold transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        {isExpanded ? 'expand_less' : 'psychology'}
                      </span>
                      <span>
                        {isExpanded
                          ? 'Sembunyikan Panduan Diskusi'
                          : 'Buka Panduan & Saran Diskusi dengan Anak'}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="mt-2.5 p-3 rounded-xl bg-surface-container space-y-2 border border-surface-container-highest animate-in fade-in duration-200">
                        <div className="text-xs font-bold text-tertiary flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px]">tips_and_updates</span>
                          <span>Saran Tindakan Bijak untuk Orang Tua (PRD FR-5.5):</span>
                        </div>
                        <ul className="space-y-1.5 pl-4 list-disc text-xs text-on-surface-variant leading-relaxed">
                          {inc.actionAdvice.map((advice, idx) => (
                            <li key={idx}>{advice}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Card Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-surface-container-highest/60">
                    <button
                      type="button"
                      onClick={() =>
                        showToast(`Kontak terkait di ${inc.appName} telah diblokir di HP anak.`)
                      }
                      className="text-xs text-on-surface-variant hover:text-on-surface flex items-center gap-1 font-medium transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px] text-tertiary">
                        block
                      </span>
                      <span>Blokir Pengirim</span>
                    </button>

                    {!isResolved ? (
                      <button
                        type="button"
                        onClick={() => resolveIncident(inc.id)}
                        className="px-3.5 py-1.5 rounded-xl bg-secondary/15 hover:bg-secondary/25 text-secondary border border-secondary/30 font-label-md text-xs font-bold transition-all flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                        <span>Tandai Telah Dibahas</span>
                      </button>
                    ) : (
                      <span className="font-mono-metric text-xs text-secondary flex items-center gap-1 font-bold">
                        <span className="material-symbols-outlined text-[16px]">done_all</span>
                        <span>Diselesaikan</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )
          })
        )}
      </section>

      {/* Privacy Guarantee Footer Card */}
      <div className="p-3.5 rounded-2xl bg-surface-container-lowest border border-surface-container-high flex items-start gap-2.5 text-xs text-on-surface-variant">
        <span className="material-symbols-outlined text-secondary text-[20px] flex-shrink-0 mt-0.5">
          lock
        </span>
        <div className="space-y-0.5">
          <div className="font-semibold text-on-surface">Privasi Percakapan Terjamin (PRD FR-5.2)</div>
          <p className="leading-relaxed text-[11px]">
            Model AI berjalan 100% lokal di HP anak (On-Device). Isi percakapan dan obrolan pribadi anak tidak pernah diunggah atau disimpan di server cloud.
          </p>
        </div>
      </div>
    </div>
  )
}

