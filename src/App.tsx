import React from 'react'
import { AppProvider, useApp } from './context/AppContext'
import { Header } from './components/Header'
import { BottomNav } from './components/BottomNav'
import { DeviceModeBanner } from './components/DeviceModeBanner'
import { Toast } from './components/Toast'
import { RouteHistorySheet } from './components/RouteHistorySheet'
import { LiveScreenModal } from './components/LiveScreenModal'
import { ListenAudioModal } from './components/ListenAudioModal'

// Parent Views
import { LocationView } from './views/parent/LocationView'
import { ScreenTimeView } from './views/parent/ScreenTimeView'
import { AiAlertsView } from './views/parent/AiAlertsView'
import { PairingView } from './views/parent/PairingView'

// Child View
import { ChildSentinelView } from './views/child/ChildSentinelView'

const MainContent: React.FC = () => {
  const {
    deviceMode,
    currentTab,
    isRouteSheetOpen,
    setIsRouteSheetOpen,
    isLiveScreenOpen,
    setIsLiveScreenOpen,
    isListenAudioOpen,
    setIsListenAudioOpen,
  } = useApp()

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col selection:bg-primary-container selection:text-on-primary-container">
      {/* Device Mode Persona Switcher Banner (HP Orang Tua vs HP Anak) */}
      <DeviceModeBanner />

      {/* Main App Top Navigation Bar */}
      <Header />

      {/* Body Content Area */}
      <main className="flex-1 w-full pt-20">
        {deviceMode === 'parent' ? (
          <>
            {currentTab === 'lokasi' && <LocationView />}
            {currentTab === 'screen-time' && <ScreenTimeView />}
            {currentTab === 'peringatan-ai' && <AiAlertsView />}
            {currentTab === 'perangkat' && <PairingView />}
          </>
        ) : (
          /* Child Sentinel Mode */
          <ChildSentinelView />
        )}
      </main>

      {/* Parent App Bottom Navigation */}
      {deviceMode === 'parent' && <BottomNav />}

      {/* Modals & Overlays */}
      <RouteHistorySheet
        isOpen={isRouteSheetOpen}
        onClose={() => setIsRouteSheetOpen(false)}
      />
      <LiveScreenModal
        isOpen={isLiveScreenOpen}
        onClose={() => setIsLiveScreenOpen(false)}
      />
      <ListenAudioModal
        isOpen={isListenAudioOpen}
        onClose={() => setIsListenAudioOpen(false)}
      />

      {/* Global Toast Alert */}
      <Toast />
    </div>
  )
}

export const App: React.FC = () => {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  )
}

export default App

