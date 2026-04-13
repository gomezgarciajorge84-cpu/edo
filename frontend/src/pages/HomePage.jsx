import React from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

function Card({ title, subtitle, icon, onClick }) {
  return (
    <motion.button
      className="bigCard"
      onClick={onClick}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
    >
      <div className="bigCardIcon">{icon}</div>
      <div className="bigCardText">
        <div className="bigCardTitle">{title}</div>
        <div className="bigCardSub">{subtitle}</div>
      </div>
      <div className="chev">›</div>
    </motion.button>
  )
}

export default function HomePage() {
  const nav = useNavigate()

  return (
    <div>
      <div className="hero heroWithAction">
        <div>
          <div className="heroTitle">Centro de acceso a la calculadora</div>
          <div className="heroSub">Elige el modo que quieras explorar. Aquí concentras la experiencia principal después de la landing de presentación.</div>
        </div>
        <button className="btn secondary" onClick={() => nav('/')}>← Volver a la presentación</button>
      </div>

      <div className="cardsGrid">
        <Card title="Automático" subtitle="Detecta el tipo de EDO, resuelve, compara métodos y muestra paso a paso" icon="⚡" onClick={() => nav('/auto')} />
        <Card title="Civil" subtitle="Plantillas: vibraciones, hidráulica, calor, mezclas, geotecnia" icon="🏗️" onClick={() => nav('/civil')} />
        <Card title="Sistemas" subtitle="Control, electrónica y sistemas dinámicos (respuestas y estabilidad)" icon="💻" onClick={() => nav('/systems')} />
      </div>
    </div>
  )
}
