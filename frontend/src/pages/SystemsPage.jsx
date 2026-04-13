import React, { useMemo, useState } from 'react'
import TemplateSolver from '../components/TemplateSolver'
import SystemTemplateSolver from '../components/SystemTemplateSolver'
import TopicShell from '../components/TopicShell'
import { pickIllustration } from '../components/Illustrations'

const TOPICS = [
  {
    key: 'first_order',
    icon: '🤖',
    title: 'Sistema de 1er orden (control)',
    subtitle: "τ y' + y = K u (con u constante)",
    params: { tau: 2, K: 1, u: 1 },
    paramDefs: [
      { key: 'tau', label: 'Constante de tiempo τ', unit: 's' },
      { key: 'K', label: 'Ganancia K' },
      { key: 'u', label: 'Entrada u', help: 'Escalón/constante.' },
    ],
    buildOde: (p) => `(${p.tau})*y' + y = (${p.K})*(${p.u})`
  },
  {
    key: 'second_order',
    icon: '🎛️',
    title: 'Sistema de 2º orden estándar',
    subtitle: "y'' + 2ζωₙ y' + ωₙ² y = K ωₙ² u",
    params: { zeta: 0.3, wn: 3, K: 1, u: 1 },
    paramDefs: [
      { key: 'zeta', label: 'Amortiguamiento ζ' },
      { key: 'wn', label: 'Frecuencia natural ωₙ', unit: 'rad/s' },
      { key: 'K', label: 'Ganancia K' },
      { key: 'u', label: 'Entrada u' },
    ],
    buildOde: (p) => `y'' + (2*(${p.zeta})*(${p.wn}))*y' + ((${p.wn})^2)*y = (${p.K})*((${p.wn})^2)*(${p.u})`
  },
  {
    key: 'rc',
    icon: '⚡',
    title: 'Circuito RC (carga)',
    subtitle: "V' = (1/RC)(V_in - V)",
    params: { R: 1, C: 1, Vin: 5 },
    paramDefs: [
      { key: 'R', label: 'Resistencia R', unit: 'Ω' },
      { key: 'C', label: 'Capacitancia C', unit: 'F' },
      { key: 'Vin', label: 'Voltaje entrada', unit: 'V' },
    ],
    buildOde: (p) => `y' = (1/((${p.R})*(${p.C})))*((${p.Vin})-y)`
  },
  {
    key: 'rl',
    icon: '🧲',
    title: 'Circuito RL',
    subtitle: "I' = (1/L)(V - R I)",
    params: { L: 1, R: 1, V: 5 },
    paramDefs: [
      { key: 'L', label: 'Inductancia L', unit: 'H' },
      { key: 'R', label: 'Resistencia R', unit: 'Ω' },
      { key: 'V', label: 'Voltaje', unit: 'V' },
    ],
    buildOde: (p) => `y' = (1/(${p.L}))* ((${p.V})-(${p.R})*y)`
  },
  {
    key: 'rlc',
    icon: '📡',
    title: 'Circuito RLC (2º orden)',
    subtitle: "L q'' + R q' + (1/C) q = V(t)",
    params: { L: 1, R: 0.6, C: 0.5, V0: 5, w: 2 },
    paramDefs: [
      { key: 'L', label: 'Inductancia L', unit: 'H' },
      { key: 'R', label: 'Resistencia R', unit: 'Ω' },
      { key: 'C', label: 'Capacitancia C', unit: 'F' },
      { key: 'V0', label: 'Amplitud', unit: 'V' },
      { key: 'w', label: 'Frecuencia', unit: 'rad/s' },
    ],
    buildOde: (p) => `(${p.L})*y'' + (${p.R})*y' + (1/(${p.C}))*y = (${p.V0})*cos((${p.w})*x)`
  },
  {
    key: 'lin2',
    kind: 'system',
    icon: '🧠',
    title: 'Sistema lineal 2×2 (plano fase)',
    subtitle: "x' = a11 x + a12 y ; y' = a21 x + a22 y",
    params: { a11: 0, a12: 1, a21: -2, a22: -0.6 },
    paramDefs: [
      { key: 'a11', label: 'a11' },
      { key: 'a12', label: 'a12' },
      { key: 'a21', label: 'a21' },
      { key: 'a22', label: 'a22' },
    ],
    vars: ['x', 'y'],
    defaultY0: { x: 1, y: 0 },
    buildEqs: (p) => ({
      x: `(${p.a11})*x + (${p.a12})*y`,
      y: `(${p.a21})*x + (${p.a22})*y`
    })
  }
]

export default function SystemsPage() {
  const [key, setKey] = useState('second_order')
  const topic = useMemo(() => TOPICS.find((t) => t.key === key), [key])

  return (
    <TopicShell
      title="Área Sistemas"
      subtitle="Control, electrónica y sistemas dinámicos. Selecciona un tema en el menú lateral."
      topics={TOPICS}
      activeKey={key}
      onSelect={setKey}
      activeTitle={topic?.title}
      activeSubtitle={topic?.subtitle}
      activeIcon={topic?.icon}
    >
      {topic && (
        topic.kind === 'system' ? (
          <SystemTemplateSolver
            key={topic.key}
            title={topic.title}
            subtitle={topic.subtitle}
            vars={topic.vars}
            buildEqs={topic.buildEqs}
            params={topic.params}
            defaultY0={topic.defaultY0}
            paramDefs={topic.paramDefs}
            illustration={pickIllustration(topic.key)}
          />
        ) : (
          <TemplateSolver
            key={topic.key}
            title={topic.title}
            subtitle={topic.subtitle}
            buildOde={topic.buildOde}
            params={topic.params}
            paramDefs={topic.paramDefs}
            illustration={pickIllustration(topic.key)}
          />
        )
      )}
    </TopicShell>
  )
}
