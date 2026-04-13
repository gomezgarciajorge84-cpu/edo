import React from 'react'

export default function NumericMeta({ data, domainLabel = 'x' }) {
  if (!data?.meta && !data?.warnings?.length) return null
  return (
    <div className="section" style={{ marginTop: 10 }}>
      <div className="sectionTitle">Detalle numérico</div>
      <div className="metaGrid">
        {data?.meta?.method && <div className="metaCard"><span className="muted">Método</span><b>{data.meta.method}</b></div>}
        {data?.meta?.gridKind && <div className="metaCard"><span className="muted">Malla</span><b>{data.meta.gridKind}</b></div>}
        {data?.meta?.inputStep !== undefined && <div className="metaCard"><span className="muted">h ingresado</span><b>{data.meta.inputStep}</b></div>}
        {data?.meta?.effectiveLastStep !== undefined && <div className="metaCard"><span className="muted">Último paso</span><b>{data.meta.effectiveLastStep}</b></div>}
        {data?.meta?.points !== undefined && <div className="metaCard"><span className="muted">Puntos</span><b>{data.meta.points}</b></div>}
        {data?.meta?.xEnd !== undefined && <div className="metaCard"><span className="muted">Extremo final</span><b>{domainLabel} = {data.meta.xEnd}</b></div>}
      </div>
      {data?.meta?.stepMeaning ? <div className="hint">{data.meta.stepMeaning}</div> : null}
      {Array.isArray(data?.warnings) && data.warnings.length > 0 ? <div className="warningsBox">{data.warnings.map((w, i) => <div key={i}>• {w}</div>)}</div> : null}
    </div>
  )
}
