import React from 'react'
import { motion } from 'framer-motion'
import useIsCompact from '../hooks/useIsCompact'

export default function TopicShell({
  title,
  subtitle,
  topics,
  activeKey,
  onSelect,
  activeTitle,
  activeSubtitle,
  activeIcon,
  children,
}) {
  const isCompact = useIsCompact()

  return (
    <div className="page pageWithTopics">
      <div className="pageHeader">
        <div>
          <div className="pageTitle">{title}</div>
          <div className="pageSub">{subtitle}</div>
        </div>
      </div>

      <div className="topicShell">
        <aside className="topicSidebar">
          {isCompact ? (
            <div className="compactTopicCard">
              <label className="label">Tema actual</label>
              <select
                className="input compactTopicSelect"
                value={activeKey}
                onChange={(e) => onSelect(e.target.value)}
              >
                {topics.map((t) => (
                  <option key={t.key} value={t.key}>
                    {t.title}
                  </option>
                ))}
              </select>
              <div className="hint">Cambia el tema desde esta lista para evitar que el menú tape el contenido en teléfono.</div>
            </div>
          ) : (
            <div className="topicList">
              {topics.map((t) => (
                <motion.button
                  key={t.key}
                  className={`topicItem ${t.key === activeKey ? 'active' : ''}`}
                  onClick={() => onSelect(t.key)}
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.99 }}
                >
                  <div className="topicItemTitle">
                    {t.icon ? <span className="topicIcon" aria-hidden="true">{t.icon}</span> : null}
                    {t.title}
                  </div>
                  {t.subtitle ? <div className="topicItemSub">{t.subtitle}</div> : null}
                </motion.button>
              ))}
            </div>
          )}
        </aside>

        <section className="topicContent">
          <motion.div
            className="flagBar"
            key={activeKey}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
          >
            <div className="flagDot" />
            <div>
              <div className="flagTitle">{activeIcon ? <span className="topicIcon" aria-hidden="true">{activeIcon}</span> : null}{activeTitle}</div>
              <div className="flagSub">{activeSubtitle}</div>
            </div>
          </motion.div>

          <motion.div
            key={`${activeKey}-content`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </section>
      </div>
    </div>
  )
}
