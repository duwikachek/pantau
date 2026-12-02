import React from 'react'
import { useApp } from '../context/AppContext'

export const Toast: React.FC = () => {
  const { toastMessage } = useApp()

  if (!toastMessage) return null

  return (
    <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 w-11/12 max-w-md pointer-events-none animate-in fade-in slide-in-from-top-4 duration-300">
      <div className="bg-surface-container-high/95 backdrop-blur-md text-on-surface px-4 py-2.5 rounded-2xl border border-primary/30 shadow-[0_8px_24px_rgba(0,0,0,0.6)] flex items-center gap-2.5">
        <span className="material-symbols-outlined text-secondary text-[20px] flex-shrink-0 animate-pulse">
          info
        </span>
        <span className="font-label-sm text-xs font-semibold leading-snug">
          {toastMessage}
        </span>
      </div>
    </div>
  )
}

