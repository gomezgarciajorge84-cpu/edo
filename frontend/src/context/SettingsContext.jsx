import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

const SettingsContext = createContext(null)
const DEFAULTS = { apiBaseUrl: '', aiEnabled: false }

function inferDefaultApiBaseUrl() {
  const envBase = import.meta.env.VITE_API_BASE_URL
  if (envBase && String(envBase).trim()) return String(envBase).trim()
  return '/api'
}

export function SettingsProvider({ children }) {
  const [apiBaseUrl, setApiBaseUrl] = useState(() => localStorage.getItem('apiBaseUrl') ?? DEFAULTS.apiBaseUrl)
  const [aiEnabled, setAiEnabled] = useState(() => {
    const saved = localStorage.getItem('aiEnabled')
    return saved === null ? DEFAULTS.aiEnabled : saved === 'true'
  })

  const resolvedApiBaseUrl = useMemo(() => (apiBaseUrl?.trim() ? apiBaseUrl.trim().replace(/\/$/, '') : inferDefaultApiBaseUrl()), [apiBaseUrl])
  useEffect(() => { localStorage.setItem('apiBaseUrl', apiBaseUrl) }, [apiBaseUrl])
  useEffect(() => { localStorage.setItem('aiEnabled', String(aiEnabled)) }, [aiEnabled])

  const value = useMemo(() => ({ apiBaseUrl, setApiBaseUrl, resolvedApiBaseUrl, aiEnabled, setAiEnabled }), [apiBaseUrl, resolvedApiBaseUrl, aiEnabled])
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings debe usarse dentro de SettingsProvider')
  return ctx
}
