import React, { useState } from 'react'
import { useApp } from '../context/AppContext'

interface TacticalRadarMapProps {
  onOpenRouteSheet: () => void
}

export const TacticalRadarMap: React.FC<TacticalRadarMapProps> = ({ onOpenRouteSheet }) => {
  const { selectedChild, isSyncingGps, triggerGpsSync } = useApp()
  const [zoomLevel, setZoomLevel] = useState(1)

  return (
    <div className="relative w-full h-[360px] rounded-2xl overflow-hidden shadow-2xl bg-surface-container-lowest border border-surface-container-high">
      {/* Map Graphic Layer with dark blueprint aesthetic */}
      <div
        className="w-full h-full bg-cover bg-center transition-transform duration-500"
        style={{
          transform: `scale(${zoomLevel})`,
          backgroundImage: `radial-gradient(circle at center, #18202d 0%, #0b0e15 100%)`,
        }}
      >
        {/* Subtle Street Vector Simulation Lines */}
        <svg className="w-full h-full absolute inset-0 opacity-20 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
          <line x1="0" y1="90" x2="400" y2="90" stroke="#70FFBA" strokeWidth="2" strokeDasharray="6 4" />
          <line x1="0" y1="200" x2="400" y2="200" stroke="#4B5563" strokeWidth="3" />
          <line x1="0" y1="270" x2="400" y2="270" stroke="#4B5563" strokeWidth="2" />
          <line x1="80" y1="0" x2="80" y2="400" stroke="#4B5563" strokeWidth="2" />
          <line x1="220" y1="0" x2="220" y2="400" stroke="#FF5263" strokeWidth="2" strokeDasharray="4 4" />
          <line x1="310" y1="0" x2="310" y2="400" stroke="#4B5563" strokeWidth="3" />
          <path d="M 60 140 Q 180 180 300 240" fill="none" stroke="#70FFBA" strokeWidth="3" opacity="0.4" />
        </svg>
      </div>

      {/* Dark Tactical Grid & Radar Overlay */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 360 360" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="tactical-grid" width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#272A31" strokeWidth="0.5" strokeOpacity="0.4" />
          </pattern>
          <radialGradient id="geofence-school-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#01E599" stopOpacity="0.25" />
            <stop offset="85%" stopColor="#01E599" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#01E599" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="geofence-home-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF5263" stopOpacity="0.2" />
            <stop offset="90%" stopColor="#FF5263" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#FF5263" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="100%" height="100%" fill="url(#tactical-grid)" />

        {/* School Geofence Area (Safe Emerald) */}
        <circle cx="180" cy="180" r="76" fill="url(#geofence-school-glow)" />
        <circle cx="180" cy="180" r="76" stroke="#70FFBA" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.8" />
        <circle cx="180" cy="180" r="95" stroke="#70FFBA" strokeWidth="0.75" opacity="0.3" className="animate-pulse" />

        {/* Geofence Label */}
        <text x="180" y="96" fill="#70FFBA" fontSize="10" fontFamily="Plus Jakarta Sans" fontWeight="700" textAnchor="middle" letterSpacing="0.05em">
          ZONE: SDN MENTENG 01 (RADIUS 250M)
        </text>

        {/* Home Geofence Area (Crimson) in distance */}
        <circle cx="310" cy="70" r="45" fill="url(#geofence-home-glow)" />
        <circle cx="310" cy="70" r="45" stroke="#FF5263" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.6" />
        <text x="310" y="20" fill="#FF5263" fontSize="9" fontFamily="Plus Jakarta Sans" fontWeight="700" textAnchor="middle">
          ZONA RUMAH
        </text>
      </svg>

      {/* Child Radar Pin (Center of Geofence) */}
      <div className="absolute top-[180px] left-[180px] -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center pointer-events-auto">
        {/* Radar Sweep Ripples */}
        <div className="absolute -inset-6 rounded-full bg-secondary/15 animate-ping pointer-events-none"></div>
        <div className="absolute -inset-10 rounded-full border border-secondary/30 pointer-events-none"></div>

        {/* Target Pin Badge */}
        <div className="relative group cursor-pointer transition-transform active:scale-95">
          <div className="w-12 h-12 rounded-full p-1 bg-surface-container-high ring-2 ring-secondary shadow-[0_0_20px_rgba(1,229,153,0.8)] flex items-center justify-center">
            <img
              src={selectedChild.avatar}
              alt={selectedChild.name}
              className="w-full h-full rounded-full object-cover"
            />
          </div>
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-secondary rounded-full border-2 border-surface flex items-center justify-center">
            <span className="w-1.5 h-1.5 bg-surface-container-lowest rounded-full"></span>
          </span>
        </div>

        {/* Floating Pin Label */}
        <div className="mt-2 px-2.5 py-1 rounded-full bg-surface-container-high/95 backdrop-blur-md border border-secondary/40 shadow-xl flex items-center gap-1.5 whitespace-nowrap">
          <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
          <span className="font-label-sm text-[11px] font-bold text-on-surface">
            {selectedChild.name.split(' ')[0]} (Sekolah)
          </span>
          <span className="font-mono-metric text-[10px] text-secondary">
            {selectedChild.gpsAccuracy}
          </span>
        </div>
      </div>

      {/* Map Control Buttons (Top Right) */}
      <div className="absolute top-3 right-3 z-30 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => setZoomLevel(prev => Math.min(prev + 0.25, 2))}
          className="w-8 h-8 rounded-lg bg-surface-container/85 backdrop-blur-md border border-surface-container-high text-on-surface flex items-center justify-center shadow-lg active:scale-90 transition-all hover:bg-surface-bright"
          title="Perbesar Peta"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
        </button>
        <button
          type="button"
          onClick={() => setZoomLevel(prev => Math.max(prev - 0.25, 0.75))}
          className="w-8 h-8 rounded-lg bg-surface-container/85 backdrop-blur-md border border-surface-container-high text-on-surface flex items-center justify-center shadow-lg active:scale-90 transition-all hover:bg-surface-bright"
          title="Perkecil Peta"
        >
          <span className="material-symbols-outlined text-[18px]">remove</span>
        </button>
        <button
          type="button"
          onClick={triggerGpsSync}
          disabled={isSyncingGps}
          className="w-8 h-8 rounded-lg bg-surface-container/85 backdrop-blur-md border border-surface-container-high text-secondary flex items-center justify-center shadow-lg active:scale-90 transition-all hover:bg-surface-bright"
          title="Pusatkan ke Posisi Anak"
        >
          <span className={`material-symbols-outlined text-[18px] ${isSyncingGps ? 'animate-spin' : ''}`}>
            my_location
          </span>
        </button>
      </div>

      {/* Map Floating Bottom Bar: Route History Trigger */}
      <div className="absolute bottom-3 inset-x-3 z-30 flex items-center justify-between">
        <button
          type="button"
          onClick={onOpenRouteSheet}
          className="px-3 py-1.5 rounded-xl bg-surface-container-high/90 backdrop-blur-md border border-surface-container-highest shadow-xl flex items-center gap-2 text-on-surface hover:text-secondary transition-all active:scale-95"
        >
          <span className="material-symbols-outlined text-[18px] text-primary">route</span>
          <span className="font-label-sm text-[12px] font-bold">Riwayat Rute Hari Ini</span>
          <span className="px-1.5 py-0.2 rounded-full bg-secondary/15 text-secondary font-mono-metric text-[10px] font-bold">
            8.4 km
          </span>
        </button>

        <div className="px-2.5 py-1 rounded-xl bg-surface-container-lowest/80 backdrop-blur-md border border-surface-container-high text-[11px] font-mono-metric text-on-surface-variant flex items-center gap-1">
          <span className="material-symbols-outlined text-[14px] text-tertiary">near_me</span>
          <span>Menteng, Jakarta</span>
        </div>
      </div>
    </div>
  )
}

