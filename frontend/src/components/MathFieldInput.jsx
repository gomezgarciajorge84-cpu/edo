import React, { useEffect, useMemo, useRef } from 'react'
import 'mathlive'
import useIsCompact from '../hooks/useIsCompact'

function latexToAsciiMath(mf) {
  try {
    return mf.getValue('ascii-math')
  } catch {
    return mf.value || ''
  }
}

export default function MathFieldInput({
  label,
  value,
  onChange,
  placeholder = '',
  help,
  height = 44,
}) {
  const ref = useRef(null)
  const isCompact = useIsCompact(768)
  const aria = useMemo(() => label || 'Entrada matemática', [label])

  useEffect(() => {
    if (isCompact) return undefined
    const el = ref.current
    if (!el) return undefined

    el.setOptions?.({
      virtualKeyboardMode: 'manual',
      virtualKeyboards: 'numeric symbols functions',
    })

    if (typeof value === 'string' && value !== el.value) {
      el.value = value
    }

    const handleInput = () => {
      onChange?.(latexToAsciiMath(el).trim())
    }

    const handleFocus = () => {
      try {
        window?.mathVirtualKeyboard?.show?.()
      } catch {}
    }

    el.addEventListener('input', handleInput)
    el.addEventListener('focus', handleFocus)
    return () => {
      el.removeEventListener('input', handleInput)
      el.removeEventListener('focus', handleFocus)
    }
  }, [isCompact, value, onChange])

  return (
    <div>
      {label && <label className="label">{label}</label>}
      {isCompact ? (
        <textarea
          className="textarea mathPlainInput"
          aria-label={aria}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          inputMode="text"
          style={{ minHeight: Math.max(88, height + 18) }}
        />
      ) : (
        <div className="mathInputWrap" style={{ height }}>
          {/* eslint-disable-next-line react/no-unknown-property */}
          <math-field
            ref={ref}
            class="mathField"
            aria-label={aria}
            placeholder={placeholder}
          />
          <button
            type="button"
            className="kbdBtn"
            title="Teclado matemático"
            onClick={() => {
              try {
                window?.mathVirtualKeyboard?.show?.()
                ref.current?.focus?.()
              } catch {}
            }}
          >
            ⌨︎
          </button>
        </div>
      )}
      {help && <div className="hint" style={{ marginTop: 6 }}>{help}</div>}
    </div>
  )
}
