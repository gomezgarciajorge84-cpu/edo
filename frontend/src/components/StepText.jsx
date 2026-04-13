import React from 'react'

function renderBold(text) {
  const parts = String(text ?? '').split(/(\*\*.*?\*\*)/g).filter(Boolean)
  return parts.map((part, idx) => {
    const match = part.match(/^\*\*(.*)\*\*$/)
    if (match) return <strong key={idx}>{match[1]}</strong>
    return <React.Fragment key={idx}>{part}</React.Fragment>
  })
}

export default function StepText({ text }) {
  return (
    <div className="stepText">
      {String(text ?? '').split('\n').map((line, idx) => <div key={idx}>{renderBold(line)}</div>)}
    </div>
  )
}
