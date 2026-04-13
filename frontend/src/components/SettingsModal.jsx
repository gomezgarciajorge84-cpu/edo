import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useSettings } from '../context/SettingsContext'
import { makeApi } from '../lib/api'

export default function SettingsModal({ open, onClose }) {
  const { apiBaseUrl, setApiBaseUrl, resolvedApiBaseUrl, aiEnabled, setAiEnabled } = useSettings()
  const [health, setHealth] = useState({ status: '—', message: '—', aiConfigured: false, environment: '—' })
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    if (!open) return
    const run = async () => {
      try {
        setChecking(true)
        const api = makeApi(resolvedApiBaseUrl)
        const { data } = await api.get('/health')
        setHealth({ status: data?.status ?? 'OK', message: data?.message ?? '', aiConfigured: Boolean(data?.aiConfigured), environment: data?.environment ?? '—' })
      } catch (e) {
        setHealth({ status: 'ERROR', message: e?.message ?? 'No se pudo conectar', aiConfigured: false, environment: '—' })
      } finally {
        setChecking(false)
      }
    }
    run()
  }, [open, resolvedApiBaseUrl])

  if (!open) return null
  return (
    <>
      <motion.div className="backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <div className="modalViewport" role="dialog" aria-modal="true" aria-label="Configuración">
        <motion.div
          className="modalPanel"
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: 0.18 }}
        >
          <div className="modalHeader">
            <div>
              <div className="modalTitle">Configuración</div>
              <div className="modalSub">Backend, IA opcional y despliegue</div>
            </div>
            <button className="btn ghost modalClose" onClick={onClose} aria-label="Cerrar configuración">✕</button>
          </div>
          <div className="grid2 modalGrid">
            <div className="card">
              <div className="cardTitle">Backend</div>
              <div className="row"><span className="muted">URL resuelta</span><span className="mono">{resolvedApiBaseUrl}</span></div>
              <div className="row"><span className="muted">Estado</span><span className={`pill ${health.status === 'OK' ? 'ok' : health.status === '—' ? '' : 'bad'}`}>{checking ? 'Revisando…' : health.status}</span></div>
              <div className="row"><span className="muted">Mensaje</span><span>{health.message}</span></div>
              <div className="row"><span className="muted">Entorno</span><span>{health.environment}</span></div>
              <div style={{ marginTop: 10 }}>
                <label className="label">Forzar URL (opcional)</label>
                <input className="input" value={apiBaseUrl} onChange={(e) => setApiBaseUrl(e.target.value)} placeholder="Ej: http://localhost:5000/api" />
                <div className="hint">Si lo dejas vacío, la app usa <span className="mono">/api</span>. Eso funciona mejor con Vite proxy y con Docker + Nginx.</div>
              </div>
            </div>
            <div className="card">
              <div className="cardTitle">IA (opcional)</div>
              <div className="hint">La explicación matemática básica ya funciona sin IA. Si activas IA, el backend usa tu variable de entorno y no expone la key en el frontend.</div>
              <div className="row"><span className="muted">Backend con key</span><span className={`pill ${health.aiConfigured ? 'ok' : 'bad'}`}>{health.aiConfigured ? 'Sí' : 'No'}</span></div>
              <div className="toggleRow">
                <button className={`toggle ${aiEnabled ? 'on' : ''}`} onClick={() => setAiEnabled(!aiEnabled)}>{aiEnabled ? 'IA Activada' : 'IA Desactivada'}</button>
              </div>
              <div className="hint">En despliegue usa variables de entorno del contenedor. Evita subir <span className="mono">.env</span> con la key real.</div>
            </div>
          </div>
          <div className="modalFooter"><button className="btn" onClick={onClose}>Listo</button></div>
        </motion.div>
      </div>
    </>
  )
}
