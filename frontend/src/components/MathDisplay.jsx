import React, { useEffect, useRef } from 'react'
import 'mathlive'

export default function MathDisplay({ latex, className = '', inline = false }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.readOnly = true
    el.value = latex || ''
  }, [latex])

  return (
    // eslint-disable-next-line react/no-unknown-property
    <math-field
      ref={ref}
      class={`mathDisplay ${inline ? 'inline' : ''} ${className}`}
      read-only
    />
  )
}
