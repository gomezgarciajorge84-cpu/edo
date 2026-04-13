import React from 'react'
import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function Sidebar({ open, onClose, onOpenSettings }) {
  return (
    <>
      {open && (
        <motion.div
          className="backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />
      )}

      <motion.aside
        className={`sidebar ${open ? 'open' : ''}`}
        initial={false}
        animate={{ x: open ? 0 : -320 }}
        transition={{ type: 'spring', stiffness: 420, damping: 36 }}
      >
        <div className="sidebarTop">
          <div className="brand">
            <div className="brandIcon">∂</div>
            <div>
              <div className="brandTitle">Calculadora EDO</div>
              <div className="brandSub">Entorno principal de resolución</div>
            </div>
          </div>
        </div>

        <nav className="sidebarNav">
          <NavLink to="/auto" className={({ isActive }) => `navItem ${isActive ? 'active' : ''}`} onClick={onClose}>
            Automático
          </NavLink>
          <NavLink to="/civil" className={({ isActive }) => `navItem ${isActive ? 'active' : ''}`} onClick={onClose}>
            Civil
          </NavLink>
          <NavLink to="/systems" className={({ isActive }) => `navItem ${isActive ? 'active' : ''}`} onClick={onClose}>
            Sistemas
          </NavLink>
        </nav>

        <div className="sidebarBottom">
          <button className="btn secondary" onClick={onOpenSettings}>⚙️ Configuración</button>
          <a className="btn ghost" href="/">Sitio principal</a>
          <button className="btn ghost" onClick={onClose}>Cerrar</button>
        </div>
      </motion.aside>
    </>
  )
}
