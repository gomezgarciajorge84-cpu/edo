import React, { useMemo, useState } from 'react'
import Plot from 'react-plotly.js'
import { motion } from 'framer-motion'
import { useSettings } from '../context/SettingsContext'
import { makeApi } from '../lib/api'
import MathFieldInput from '../components/MathFieldInput'
import MathDisplay from '../components/MathDisplay'
import StepText from '../components/StepText'
import AiExplanation from '../components/AiExplanation'
import NumericMeta from '../components/NumericMeta'
import useIsCompact from '../hooks/useIsCompact'

const METHODS = [
  { key: 'rk4', label: 'RK4' },
  { key: 'heun', label: 'Heun' },
  { key: 'euler', label: 'Euler' },
  { key: 'rk45', label: 'RK45' }
]

function odeLooksSecondOrder(ode, classInfo) {
  const s = String(ode || '')
  return s.includes("y''") || s.includes('y″') || (classInfo?.order ?? 0) >= 2
}

export default function AutoPage() {
  const { resolvedApiBaseUrl, aiEnabled } = useSettings()
  const api = useMemo(() => makeApi(resolvedApiBaseUrl), [resolvedApiBaseUrl])

  const [ode, setOde] = useState("y' = x - y")
  const [x0, setX0] = useState(0)
  const [y0, setY0] = useState(1)
  const [dy0, setDy0] = useState(0)
  const [x1, setX1] = useState(10)
  const [h, setH] = useState(0.1)
  const [method, setMethod] = useState('rk4')
  const [proMode, setProMode] = useState(false)
  const [manualKind, setManualKind] = useState('auto')
  const [busy, setBusy] = useState(false)
  const [classInfo, setClassInfo] = useState(null)
  const [sym, setSym] = useState(null)
  const [steps, setSteps] = useState(null)
  const [aiSteps, setAiSteps] = useState(null)
  const [num, setNum] = useState(null)
  const [compare, setCompare] = useState(false)
  const [compareSeries, setCompareSeries] = useState([])
  const [errorMsg, setErrorMsg] = useState('')
  const [graphMode, setGraphMode] = useState('y')
  const isCompact = useIsCompact()

  const runClassify = async () => {
    const { data } = await api.post('/auto/classify', { ode })
    setClassInfo(data)
    return data
  }

  const runSymbolic = async (detectedInfo) => {
    const ics = odeLooksSecondOrder(ode, detectedInfo) ? { x0, y0, dy0 } : { x0, y0 }
    const { data } = await api.post('/auto/solve', { ode, ics })
    setSym(data)
    return data
  }

  const runSteps = async () => {
    const { data } = await api.post('/auto/steps', { ode })
    setSteps(data)
    return data
  }

  const runAiSteps = async (detectedInfo) => {
    setAiSteps(null)
    const kind = proMode && manualKind !== 'auto' ? manualKind : (detectedInfo?.type || null)
    const { data } = await api.post('/auto/ai_steps', { ode, kind })
    setAiSteps(data)
    return data
  }

  const runNumeric = async (m, detectedInfo) => {
    const payload = { ode, x0, y0, x1, h, method: m }
    if (odeLooksSecondOrder(ode, detectedInfo)) payload.dy0 = dy0
    const { data } = await api.post('/auto/num', payload)
    if (!data?.ok) throw new Error(data?.error || 'Error numérico')
    return data
  }

  const onSimulate = async () => {
    setBusy(true)
    setErrorMsg('')
    try {
      const detectedInfo = await runClassify()
      await runSymbolic(detectedInfo)
      if (aiEnabled) {
        await runAiSteps(detectedInfo)
        setSteps(null)
      } else {
        await runSteps()
        setAiSteps(null)
      }
      if (!compare) {
        const r = await runNumeric(method, detectedInfo)
        setNum(r)
        setCompareSeries([])
      } else {
        const series = []
        let firstResult = null
        for (const m of METHODS) {
          try {
            const r = await runNumeric(m.key, detectedInfo)
            if (!firstResult) firstResult = r
            series.push({ method: m.label, x: r.x, y: r.y })
          } catch {
            // seguir con las demás
          }
        }
        setCompareSeries(series)
        setNum(firstResult)
      }
    } catch (e) {
      setErrorMsg(e?.message || 'Error')
    } finally {
      setBusy(false)
    }
  }

  const exportPdf = async () => {
    setErrorMsg('')
    try {
      const payload = {
        title: 'Reporte • Modo Automático',
        ode,
        method: compare ? 'Comparación' : method,
        summary: {
          'Tipo detectado': classInfo?.type || '—',
          'Orden': classInfo?.order ?? '—',
          x0,
          y0,
          x1,
          h,
          'Paso interpretado': num?.meta?.stepMeaning || '—'
        },
        series: num?.x && num?.y ? { x: num.x, y: num.y } : null
      }
      const res = await api.post('/report/pdf', payload, { responseType: 'blob' })
      const blob = new Blob([res.data], { type: 'application/pdf' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'reporte_edo.pdf'
      a.click()
      window.URL.revokeObjectURL(url)
    } catch (e) {
      setErrorMsg(e?.message || 'Error al exportar')
    }
  }

  const plotData = useMemo(() => {
    if (graphMode === 'phase' && num?.y && num?.yprime) return [{ x: num.y, y: num.yprime, type: 'scatter', mode: 'lines', name: "(y, y')" }]
    if (compare && compareSeries.length) return compareSeries.map((s) => ({ x: s.x, y: s.y, type: 'scatter', mode: 'lines', name: s.method }))
    if (num?.x && num?.y) return [{ x: num.x, y: num.y, type: 'scatter', mode: 'lines', name: 'y(x)' }]
    return []
  }, [num, compare, compareSeries, graphMode])

  const isSecondOrder = odeLooksSecondOrder(ode, classInfo)

  return (
    <div className="page">
      <div className="pageHeader">
        <div>
          <div className="pageTitle">Modo Automático</div>
          <div className="pageSub">Detección de tipo, solución simbólica, simulación numérica, comparación y paso a paso.</div>
        </div>
        <div className="pageActions">
          <button className="btn secondary" onClick={exportPdf} disabled={!num?.x}>Exportar PDF</button>
          <button className="btn" onClick={onSimulate} disabled={busy}>{busy ? 'Procesando…' : 'Simular'}</button>
        </div>
      </div>

      <div className="grid2">
        <div className="card">
          <div className="cardTitle">Ecuación</div>
          <MathFieldInput
            label="EDO (como en pizarrón)"
            value={ode}
            onChange={setOde}
            placeholder="Ej: y' + y = x"
            help="Ya acepta formas como 0.6y, 4y, xy', y′, y″, senos, cosenos y potencias escritas de forma natural."
            height={56}
          />
          <div className="grid3" style={{ marginTop: 10 }}>
            <div><label className="label">x0</label><input className="input" type="number" value={x0} onChange={(e) => setX0(Number(e.target.value))} /></div>
            <div><label className="label">y0</label><input className="input" type="number" value={y0} onChange={(e) => setY0(Number(e.target.value))} /></div>
            <div><label className="label">x1</label><input className="input" type="number" value={x1} onChange={(e) => setX1(Number(e.target.value))} /></div>
          </div>
          <div className="grid3" style={{ marginTop: 10 }}>
            <div><label className="label">dy0 (si hay y'')</label><input className="input" type="number" value={dy0} onChange={(e) => setDy0(Number(e.target.value))} disabled={!isSecondOrder} /></div>
            <div><label className="label">Modo profesional</label><button className={`toggle ${proMode ? 'on' : ''}`} onClick={() => setProMode(!proMode)}>{proMode ? 'ON' : 'OFF'}</button></div>
            <div>
              <label className="label">Tipo (manual)</label>
              <select className="input" value={manualKind} onChange={(e) => setManualKind(e.target.value)} disabled={!proMode}>
                <option value="auto">Auto</option>
                <option value="primer_orden_lineal">1er orden lineal</option>
                <option value="primer_orden_separable">1er orden separable</option>
                <option value="primer_orden_exacta">1er orden exacta</option>
                <option value="primer_orden_bernoulli">Bernoulli</option>
                <option value="cauchy_euler">Cauchy–Euler</option>
                <option value="orden_superior">Orden superior</option>
              </select>
            </div>
          </div>
          <div className="grid3" style={{ marginTop: 10 }}>
            <div><label className="label">Paso h</label><input className="input" type="number" value={h} step="0.01" onChange={(e) => setH(Number(e.target.value))} /></div>
            <div><label className="label">Método</label><select className="input" value={method} onChange={(e) => setMethod(e.target.value)} disabled={compare}>{METHODS.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}</select></div>
            <div><label className="label">Comparar</label><button className={`toggle ${compare ? 'on' : ''}`} onClick={() => setCompare(!compare)}>{compare ? 'ON' : 'OFF'}</button></div>
          </div>
          {errorMsg && <div className="errorBox">{errorMsg}</div>}
          <div className="hint" style={{ marginTop: 10 }}>Tip: ahora el solver ajusta automáticamente el último paso para terminar exactamente en <span className="mono">x1</span>.</div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div className="cardTitle">Gráfica</div>
            {num?.yprime && !compare && (
              <div className="seg">
                <button className={`segBtn ${graphMode === 'y' ? 'active' : ''}`} onClick={() => setGraphMode('y')}>y(x)</button>
                <button className={`segBtn ${graphMode === 'phase' ? 'active' : ''}`} onClick={() => setGraphMode('phase')}>Fase (y vs y')</button>
              </div>
            )}
          </div>
          <div className="plotWrap">
            <Plot
              data={plotData}
              layout={{ paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: '#141a22', font: { color: 'rgba(255,255,255,0.85)' }, margin: { l: 50, r: 20, t: 20, b: 45 }, xaxis: { title: graphMode === 'phase' ? 'y' : 'x', gridcolor: 'rgba(255,255,255,0.12)', zerolinecolor: 'rgba(255,255,255,0.12)' }, yaxis: { title: graphMode === 'phase' ? "y'" : 'y', gridcolor: 'rgba(255,255,255,0.12)', zerolinecolor: 'rgba(255,255,255,0.12)' }, legend: { bgcolor: 'rgba(0,0,0,0)' }, dragmode: isCompact ? false : 'zoom' }}
              config={{ displayModeBar: false, displaylogo: false, responsive: true, scrollZoom: false, doubleClick: false, staticPlot: isCompact }}
              style={{ width: '100%', height: '100%' }}
              useResizeHandler
            />
          </div>
          <NumericMeta data={num} domainLabel="x" />
        </div>
      </div>

      <div className="grid2" style={{ marginTop: 14 }}>
        <motion.div className="card" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
          <div className="cardTitle">Resultados</div>
          <div className="pillRow"><span className="pill">Orden: {classInfo?.order ?? '—'}</span><span className="pill">Tipo: {classInfo?.type ?? '—'}</span></div>
          {classInfo?.notes?.length ? <div className="hint" style={{ marginTop: 8 }}>{classInfo.notes.join(' • ')}</div> : null}
          <div className="section">
            <div className="sectionTitle">Solución simbólica</div>
            {!sym ? <div className="muted">—</div> : sym.ok ? <div><MathDisplay latex={sym.latex || ''} /><div className="hint" style={{ marginTop: 8 }}>Texto (para copiar): <span className="mono small">{sym.solution}</span></div></div> : <div className="errorBox">{sym.error}</div>}
          </div>
        </motion.div>

        <motion.div className="card" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, delay: 0.05 }}>
          <div className="cardTitle">{aiEnabled ? 'Paso a paso con IA' : 'Paso a paso'}</div>
          {aiEnabled ? (
            !aiSteps ? <div className="muted">—</div> : aiSteps.ok ? <AiExplanation text={aiSteps.text} model={aiSteps.model} /> : <div className="errorBox">{aiSteps.error}</div>
          ) : (
            !steps ? <div className="muted">—</div> : steps.ok ? <div className="steps">{steps.steps.map((s, idx) => <div key={idx} className="stepItem"><StepText text={s} /></div>)}</div> : <div className="errorBox">{steps.error}</div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
