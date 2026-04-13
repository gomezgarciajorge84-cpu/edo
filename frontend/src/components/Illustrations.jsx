import React from 'react'

// Simple inline SVG illustrations to give "vida" to Civil/Sistemas modules.
// Kept lightweight (no external assets).

export function IllusSpring() {
  return (
    <svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="12" width="22" height="56" rx="8" fill="rgba(255,255,255,0.10)" />
      <path d="M30 22 L45 22 L50 14 L60 30 L70 14 L80 30 L90 14 L98 22 L112 22" stroke="rgba(140,180,255,0.95)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="98" y="16" width="14" height="52" rx="6" fill="rgba(255,255,255,0.10)" />
      {/* masa oscilando */}
      <g>
        <circle cx="60" cy="54" r="10" fill="rgba(255,255,255,0.12)" />
        <animateTransform attributeName="transform" type="translate" values="0 -2; 0 2; 0 -2" dur="1.4s" repeatCount="indefinite" />
      </g>
    </svg>
  )
}

export function IllusTank() {
  return (
    <svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg">
      <rect x="28" y="10" width="64" height="60" rx="12" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.12)" />
      {/* nivel de agua animado */}
      <path d="M36 56 H84" stroke="rgba(140,180,255,0.95)" strokeWidth="10" strokeLinecap="round">
        <animate attributeName="d" dur="2.2s" repeatCount="indefinite"
          values="M36 56 H84; M36 54 H84; M36 56 H84" />
      </path>
      <path d="M92 54 C104 56, 104 66, 92 68" stroke="rgba(140,180,255,0.95)" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* gota */}
      <circle cx="94" cy="62" r="3" fill="rgba(140,180,255,0.95)">
        <animate attributeName="cy" values="58;70;58" dur="1.1s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;0.3;1" dur="1.1s" repeatCount="indefinite" />
      </circle>
    </svg>
  )
}

export function IllusConcrete() {
  return (
    <svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg">
      {/* bloque */}
      <rect x="22" y="30" width="76" height="38" rx="10" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.14)" />
      <path d="M28 50 H92" stroke="rgba(255,255,255,0.18)" strokeWidth="4" strokeLinecap="round" />
      <path d="M28 60 H92" stroke="rgba(255,255,255,0.12)" strokeWidth="4" strokeLinecap="round" />
      {/* vapor */}
      <path d="M44 24 C40 18, 48 14, 44 8" stroke="rgba(140,180,255,0.75)" strokeWidth="3" fill="none" strokeLinecap="round">
        <animate attributeName="opacity" values="0.25;0.9;0.25" dur="1.6s" repeatCount="indefinite" />
      </path>
      <path d="M60 24 C56 18, 64 14, 60 8" stroke="rgba(140,180,255,0.75)" strokeWidth="3" fill="none" strokeLinecap="round">
        <animate attributeName="opacity" values="0.9;0.25;0.9" dur="1.6s" repeatCount="indefinite" />
      </path>
      <path d="M76 24 C72 18, 80 14, 76 8" stroke="rgba(140,180,255,0.75)" strokeWidth="3" fill="none" strokeLinecap="round">
        <animate attributeName="opacity" values="0.25;0.8;0.25" dur="1.6s" repeatCount="indefinite" />
      </path>
    </svg>
  )
}

export function IllusCircuit() {
  return (
    <svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 40 H36" stroke="rgba(255,255,255,0.55)" strokeWidth="4" strokeLinecap="round" />
      <rect x="36" y="28" width="22" height="24" rx="8" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.14)" />
      <path d="M58 40 H72" stroke="rgba(255,255,255,0.55)" strokeWidth="4" strokeLinecap="round" />
      <path d="M72 30 V50" stroke="rgba(140,180,255,0.95)" strokeWidth="4" strokeLinecap="round" />
      <path d="M82 30 V50" stroke="rgba(140,180,255,0.95)" strokeWidth="4" strokeLinecap="round" />
      <path d="M82 40 H106" stroke="rgba(255,255,255,0.55)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="106" cy="40" r="7" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.14)" />
    </svg>
  )
}

export function IllusControl() {
  return (
    <svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg">
      <rect x="14" y="26" width="34" height="28" rx="10" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.14)" />
      <rect x="72" y="26" width="34" height="28" rx="10" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.14)" />
      <path d="M48 40 H72" stroke="rgba(255,255,255,0.55)" strokeWidth="4" strokeLinecap="round" />
      <path d="M14 40 H6" stroke="rgba(255,255,255,0.55)" strokeWidth="4" strokeLinecap="round" />
      <path d="M114 40 H106" stroke="rgba(255,255,255,0.55)" strokeWidth="4" strokeLinecap="round" />
      <path d="M89 54 C89 66, 31 66, 31 54" stroke="rgba(140,180,255,0.95)" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  )
}

export function pickIllustration(key) {
  if (!key) return null
  if (String(key).includes('cure') || String(key).includes('concrete')) return <IllusConcrete />
  if (String(key).includes('vib') || String(key).includes('seismic')) return <IllusSpring />
  if (String(key).includes('tank') || String(key).includes('torricelli') || String(key).includes('mix')) return <IllusTank />
  if (String(key).includes('rc') || String(key).includes('rl') || String(key).includes('rlc') || String(key).includes('circuit')) return <IllusCircuit />
  if (String(key).includes('control') || String(key).includes('pid') || String(key).includes('first') || String(key).includes('second')) return <IllusControl />
  return null
}
