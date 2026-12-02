import React, { useState } from 'react'
import { useApp } from '../context/AppContext'

interface HeaderProps {
  titleText?: string
}

export const Header: React.FC<HeaderProps> = ({ titleText }) => {
  const {
    currentTab,
    childrenList,
    selectedChildId,
    selectedChild,
    setSelectedChildId,
    deviceMode,
  } = useApp()
  const [dropdownOpen, setDropdownOpen] = useState(false)

  const getTabLabel = () => {
    if (titleText) return titleText
    switch (currentTab) {
      case 'lokasi':
        return 'Lokasi'
      case 'screen-time':
        return 'Screen Time'
      case 'peringatan-ai':
        return 'Peringatan AI'
      case 'perangkat':
        return 'Perangkat'
      default:
        return 'Dashboard'
    }
  }

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-surface/90 backdrop-blur-xl shadow-[0_4px_20px_rgba(0,0,0,0.5)] pt-safe border-b border-surface-container-high/40">
      <div className="h-20 px-margin flex items-center justify-between gap-space-sm max-w-lg mx-auto">
        {/* Left: Shield & Child Selector */}
        <div className="flex items-center gap-space-sm min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-container to-secondary flex items-center justify-center p-0.5 shadow-[0_0_12px_rgba(255,82,99,0.3)] flex-shrink-0">
            <div className="w-full h-full bg-surface-container-lowest rounded-[10px] flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px] text-primary-container">
                shield
              </span>
            </div>
          </div>

          <div className="flex flex-col min-w-0 relative">
            <div className="flex items-center gap-space-xs">
              <span className="font-headline-sm text-headline-sm font-bold text-on-surface tracking-tight">
                FamSafe
              </span>
              <span className="px-1.5 py-0.5 rounded-full bg-secondary/15 text-secondary font-label-sm text-[10px] tracking-wider uppercase font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse"></span>
                Aman
              </span>
            </div>

            {deviceMode === 'parent' ? (
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-1 text-left group min-w-0 focus:outline-none"
              >
                <span className="font-label-md text-label-md text-on-surface truncate group-hover:text-primary transition-colors font-medium">
                  {selectedChild.name} - {selectedChild.age} thn
                </span>
                <span className="material-symbols-outlined text-[16px] text-on-surface-variant group-hover:text-on-surface transition-colors">
                  arrow_drop_down
                </span>
              </button>
            ) : (
              <span className="font-label-sm text-[12px] text-secondary font-medium">
                Mode Anak (Dipantau Orang Tua)
              </span>
            )}

            {/* Child Selector Dropdown */}
            {dropdownOpen && (
              <div className="absolute top-12 left-0 w-52 bg-surface-container-high rounded-xl p-1.5 shadow-2xl border border-surface-container-highest z-50">
                <div className="text-[10px] uppercase font-bold text-on-surface-variant px-2 py-1 tracking-wider">
                  Pilih Profil Anak
                </div>
                {childrenList.map(c => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedChildId(c.id)
                      setDropdownOpen(false)
                    }}
                    className={`w-full flex items-center gap-2 px-2 py-2 rounded-lg text-left transition-all ${
                      c.id === selectedChildId
                        ? 'bg-surface-container text-secondary font-semibold'
                        : 'text-on-surface hover:bg-surface-bright'
                    }`}
                  >
                    <img
                      src={c.avatar}
                      alt={c.name}
                      className="w-6 h-6 rounded-full object-cover"
                    />
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs truncate">{c.name}</span>
                      <span className="text-[10px] text-on-surface-variant">
                        {c.age} tahun • {c.battery}%
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Telemetry & Profile Avatar */}
        <div className="flex items-center gap-space-sm flex-shrink-0">
          <div className="flex flex-col items-end">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant leading-none text-[10px]">
              {getTabLabel()}
            </span>
            <span className="font-mono-metric text-[11px] text-secondary font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-ping"></span>
              {selectedChild.network}
            </span>
          </div>

          <div className="relative p-0.5 rounded-full">
            <div className="w-8 h-8 rounded-full bg-surface-container-high ring-2 ring-primary/40 flex items-center justify-center overflow-hidden">
              <span className="material-symbols-outlined text-[20px] text-on-surface">
                account_circle
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

