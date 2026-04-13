import React, { useMemo } from 'react'

function renderInline(text) {
  const safe = String(text ?? '')
  const parts = safe.split(/(\*\*.*?\*\*)/g).filter(Boolean)
  return parts.map((part, idx) => {
    const match = part.match(/^\*\*(.*)\*\*$/)
    if (match) return <strong key={idx}>{match[1]}</strong>
    return <React.Fragment key={idx}>{part}</React.Fragment>
  })
}

function normalizeTitle(line, index) {
  const raw = String(line || '').trim().replace(/^#+\s*/, '')
  if (!raw) return `Paso ${index + 1}`
  return raw.replace(/^(\d+[\.):-]?\s*)/, '').trim()
}

function splitSections(text) {
  const lines = String(text ?? '').split(/\r?\n/)
  const sections = []
  let current = null

  const pushCurrent = () => {
    if (!current) return
    const body = current.body.join('\n').trim()
    sections.push({ title: current.title, body })
    current = null
  }

  for (const line of lines) {
    const trimmed = line.trim()
    const isHeading = /^##+\s+/.test(trimmed) || /^((paso|step)\s*\d+|\d+[\.)])\s+/i.test(trimmed) || /^(clasificaci[oó]n|m[eé]todo|soluci[oó]n final|verificaci[oó]n breve)\s*:?$/i.test(trimmed)
    if (isHeading) {
      pushCurrent()
      current = { title: normalizeTitle(trimmed, sections.length), body: [] }
      continue
    }
    if (!current) current = { title: `Paso ${sections.length + 1}`, body: [] }
    current.body.push(line)
  }
  pushCurrent()

  return sections.filter((section) => section.title || section.body)
}

export default function AiExplanation({ text, model }) {
  const sections = useMemo(() => splitSections(text), [text])

  return (
    <div className="aiExplain">
      {model ? <div className="aiBadge">Generado con {model}</div> : null}
      <div className="aiExplainGrid">
        {sections.length ? sections.map((section, idx) => (
          <div key={`${section.title}-${idx}`} className="aiStepCard">
            <div className="aiStepTitle">{section.title}</div>
            <div className="aiStepBody">
              {String(section.body || '').split('\n').filter((line, lineIdx, arr) => line.trim() || arr.length === 1).map((line, lineIdx) => (
                <p key={lineIdx}>{renderInline(line)}</p>
              ))}
            </div>
          </div>
        )) : (
          <div className="aiStepCard">
            <div className="aiStepTitle">Explicación</div>
            <div className="aiStepBody">
              {String(text ?? '').split('\n').map((line, idx) => <p key={idx}>{renderInline(line)}</p>)}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
