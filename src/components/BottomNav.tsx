import React from 'react'
import { useApp } from '../context/AppContext'
import { TabType } from '../types'

export const BottomNav: React.FC = () => {
  const { currentTab, setCurrentTab, aiIncidents } = useApp()

  const pendingIncidentsCount = aiIncidents.filter(i => i.status === 'pending').length

  const tabs: { id: TabType; label: string; icon: string; badge?: number }[] = [
    { id: 'lokasi', label: 'Lokasi', icon: 'farsight_digital' },
    { id: 'screen-time', label: 'Screen Time', icon: 'hourglass_top' },
    {
      id: 'peringatan-ai',
      label: 'Peringatan AI',
      icon: 'security_update_warning',
      badge: pendingIncidentsCount > 0 ? pendingIncidentsCount : undefined,
    },
    { id: 'perangkat', label: 'Perangkat', icon: 'phonelink_ring' },
  ]

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 pb-safe bg-surface-container-lowest/90 backdrop-blur-xl shadow-[0_-4px_24px_rgba(0,0,0,0.6)] border-t border-surface-container-high/40">
      <div className="flex items-center justify-around h-16 px-space-xs max-w-lg mx-auto">
        {tabs.map(tab => {
          const isActive = currentTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCurrentTab(tab.id)}
              className={`relative flex flex-col items-center justify-center w-18 h-12 gap-0.5 transition-all duration-200 ${
                isActive
                  ? 'text-primary-container font-semibold scale-105'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <span
                  className="material-symbols-outlined text-[24px]"
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                >
                  {tab.icon}
                </span>

                {tab.badge !== undefined && (
                  <span className="absolute -top-1 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-primary-container text-white font-mono-metric text-[10px] font-bold flex items-center justify-center shadow-[0_0_10px_rgba(255,82,99,0.8)]">
                    {tab.badge}
                  </span>
                )}
              </div>

              <span className="font-label-sm text-[10px] tracking-tight text-center truncate">
                {tab.label}
              </span>

              {isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-primary-container absolute -bottom-1"></span>
              )}
            </button>
          )
        })}
      </div>
    </nav>
  )
}

