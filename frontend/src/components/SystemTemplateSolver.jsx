import React, { useMemo, useState } from 'react'
import Plot from 'react-plotly.js'
import { useSettings } from '../context/SettingsContext'
import { makeApi } from '../lib/api'
import MathDisplay from './MathDisplay'
import MathFieldInput from './MathFieldInput'
import NumericMeta from './NumericMeta'
import useIsCompact from '../hooks/useIsCompact'

export default function SystemTemplateSolver({ title, subtitle, vars, buildEqs, params, defaultY0, paramDefs, illustration }) {
  const { resolvedApiBaseUrl } = useSettings()
  const api = useMemo(() => makeApi(resolvedApiBaseUrl), [resolvedApiBaseUrl])

  const [p, setP] = useState(() => ({ ...params }))
  const [t0, setT0] = useState(0)
  const [t1, setT1] = useState(10)
  const [h, setH] = useState(0.05)
  const [method, setMethod] = useState('rk4')
  const [y0, setY0] = useState(() => ({ ...(defaultY0 || {}) }))

  const [busy, setBusy] = useState(false)
  const [res, setRes] = useState(null)
  const [err, setErr] = useState('')
  const isCompact = useIsCompact()

  const eqsBuilt = useMemo(() => buildEqs(p), [p, buildEqs])
  const [editEqs, setEditEqs] = useState(false)
  const [eqText, setEqText] = useState({})

  React.useEffect(() => {
    if (!editEqs) setEqText(eqsBuilt)
  }, [eqsBuilt, editEqs])

  const eqs = editEqs ? eqText : eqsBuilt

  const [sysLatex, setSysLatex] = useState('')

  React.useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const pieces = []
        for (const v of vars) {
          const rhs = eqs[v]
          // Para sistemas, mostramos variables como símbolos (x1, x2, ...), no como funciones.
          const r = await api.post('/latex', { kind: 'expr', value: rhs, xvar: 't', yvar: '' })
          if (!alive) return
          const rhsLatex = r.data?.ok ? r.data.latex : ''
          // d v / dt = rhs
          pieces.push(`\\frac{d${v}}{dt} = ${rhsLatex || rhs}`)
        }
        setSysLatex(pieces.join('\\\\'))
      } catch {
        if (alive) setSysLatex('')
      }
    })()
    return () => { alive = false }
  }, [api, eqs, vars])

  const onSim = async () => {
    setBusy(true)
    setErr('')
    try {
      const payload = { eqs, y0, t0, t1, h, method, tvar: 't' }
      const r = await api.post('/system/num', payload)
      if (!r.data?.ok) throw new Error(r.data?.error || 'Error')
      setRes(r.data)
    } catch (e) {
      setRes(null)
      setErr(e?.response?.data?.error || e?.message || 'Error')
    } finally {
      setBusy(false)
    }
  }

  const timeData = useMemo(() => {
    if (!res?.t) return []
    return vars.map((v) => ({ x: res.t, y: res[v], type: 'scatter', mode: 'lines', name: v }))
  }, [res, vars])

  const phaseData = useMemo(() => {
    if (!res?.phase) return []
    return [{ x: res.phase.x, y: res.phase.y, type: 'scatter', mode: 'lines', name: 'trayectoria' }]
  }, [res])

  const endVals = useMemo(() => {
    if (!res?.t?.length) return null
    const idx = res.t.length - 1
    const out = {}
    for (const v of vars) out[v] = Array.isArray(res[v]) ? res[v][idx] : null
    return out
  }, [res, vars])

  return (
    <div className="card" style={{ marginTop: 14 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 14 }}>
        <div>
          <div className="cardTitle">{title}</div>
          <div className="hint">{subtitle}</div>
        </div>
        {illustration ? <div className="illus" aria-hidden="true">{illustration}</div> : null}
      </div>

      {endVals && (
        <div className="resultBanner" style={{ marginTop: 12 }}>
          <div className="resultTitle">Resultado principal</div>
          <div className="resultValue">
            {vars.map((v) => (
              <span key={v} style={{ marginRight: 14 }}><b>{v}({t1})</b> ≈ {Number(endVals[v]).toPrecision(6)}</span>
            ))}
          </div>
        </div>
      )}

      <div className="section" style={{ marginTop: 12 }}>
        <div className="sectionTitle">1) Ecuaciones del sistema</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div className="muted">Ecuaciones</div>
          <button className={`toggle ${editEqs ? 'on' : ''}`} onClick={() => setEditEqs(!editEqs)}>
            {editEqs ? 'Editar: ON' : 'Editar: OFF'}
          </button>
        </div>

        {editEqs && (
          <div className="grid2" style={{ marginTop: 10 }}>
            {vars.map((v) => (
              <MathFieldInput
                key={v}
                label={`d${v}/dt =`}
                value={eqText[v] ?? ''}
                onChange={(val) => setEqText({ ...eqText, [v]: val })}
                placeholder={`Ej: -a*${v} + b*${vars.find((u) => u !== v) || v}`}
                help="Teclado normal o ⌨︎"
                height={52}
              />
            ))}
          </div>
        )}
      </div>

      <div className="section" style={{ marginTop: 12 }}>
        <div className="sectionTitle">2) Parámetros</div>
        <div className="grid3" style={{ marginTop: 10 }}>
          {(Array.isArray(paramDefs) ? paramDefs : Object.keys(p).map((k) => ({ key: k, label: k }))).map((def) => {
            const k = def.key
            const v = p[k]
            return (
              <div key={k}>
                <label className="label">{def.label}{def.unit ? ` (${def.unit})` : ''}</label>
                <input className="input" type="number" value={v} onChange={(e) => setP({ ...p, [k]: Number(e.target.value) })} />
                {def.help ? <div className="hint">{def.help}</div> : null}
              </div>
            )
          })}
        </div>
      </div>

      <div className="section" style={{ marginTop: 12 }}>
        <div className="sectionTitle">3) Condiciones iniciales</div>
        <div className="grid3" style={{ marginTop: 10 }}>
        {vars.map((v) => (
          <div key={v}>
            <label className="label">{v}(t0)</label>
            <input className="input" type="number" value={y0[v] ?? 0} onChange={(e) => setY0({ ...y0, [v]: Number(e.target.value) })} />
          </div>
        ))}
        </div>

        <div className="grid3" style={{ marginTop: 10 }}>
        <div>
          <label className="label">t0</label>
          <input className="input" type="number" value={t0} onChange={(e) => setT0(Number(e.target.value))} />
        </div>
        <div>
          <label className="label">t1</label>
          <input className="input" type="number" value={t1} onChange={(e) => setT1(Number(e.target.value))} />
        </div>
        <div>
          <label className="label">h</label>
          <input className="input" type="number" value={h} step="0.01" onChange={(e) => setH(Number(e.target.value))} />
        </div>
        </div>
      </div>

      <div className="section" style={{ marginTop: 12 }}>
        <div className="sectionTitle">4) Simulación numérica</div>
        <div className="grid3" style={{ marginTop: 10 }}>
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

        <div className="hint" style={{ marginTop: 10 }}>
          <div className="muted">Sistema (formato clásico)</div>
          <div style={{ marginTop: 6 }}>
            {sysLatex ? <MathDisplay latex={sysLatex} block /> : <span className="mono">{vars.map((v) => `${v}' = ${eqs[v]}`).join(' ; ')}</span>}
          </div>
        </div>
      </div>

      {err && <div className="errorBox">{err}</div>}
      <NumericMeta data={res ? { meta: res.meta, warnings: res.warnings } : null} domainLabel="t" />

      <div className="grid2" style={{ marginTop: 14 }}>
        <div className="card" style={{ background: 'rgba(255,255,255,0.03)' }}>
          <div className="cardTitle">Series de tiempo</div>
          <div className="plotWrap" style={{ height: 280 }}>
            <Plot
              data={timeData}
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
          <div className="cardTitle">Plano fase (2 variables)</div>
          <div className="plotWrap" style={{ height: 280 }}>
            <Plot
              data={phaseData}
              layout={{
                paper_bgcolor: 'rgba(0,0,0,0)',
                plot_bgcolor: '#141a22',
                font: { color: 'rgba(255,255,255,0.85)' },
                margin: { l: 50, r: 20, t: 20, b: 45 },
                xaxis: { title: vars[0], gridcolor: 'rgba(255,255,255,0.12)' },
                yaxis: { title: vars[1], gridcolor: 'rgba(255,255,255,0.12)' },
                dragmode: isCompact ? false : 'zoom'
              }}
              config={{ displayModeBar: false, displaylogo: false, responsive: true, scrollZoom: false, doubleClick: false, staticPlot: isCompact }}
              style={{ width: '100%', height: '100%' }}
              useResizeHandler
            />
          </div>
        </div>
      </div>
    </div>
  )
}
