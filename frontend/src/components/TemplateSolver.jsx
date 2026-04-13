import React, { useMemo, useState } from 'react'
import Plot from 'react-plotly.js'
import { useSettings } from '../context/SettingsContext'
import { makeApi } from '../lib/api'
import MathDisplay from './MathDisplay'
import MathFieldInput from './MathFieldInput'
import NumericMeta from './NumericMeta'
import useIsCompact from '../hooks/useIsCompact'

export default function TemplateSolver({ title, subtitle, buildOde, params, paramDefs, illustration, initialValues = {}, modelNotes = [] }) {
  const { resolvedApiBaseUrl } = useSettings()
  const api = useMemo(() => makeApi(resolvedApiBaseUrl), [resolvedApiBaseUrl])

  const [p, setP] = useState(() => ({ ...params }))
  const [x0, setX0] = useState(initialValues.x0 ?? 0)
  const [y0, setY0] = useState(initialValues.y0 ?? 1)
  const [dy0, setDy0] = useState(initialValues.dy0 ?? 0)
  const [x1, setX1] = useState(initialValues.x1 ?? 10)
  const [h, setH] = useState(initialValues.h ?? 0.05)
  const [method, setMethod] = useState(initialValues.method ?? 'rk4')
  const [busy, setBusy] = useState(false)
  const [num, setNum] = useState(null)
  const [sym, setSym] = useState(null)
  const [err, setErr] = useState('')
  const isCompact = useIsCompact()

  const odeBuilt = useMemo(() => buildOde(p), [p, buildOde])
  const [editOde, setEditOde] = useState(false)
  const [odeText, setOdeText] = useState('')

  React.useEffect(() => {
    if (!editOde) setOdeText(odeBuilt)
  }, [odeBuilt, editOde])

  const ode = editOde ? odeText : odeBuilt
  const odeStr = String(ode)
  const isSecondOrder = useMemo(() => odeStr.includes("y''") || odeStr.includes('y″'), [odeStr])

  const [odeLatex, setOdeLatex] = useState('')
  const [icsLatex, setIcsLatex] = useState('')

  React.useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const r = await api.post('/latex', { kind: 'ode', value: ode })
        if (!alive) return
        if (r.data?.ok) setOdeLatex(r.data.latex || '')
        else setOdeLatex('')
      } catch {
        if (alive) setOdeLatex('')
      }
    })()
    return () => { alive = false }
  }, [ode, api])

  React.useEffect(() => {
    const parts = [
      `\\, ${isSecondOrder ? 'y' : 'y'}(${x0})=${y0}`,
      ...(isSecondOrder ? [`\\, y'(${x0})=${dy0}`] : []),
    ]
    setIcsLatex(parts.join(', '))
  }, [x0, y0, dy0, isSecondOrder])

  const onSim = async () => {
    setBusy(true)
    setErr('')
    try {
      const ics = isSecondOrder ? { x0, y0, dy0 } : { x0, y0 }
      const s = await api.post('/auto/solve', { ode, ics })
      setSym(s.data)
      const payload = { ode, x0, y0, x1, h, method }
      if (isSecondOrder) payload.dy0 = dy0
      const n = await api.post('/auto/num', payload)
      if (!n.data?.ok) throw new Error(n.data?.error || 'Error numérico')
      setNum(n.data)
    } catch (e) {
      setErr(e?.response?.data?.error || e?.message || 'Error')
    } finally {
      setBusy(false)
    }
  }

  const yEnd = useMemo(() => {
    if (!num?.y?.length) return null
    return num.y[num.y.length - 1]
  }, [num])

  const vEnd = useMemo(() => {
    if (!num?.yprime?.length) return null
    return num.yprime[num.yprime.length - 1]
  }, [num])

  return (
    <div className="card" style={{ marginTop: 14 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 14 }}>
        <div>
          <div className="cardTitle">{title}</div>
          <div className="hint">{subtitle}</div>
        </div>
        {illustration ? <div className="illus" aria-hidden="true">{illustration}</div> : null}
      </div>

      {(yEnd !== null || vEnd !== null) && (
        <div className="resultBanner" style={{ marginTop: 12 }}>
          <div className="resultTitle">Resultado principal</div>
          <div className="resultValue">
            {yEnd !== null ? (
              <span><b>y({x1})</b> ≈ {Number(yEnd).toPrecision(6)}</span>
            ) : null}
            {vEnd !== null ? (
              <span style={{ marginLeft: 14 }}><b>y'({x1})</b> ≈ {Number(vEnd).toPrecision(6)}</span>
            ) : null}
          </div>
        </div>
      )}

      <div className="section" style={{ marginTop: 12 }}>
        <div className="sectionTitle">1) Parámetros del modelo</div>
        {Array.isArray(modelNotes) && modelNotes.length > 0 ? (
          <div className="warningsBox" style={{ marginTop: 10 }}>
            {modelNotes.map((note, idx) => <div key={idx}>• {note}</div>)}
          </div>
        ) : null}
        <div className="grid3" style={{ marginTop: 10 }}>
          {(Array.isArray(paramDefs) ? paramDefs : Object.keys(p).map((k) => ({ key: k, label: k }))).map((def) => {
            const k = def.key
            const v = p[k]
            return (
              <div key={k}>
                <label className="label">{def.label}{def.unit ? ` (${def.unit})` : ''}</label>
                <input
                  className="input"
                  type="number"
                  value={v}
                  step={def.step || 'any'}
                  onChange={(e) => setP({ ...p, [k]: Number(e.target.value) })}
                />
                {def.help ? <div className="hint">{def.help}</div> : null}
              </div>
            )
          })}
        </div>
      </div>

      <div className="section" style={{ marginTop: 12 }}>
        <div className="sectionTitle">2) Ecuación diferencial</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginTop: 6 }}>
          <div className="muted">Se muestra en formato clásico (tipo pizarrón).</div>
          <button className={`toggle ${editOde ? 'on' : ''}`} onClick={() => setEditOde(!editOde)}>
            {editOde ? 'Editar: ON' : 'Editar: OFF'}
          </button>
        </div>

        {!editOde ? (
          <div style={{ marginTop: 8 }}>
            {odeLatex ? <MathDisplay latex={odeLatex} /> : <span className="mono">{ode}</span>}
          </div>
        ) : (
          <div style={{ marginTop: 8 }}>
            <MathFieldInput
              label="EDO (como en pizarrón)"
              value={odeText}
              onChange={setOdeText}
              placeholder="Ej: y'' + 0.6y' + 4y = 0"
              help="Puedes escribir con teclado normal o usar ⌨︎."
              height={52}
            />
          </div>
        )}
      </div>

      <div className="section" style={{ marginTop: 12 }}>
        <div className="sectionTitle">3) Condiciones iniciales</div>
        <div className="grid3" style={{ marginTop: 10 }}>
        <div>
          <label className="label">x0</label>
          <input className="input" type="number" value={x0} onChange={(e) => setX0(Number(e.target.value))} />
        </div>
        <div>
          <label className="label">y0</label>
          <input className="input" type="number" value={y0} onChange={(e) => setY0(Number(e.target.value))} />
        </div>
        <div>
          <label className="label">x1</label>
          <input className="input" type="number" value={x1} onChange={(e) => setX1(Number(e.target.value))} />
        </div>
        </div>

        {isSecondOrder && (
        <div className="grid3" style={{ marginTop: 10 }}>
          <div>
            <label className="label">dy0</label>
            <input className="input" type="number" value={dy0} onChange={(e) => setDy0(Number(e.target.value))} />
          </div>
          <div className="hint" style={{ gridColumn: 'span 2', alignSelf: 'end' }}>
            Para vibraciones/2º orden: dy0 = y'(x0)
          </div>
        </div>
      )}

        <div className="hint" style={{ marginTop: 10 }}>
          <span className="muted">Condición inicial (formato clásico)</span>
          <div style={{ marginTop: 6 }}>
            <MathDisplay latex={icsLatex} />
          </div>
        </div>
      </div>

      <div className="section" style={{ marginTop: 12 }}>
        <div className="sectionTitle">4) Simulación numérica</div>
        <div className="grid3" style={{ marginTop: 10 }}>
        <div>
          <label className="label">h</label>
          <input className="input" type="number" value={h} step="0.01" onChange={(e) => setH(Number(e.target.value))} />
        </div>
        <div>
          <label className="label">Método</label>
          <select className="input" value={method} onChange={(e) => setMethod(e.target.value)}>
            <option value="rk4">RK4</option>
            <option value="heun">Heun</option>
            <option value="euler">Euler</option>
            <option value="rk45">RK45</option>
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'end', gap: 10 }}>
          <button className="btn" onClick={onSim} disabled={busy}>{busy ? 'Procesando…' : 'Simular'}</button>
        </div>
      </div>
      </div>

      {err && <div className="errorBox">{err}</div>}
      <NumericMeta data={num} domainLabel="x" />

      <div className="grid2" style={{ marginTop: 14 }}>
        <div className="card" style={{ background: 'rgba(255,255,255,0.03)' }}>
          <div className="cardTitle">Gráfica</div>
          <div className="plotWrap" style={{ height: 280 }}>
            <Plot
              data={num?.x ? [{ x: num.x, y: num.y, type: 'scatter', mode: 'lines', name: 'y' }] : []}
              layout={{
                paper_bgcolor: 'rgba(0,0,0,0)',
                plot_bgcolor: '#141a22',
                font: { color: 'rgba(255,255,255,0.85)' },
                margin: { l: 50, r: 20, t: 20, b: 45 },
                xaxis: { gridcolor: 'rgba(255,255,255,0.12)' },
                yaxis: { gridcolor: 'rgba(255,255,255,0.12)' },
                dragmode: isCompact ? false : 'zoom'
              }}
              config={{ displayModeBar: false, displaylogo: false, responsive: true, scrollZoom: false, doubleClick: false, staticPlot: isCompact }}
              style={{ width: '100%', height: '100%' }}
              useResizeHandler
            />
          </div>
        </div>

        <div className="card" style={{ background: 'rgba(255,255,255,0.03)' }}>
          <div className="cardTitle">Solución simbólica</div>
          {!sym ? (
            <div className="muted">—</div>
          ) : sym.ok ? (
            <div>
              <MathDisplay latex={sym.latex || ''} />
              <div className="hint" style={{ marginTop: 8 }}>
                Texto (para copiar): <span className="mono small">{sym.solution}</span>
              </div>
            </div>
          ) : (
            <div className="errorBox">{sym.error}</div>
          )}
        </div>
      </div>
    </div>
  )
}
