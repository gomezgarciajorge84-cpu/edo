import React, { Suspense, lazy, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { SettingsProvider } from './context/SettingsContext'
import Sidebar from './components/Sidebar'
import SettingsModal from './components/SettingsModal'

const LandingPage = lazy(() => import('./pages/LandingPage'))
const AutoPage = lazy(() => import('./pages/AutoPage'))
const CivilPage = lazy(() => import('./pages/CivilPage'))
const SystemsPage = lazy(() => import('./pages/SystemsPage'))

function PageFallback() {
  return <div className="card">Cargando módulo…</div>
}

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  return (
    <SettingsProvider>
      <div className="appShell">
        <Sidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onOpenSettings={() => {
            setSidebarOpen(false)
            setSettingsOpen(true)
          }}
        />
        <div className="appMain">
          <header className="topbar">
            <button className="btn ghost" onClick={() => setSidebarOpen(true)}>☰</button>
            <div className="topbarTitle">Calculadora de Ecuaciones Diferenciales</div>
            <div style={{ width: 40 }} />
          </header>
          <main className="content">
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/calculadora" element={<Navigate to="/auto" replace />} />
                <Route path="/auto" element={<AutoPage />} />
                <Route path="/civil" element={<CivilPage />} />
                <Route path="/systems" element={<SystemsPage />} />
              </Routes>
            </Suspense>
          </main>
        </div>
        <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      </div>
    </SettingsProvider>
  )
}
