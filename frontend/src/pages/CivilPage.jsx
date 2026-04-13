import React, { useMemo, useState } from 'react'
import TemplateSolver from '../components/TemplateSolver'
import TopicShell from '../components/TopicShell'
import { pickIllustration } from '../components/Illustrations'

const TOPICS = [
  {
    key: 'vib_damped',
    icon: '🌀',
    title: 'Vibraciones amortiguadas (SDOF)',
    subtitle: "m y'' + c y' + k y = 0 (libre amortiguada)",
    params: { m: 1, c: 0.6, k: 4 },
    paramDefs: [
      { key: 'm', label: 'Masa', unit: 'kg', help: 'Masa equivalente del sistema.' },
      { key: 'c', label: 'Amortiguamiento', unit: 'N·s/m', help: 'Coeficiente viscoso.' },
      { key: 'k', label: 'Rigidez', unit: 'N/m', help: 'Constante del resorte.' },
    ],
    buildOde: (p) => `(${p.m})*y'' + (${p.c})*y' + (${p.k})*y = 0`
  },
  {
    key: 'vib_forced',
    icon: '🎯',
    title: 'Vibraciones forzadas (armónica)',
    subtitle: "m y'' + c y' + k y = F0 cos(ωt)",
    params: { m: 1, c: 0.6, k: 4, F0: 1, w: 2 },
    paramDefs: [
      { key: 'm', label: 'Masa', unit: 'kg' },
      { key: 'c', label: 'Amortiguamiento', unit: 'N·s/m' },
      { key: 'k', label: 'Rigidez', unit: 'N/m' },
      { key: 'F0', label: 'Amplitud fuerza', unit: 'N' },
      { key: 'w', label: 'Frecuencia', unit: 'rad/s' },
    ],
    buildOde: (p) => `(${p.m})*y'' + (${p.c})*y' + (${p.k})*y = (${p.F0})*cos((${p.w})*x)`
  },
  {
    key: 'seismic_sdof',
    icon: '🏗️',
    title: 'Respuesta sísmica simplificada (SDOF)',
    subtitle: "m y'' + c y' + k y = -m A sin(ωt)",
    params: { m: 1, c: 0.8, k: 6, A: 0.8, w: 3 },
    paramDefs: [
      { key: 'm', label: 'Masa', unit: 'kg' },
      { key: 'c', label: 'Amortiguamiento', unit: 'N·s/m' },
      { key: 'k', label: 'Rigidez', unit: 'N/m' },
      { key: 'A', label: 'Aceleración base', unit: 'm/s²' },
      { key: 'w', label: 'Frecuencia', unit: 'rad/s' },
    ],
    buildOde: (p) => `(${p.m})*y'' + (${p.c})*y' + (${p.k})*y = -(${p.m})*(${p.A})*sin((${p.w})*x)`
  },
  {
    key: 'torricelli',
    icon: '🌊',
    title: 'Tanque de vaciado (Torricelli)',
    subtitle: "h' = -k*sqrt(h)",
    params: { k: 0.5 },
    initialValues: { x0: 0, y0: 1, x1: 3.5, h: 0.02, method: 'rk4' },
    modelNotes: [
      'Parámetros de prueba listos: con k = 0.5 y y0 = 1, el tanque se vacía cerca de x = 4.',
      'Por eso el extremo final sugerido se deja en x1 = 3.5 para una demo estable y clara.',
    ],
    paramDefs: [
      { key: 'k', label: 'Constante hidráulica', help: 'Agrupa área de orificio, g, etc.' },
    ],
    buildOde: (p) => `y' = -(${p.k})*sqrt(y)`
  },
  {
    key: 'pipe_exp',
    icon: '🧰',
    title: 'Flujo en tubería (modelo exponencial)',
    subtitle: "Q' = -k Q",
    params: { k: 0.35 },
    paramDefs: [
      { key: 'k', label: 'Coeficiente de pérdida', unit: '1/s' },
    ],
    buildOde: (p) => `y' = -(${p.k})*y`
  },
  {
    key: 'logistic_flow',
    icon: '📈',
    title: 'Ecuación logística (caudal/población)',
    subtitle: "y' = r y (1 - y/K)",
    params: { r: 0.6, K: 10 },
    paramDefs: [
      { key: 'r', label: 'Tasa', unit: '1/s' },
      { key: 'K', label: 'Capacidad', help: 'Valor máximo (límite).' },
    ],
    buildOde: (p) => `y' = (${p.r})*y*(1 - y/(${p.K}))`
  },
  {
    key: 'cooling',
    icon: '🌡️',
    title: 'Enfriamiento de Newton',
    subtitle: "T' = -k (T - T_amb)",
    params: { k: 0.25, Tamb: 25 },
    paramDefs: [
      { key: 'k', label: 'Coeficiente', unit: '1/s' },
      { key: 'Tamb', label: 'Temperatura ambiente', unit: '°C' },
    ],
    buildOde: (p) => `y' = -(${p.k})*(y-(${p.Tamb}))`
  },
  {
    key: 'concrete_cure',
    icon: '🧱',
    title: 'Curado del concreto (modelo térmico)',
    subtitle: "T' = -k(T-T_amb) + q",
    params: { k: 0.18, Tamb: 25, q: 2 },
    paramDefs: [
      { key: 'k', label: 'Coeficiente', unit: '1/s' },
      { key: 'Tamb', label: 'T ambiente', unit: '°C' },
      { key: 'q', label: 'Fuente térmica', help: 'Aporte constante.' },
    ],
    buildOde: (p) => `y' = -(${p.k})*(y-(${p.Tamb})) + (${p.q})`
  },
  {
    key: 'mixing',
    icon: '🧪',
    title: 'Tanque agitado (mezclas)',
    subtitle: "C' = (q/V)(C_in - C)",
    params: { q: 1, V: 10, Cin: 5 },
    paramDefs: [
      { key: 'q', label: 'Caudal', unit: 'm³/s' },
      { key: 'V', label: 'Volumen', unit: 'm³' },
      { key: 'Cin', label: 'Concentración entrada', unit: 'mg/L' },
    ],
    buildOde: (p) => `y' = ((${p.q})/(${p.V}))*((${p.Cin})-y)`
  },
  {
    key: 'pollution_decay',
    icon: '☁️',
    title: 'Decaimiento de contaminante',
    subtitle: "C' = -k C",
    params: { k: 0.22 },
    paramDefs: [
      { key: 'k', label: 'Coeficiente de decaimiento', unit: '1/s' },
    ],
    buildOde: (p) => `y' = -(${p.k})*y`
  },
  {
    key: 'consolidation',
    icon: '🏢',
    title: 'Consolidación de suelos (simplificada)',
    subtitle: "s' = -k (s - s∞)",
    params: { k: 0.3, sInf: 10 },
    paramDefs: [
      { key: 'k', label: 'Coeficiente', unit: '1/s' },
      { key: 'sInf', label: 'Asentamiento final', unit: 'mm' },
    ],
    buildOde: (p) => `y' = -(${p.k})*(y-(${p.sInf}))`
  }
]

export default function CivilPage() {
  const [key, setKey] = useState('vib_damped')
  const topic = useMemo(() => TOPICS.find((t) => t.key === key), [key])

  return (
    <TopicShell
      title="Área Civil"
      subtitle="Selecciona un tema desde el menú lateral (estilo hamburguesa global)."
      topics={TOPICS}
      activeKey={key}
      onSelect={setKey}
      activeTitle={topic?.title}
      activeSubtitle={topic?.subtitle}
      activeIcon={topic?.icon}
    >
      {topic && (
        <TemplateSolver
          key={topic.key}
          title={topic.title}
          subtitle={topic.subtitle}
          buildOde={topic.buildOde}
          params={topic.params}
          paramDefs={topic.paramDefs}
          illustration={pickIllustration(topic.key)}
          initialValues={topic.initialValues}
          modelNotes={topic.modelNotes}
        />
      )}
    </TopicShell>
  )
}
