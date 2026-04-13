import React from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { IllusTank, IllusSpring, IllusCircuit } from '../components/Illustrations'
import useIsCompact from '../hooks/useIsCompact'

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0 }
}

const modules = [
  {
    icon: '⚡',
    title: 'Modo automático',
    subtitle: 'Entrada libre con resolución guiada',
    text: 'El usuario escribe la ecuación, agrega condiciones iniciales y la plataforma identifica el tipo de problema. Después combina solución simbólica, simulación numérica, gráfica y una explicación organizada con IA cuando se activa.'
  },
  {
    icon: '🏗️',
    title: 'Módulos de ingeniería civil',
    subtitle: 'Plantillas listas para aplicaciones físicas',
    text: 'Incluye vibraciones, vaciado de tanques, mezclas, transferencia de calor, decaimiento y modelos simplificados que permiten demostrar cómo una ecuación diferencial representa fenómenos reales de la ingeniería.'
  },
  {
    icon: '💻',
    title: 'Módulos de sistemas y control',
    subtitle: 'Respuestas dinámicas y análisis técnico',
    text: 'Integra sistemas de primero y segundo orden, circuitos RC, RL y RLC, además de modelos lineales 2x2. Está pensado para visualizar comportamiento temporal, parámetros y respuesta del sistema en un entorno claro.'
  }
]

const highlights = [
  ['Experiencia visual', 'Diseño inmersivo con ambientación espacial, microanimaciones, profundidad visual y una primera impresión pensada para expo.'],
  ['Resolución matemática', 'Motor híbrido con SymPy, métodos numéricos y validaciones de parámetros para entregar resultados útiles y legibles.'],
  ['Apoyo didáctico', 'La IA no reemplaza el cálculo: ayuda a explicar, ordenar pasos y volver entendible la resolución para quien visita la plataforma.'],
  ['Salida presentable', 'Gráficas, solución simbólica, interpretación y exportación hacen que el proyecto se pueda mostrar como producto final, no solo como práctica.']
]

const stack = [
  'Frontend interactivo con React y animaciones',
  'Backend matemático y procesamiento en Python',
  'Despliegue listo para contenedor y URL pública',
  'Interfaz adaptable para escritorio y teléfono'
]

const mobileMoments = [
  {
    title: 'Misma identidad de escritorio, mejor comprimida',
    text: 'La versión móvil mantiene paneles, destellos, tarjetas y profundidad visual, pero con medidas más finas para que nada se sienta inflado.'
  },
  {
    title: 'Más animación y lectura rápida',
    text: 'Los bloques entran con transiciones suaves, los mockups se apilan con más dinamismo y el recorrido conserva energía sin perder claridad.'
  },
  {
    title: 'Portada pública, calculadora aparte',
    text: 'La landing presenta el proyecto con calma y después enlaza a la herramienta real en otra vista, separando exposición y operación.'
  }
]

function SectionHeading({ overline, title, text, centered = false }) {
  return (
    <div className={`landingSectionHeading ${centered ? 'centered' : ''}`}>
      <div className="eyebrowTag">{overline}</div>
      <h2 className="landingSectionTitle">{title}</h2>
      {text ? <p className="landingSectionText">{text}</p> : null}
    </div>
  )
}

function ModuleInfoCard({ icon, title, subtitle, text }) {
  return (
    <motion.article className="moduleInfoCard" variants={fadeUp} whileHover={{ y: -4 }}>
      <div className="moduleInfoIcon">{icon}</div>
      <div className="moduleInfoSubtitle">{subtitle}</div>
      <h3 className="moduleInfoTitle">{title}</h3>
      <p className="moduleInfoText">{text}</p>
    </motion.article>
  )
}

function MetricTile({ value, label }) {
  return (
    <div className="metricTile">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  )
}

function DesktopVisual() {
  return (
    <div className="heroVisualDesktop" aria-hidden="true">
      <div className="logoConstellation">
        <div className="logoConstellationCore">∂</div>
        <span className="orbit orbitA" />
        <span className="orbit orbitB" />
        <span className="orbit orbitC" />
      </div>

      <div className="heroScreen heroScreenMain">
        <div className="heroScreenTop">
          <span className="dot red" />
          <span className="dot yellow" />
          <span className="dot green" />
          <div className="heroScreenTopTitle">Vista principal del proyecto</div>
        </div>
        <div className="heroScreenBody">
          <div className="heroScreenEquation">y'' + 2ζωₙ y' + ωₙ² y = K ωₙ² u</div>
          <div className="heroScreenGrid">
            <div className="heroInsightCard">
              <div className="heroInsightTitle">Entrada</div>
              <div className="heroInsightText">Ecuación, condiciones iniciales, parámetros y método numérico.</div>
            </div>
            <div className="heroInsightCard">
              <div className="heroInsightTitle">Proceso</div>
              <div className="heroInsightText">Clasificación, solución, simulación, validación y visualización.</div>
            </div>
          </div>
          <div className="heroSignalChart">
            <svg viewBox="0 0 280 118" preserveAspectRatio="none">
              <path d="M0 70 C18 54, 34 16, 56 18 C80 21, 100 72, 126 80 C150 88, 168 34, 194 28 C214 24, 230 52, 248 60 C260 66, 270 60, 280 48" />
            </svg>
          </div>
        </div>
      </div>

      <div className="heroScreen heroScreenSide heroScreenPhone">
        <div className="phoneMockTop">
          <span />
        </div>
        <div className="phoneMockBody">
          <div className="phonePill">Paso a paso IA</div>
          <div className="phoneLine long" />
          <div className="phoneLine medium" />
          <div className="phoneLine short" />
          <div className="phonePanel" />
        </div>
      </div>

      <div className="floatingNote floatingNoteOne">Diseño listo para expo</div>
      <div className="floatingNote floatingNoteTwo">Civil • Sistemas • Automático</div>
      <div className="floatingNote floatingNoteThree">IA opcional para explicación</div>
    </div>
  )
}

function MobileVisual() {
  return (
    <div className="heroVisualMobile" aria-hidden="true">
      <div className="mobileVisualHalo" />
      <div className="mobileHeroShell">
        <div className="mobileHeroOrbWrap">
          <div className="mobileOrb">∂</div>
          <div className="mobileOrbRing ringA" />
          <div className="mobileOrbRing ringB" />
          <div className="mobileOrbBadge badgeA">Diseño para expo</div>
          <div className="mobileOrbBadge badgeB">IA + gráficas</div>
        </div>

        <div className="mobileHeroShowcase glassCard">
          <div className="mobileHeroTopline">
            <span className="mobileHeroPill">Plataforma interactiva</span>
            <span className="mobileHeroMiniTag">Móvil premium</span>
          </div>
          <div className="mobileHeroTitle">La estética de escritorio, ajustada con más precisión para teléfono</div>
          <div className="mobileHeroText">
            Conserva paneles, brillo, profundidad y movimiento, pero con proporciones más limpias para que la portada se sienta más fina y mejor compuesta.
          </div>

          <div className="mobileHeroStage">
            <div className="mobileFloatingCard floatingLeft">
              <div className="mobileFloatingTag">Módulos</div>
              <div className="mobileFloatingTitle">Civil · Sistemas · Automático</div>
            </div>

            <div className="mobilePreviewMain mainShowcase">
              <div className="previewChrome">
                <span />
                <span />
                <span />
              </div>
              <div className="previewEquation">y'' + 2ζωₙ y' + ωₙ² y = K ωₙ² u</div>
              <div className="previewChartLine" />
              <div className="previewInsights compact">
                <div className="previewInsightCard">
                  <strong>Resuelve</strong>
                  <span>Simbólico y numérico</span>
                </div>
                <div className="previewInsightCard glow">
                  <strong>Explica</strong>
                  <span>IA opcional</span>
                </div>
              </div>
            </div>

            <div className="mobileFloatingCard floatingRight accent">
              <div className="mobileFloatingTag">Salida</div>
              <div className="mobileFloatingTitle">Paso a paso, gráfica y validación</div>
            </div>
          </div>

          <div className="mobilePreviewDeck compactDeck">
            <div className="mobilePreviewPhone compactPhone">
              <div className="previewPhoneNotch" />
              <div className="previewPhonePill">Modo automático</div>
              <div className="previewPhoneLine long" />
              <div className="previewPhoneLine medium" />
              <div className="previewPhonePanel" />
            </div>
            <div className="mobileMiniGlowPanel">
              <div className="mobileMiniGlowHeader">Presentación conectada</div>
              <div className="mobileMiniGlowText">Portada pública y calculadora técnica en vistas separadas, con una navegación más clara.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ExperienceSplit({ compact }) {
  return (
    <section className="landingBand experienceBand">
      <SectionHeading
        overline="Experiencia"
        title="Una página principal que introduce, explica y convence antes de entrar a la herramienta"
        text="La idea es que el visitante primero entienda qué resuelve el proyecto, por qué es útil y cómo está organizado. Después, con un solo botón, entra a la calculadora sin mezclar ambas experiencias."
      />

      <div className={`experienceSplit ${compact ? 'compact' : ''}`}>
        <motion.div className="experienceNarrative cardLike" variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
          <div className="experienceKicker">Primera impresión</div>
          <h3>La landing funciona como escaparate del proyecto final</h3>
          <p>
            Aquí no aparecen los módulos como accesos directos agresivos. En su lugar, se cuenta la historia del sistema: qué hace,
            qué aporta, en qué áreas puede aplicarse y por qué vale la pena explorarlo.
          </p>
          <ul className="experienceList">
            <li>Introduce el problema y la solución de manera visual.</li>
            <li>Explica cada módulo con lenguaje claro para público general y académico.</li>
            <li>Separa la presentación pública de la calculadora real.</li>
            <li>Conserva una navegación sencilla con una sola llamada principal a la acción.</li>
          </ul>
        </motion.div>

        <motion.div className="experienceShowroom cardLike" variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
          <div className="showroomBadge">Comparativa visual</div>
          <div className="showroomGrid">
            <div className="deviceFrame desktop">
              <div className="deviceFrameLabel">Escritorio</div>
              <div className="deviceScene desktopScene">
                <div className="desktopSceneSidebar" />
                <div className="desktopSceneMain">
                  <div className="sceneBar" />
                  <div className="sceneChart" />
                  <div className="sceneCards">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            </div>
            <div className="deviceFrame phone">
              <div className="deviceFrameLabel">Teléfono</div>
              <div className="deviceScene phoneScene">
                <div className="sceneBar" />
                <div className="sceneCardTall" />
                <div className="sceneCardShort" />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

function MobileLandingSections() {
  return (
    <>
      <section className="landingBand landingBandMobile mobileStoryBand">
        <SectionHeading
          overline="Qué muestra esta portada"
          title="Una página inicial pensada para convencer al público desde el celular"
          text="La idea no es solo adaptar la versión de escritorio: aquí la composición cambia para sentirse más premium, más legible y más cómoda al recorrerla desde teléfono."
        />

        <div className="mobileStoryGrid">
          {mobileMoments.map((item, index) => (
            <motion.article
              key={item.title}
              className="mobileStoryCard"
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ delay: index * 0.06 }}
            >
              <div className="mobileStoryIndex">0{index + 1}</div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="landingBand landingBandMobile mobileModulesBand">
        <SectionHeading
          overline="Módulos del sistema"
          title="Cada entorno tiene una función clara dentro del proyecto"
          text="En móvil se muestran como tarjetas de lectura larga y visualmente separadas, para que cada módulo se entienda sin sentirse apretado."
        />

        <div className="mobileModuleStack">
          {modules.map((module, index) => (
            <motion.article
              key={module.title}
              className="mobileModuleCard"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.14 }}
              transition={{ delay: index * 0.06 }}
            >
              <div className="mobileModuleAccent" />
              <div className="mobileModuleHeaderRow">
                <div className="mobileModuleIcon">{module.icon}</div>
                <div>
                  <div className="mobileModuleSubtitle">{module.subtitle}</div>
                  <h3 className="mobileModuleTitle">{module.title}</h3>
                </div>
              </div>
              <div className="mobileModuleVisualRow">
                <div className="mobileModuleVisualPanel">
                  {module.title.includes('Civil') ? <IllusTank /> : module.title.includes('sistemas') ? <IllusCircuit /> : <IllusSpring />}
                </div>
                <div className="mobileModuleVisualInfo">
                  <span>Gráfica</span>
                  <span>Parámetros</span>
                  <span>Interpretación</span>
                </div>
              </div>
              <p className="mobileModuleText">{module.text}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="landingBand landingBandMobile mobileShowcaseBand">
        <SectionHeading
          overline="Por qué destaca"
          title="Una experiencia más sólida también en pantalla pequeña"
          text="La presentación conserva identidad visual, explica el valor del sistema y prepara al visitante antes de pasar a la parte técnica."
        />

        <div className="mobileBentoGrid">
          <motion.div className="mobileBentoMain" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.16 }}>
            <div className="mobileBentoPill">Arquitectura lista para presentar</div>
            <h3>La landing y la calculadora viven separadas, pero conectadas</h3>
            <p>
              El visitante primero recibe contexto, valor y explicación. Después abre la calculadora real en su propio entorno de trabajo,
              sin mezclar la vista pública con la operación técnica.
            </p>
            <div className="mobileBentoScene">
              <div className="mobileBentoScreen">
                <div className="mobileBentoScreenBar">
                  <span />
                  <span />
                  <span />
                </div>
                <div className="mobileBentoWave" />
              </div>
              <div className="mobileBentoBadge">Listo para URL pública</div>
            </div>
            <div className="mobileBentoMiniGrid">
              <div className="mobileMiniStat"><strong>1</strong><span>Entrada principal limpia</span></div>
              <div className="mobileMiniStat"><strong>3</strong><span>Módulos explicados con claridad</span></div>
              <div className="mobileMiniStat"><strong>IA</strong><span>Apoyo opcional para hacer entendible el proceso</span></div>
              <div className="mobileMiniStat"><strong>URL</strong><span>Lista para mostrarse con dominio o subdominio fijo</span></div>
            </div>
          </motion.div>

          <div className="mobileHighlightStack">
            {highlights.slice(0, 3).map(([title, text], index) => (
              <motion.div
                key={title}
                className="mobileHighlightCard"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.14 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="mobileHighlightTitle">{title}</div>
                <div className="mobileHighlightText">{text}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="landingBand landingBandMobile mobileJourneyBand">
        <SectionHeading
          overline="Recorrido"
          title="Cómo vive la visita desde el teléfono"
          text="La experiencia se planteó como un flujo corto, elegante y entendible, ideal para una expo o presentación pública."
        />

        <div className="mobileTimeline">
          {[
            ['01', 'Conecta con la idea', 'La portada explica qué es el proyecto y por qué tiene valor académico y visual.'],
            ['02', 'Comprende los módulos', 'Cada entorno se describe con calma para que el usuario entienda el alcance de la plataforma.'],
            ['03', 'Abre la calculadora', 'El acceso principal envía a la herramienta real en una vista independiente y enfocada.'],
            ['04', 'Explora la solución', 'Dentro de la calculadora aparecen resolución, gráficas, interpretación y apoyo IA.']
          ].map(([num, title, text]) => (
            <motion.article key={num} className="mobileTimelineItem" initial={{ opacity: 0, x: -18 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.15 }}>
              <div className="mobileTimelineDot" />
              <div className="mobileTimelineCard">
                <div className="mobileTimelineNum">{num}</div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="landingBand landingBandMobile mobileArchitectureBand">
        <SectionHeading
          overline="Base técnica"
          title="Detrás de la presentación también hay una estructura lista para desplegar"
          text="La plataforma no solo se ve bien. También está pensada para contenedor, despliegue en línea y una experiencia consistente entre dispositivos."
        />

        <div className="mobileArchitectureList">
          {stack.map((item) => (
            <div key={item} className="mobileArchitectureItem">{item}</div>
          ))}
        </div>
        <div className="mobileIllustrationRow">
          <div className="missionIllustration"><IllusTank /></div>
          <div className="missionIllustration"><IllusSpring /></div>
          <div className="missionIllustration"><IllusCircuit /></div>
        </div>
      </section>
    </>
  )
}

export default function LandingPage() {
  const nav = useNavigate()
  const compact = useIsCompact(860)

  return (
    <div className={`landingPage landingPageV2 ${compact ? 'mobile' : 'desktop'}`}>
      <div className="spaceBackdrop" aria-hidden="true">
        <span className="starsLayer starsA" />
        <span className="starsLayer starsB" />
        <span className="nebula nebulaLeft" />
        <span className="nebula nebulaRight" />
      </div>

      <motion.section
        className={`landingHeroV2 ${compact ? 'landingHeroMobileV3' : ''}`}
        initial="hidden"
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12 } } }}
      >
        <div className="landingHeroCopyV2">
          <motion.div className="eyebrowTag" variants={fadeUp}>Proyecto final • experiencia interactiva • presentación pública</motion.div>
          <motion.h1 className="landingMainTitle" variants={fadeUp}>
            Una plataforma para <span>resolver, explicar y presentar</span> ecuaciones diferenciales con una imagen mucho más sólida.
          </motion.h1>
          <motion.p className="landingMainLead" variants={fadeUp}>
            La página principal funciona como una presentación visual del proyecto. Explica para qué sirve la plataforma, cómo se organiza y qué puede hacer el público antes de abrir la calculadora real en un entorno separado.
          </motion.p>

          <motion.div className="landingCtaRow" variants={fadeUp}>
            <button className="btn btnGlow landingPrimaryBtn" onClick={() => nav('/auto')}>Abrir calculadora</button>
            <button className="btn secondary landingPrimaryBtn" onClick={() => window.scrollTo({ top: compact ? 980 : 860, behavior: 'smooth' })}>Más información</button>
          </motion.div>

          <motion.div className="landingMetrics" variants={fadeUp}>
            <MetricTile value="3 módulos" label="Automático, Civil y Sistemas integrados dentro de una sola plataforma." />
            <MetricTile value="Motor híbrido" label="Resolución simbólica, métodos numéricos, gráficas y validaciones." />
            <MetricTile value="IA opcional" label="Explica resultados y mejora la comprensión sin sustituir el cálculo." />
            <MetricTile value="Listo para web" label="Empaquetado para contenedor, despliegue y presentación con URL." />
          </motion.div>
        </div>

        <motion.div className="landingHeroArtV2" variants={fadeUp}>
          <DesktopVisual />
        </motion.div>
      </motion.section>

      <>
        <ExperienceSplit compact={compact} />

        <section className="landingBand modulesBand">
          <SectionHeading
            overline="Módulos"
            title="Cada módulo tiene una función específica dentro del proyecto"
            text="En lugar de saturar al visitante con accesos rápidos, esta sección explica qué aporta cada entorno de trabajo y cómo se complementan dentro de la plataforma."
            centered
          />
          <motion.div
            className="moduleInfoGrid"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.18 }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
          >
            {modules.map((module) => <ModuleInfoCard key={module.title} {...module} />)}
          </motion.div>
        </section>

        <section className="landingBand highlightsBand">
          <div className="highlightSplit">
            <div>
              <SectionHeading
                overline="Valor del proyecto"
                title="Más que una calculadora: una demostración completa de producto"
                text="La intención es que el público vea una herramienta académica con presencia, criterio técnico y una experiencia de uso bien cuidada."
              />
              <div className="highlightList">
                {highlights.map(([title, text], index) => (
                  <motion.div key={title} className="highlightRow" initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ delay: index * 0.06 }}>
                    <div className="highlightIndex">0{index + 1}</div>
                    <div>
                      <div className="highlightTitle">{title}</div>
                      <div className="highlightText">{text}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <motion.div className="missionPanel cardLike" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.18 }}>
              <div className="missionBadge">Arquitectura del proyecto</div>
              <div className="missionTitle">Una base técnica preparada para presentarse en línea</div>
              <div className="missionText">
                El sistema puede empacarse en contenedor, publicarse con URL fija y utilizar la misma identidad visual tanto en computadora como en teléfono.
              </div>
              <div className="stackList">
                {stack.map((item) => (
                  <div key={item} className="stackItem">{item}</div>
                ))}
              </div>
              <div className="missionIllustrations">
                <div className="missionIllustration"><IllusTank /></div>
                <div className="missionIllustration"><IllusSpring /></div>
                <div className="missionIllustration"><IllusCircuit /></div>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="landingBand timelineBand">
          <SectionHeading
            overline="Recorrido"
            title="Cómo fluye la experiencia para quien visita la página"
            text="Desde la introducción visual hasta la resolución dentro de la calculadora, la navegación busca sentirse ordenada y profesional."
            centered
          />
          <div className="timelineRail">
            {[
              ['01', 'Descubre el proyecto', 'La landing presenta el propósito, alcance y calidad visual de la plataforma.'],
              ['02', 'Comprende los módulos', 'Se explican los tres entornos sin saturar al usuario con demasiados botones.'],
              ['03', 'Entra a la calculadora', 'Con un solo clic se abre la herramienta real, separada de la página pública.'],
              ['04', 'Explora resultados', 'La calculadora muestra resolución, simulación, gráfica e interpretación en el flujo principal.']
            ].map(([num, title, text]) => (
              <motion.article key={num} className="timelineStop" initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }}>
                <div className="timelineNum">{num}</div>
                <div className="timelineStopTitle">{title}</div>
                <div className="timelineStopText">{text}</div>
              </motion.article>
            ))}
          </div>
        </section>
      </>

      <motion.section className={`landingBand finalCtaBand ${compact ? 'mobileFinalCtaBand' : ''}`} initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }}>
        <div className="finalCtaCopy">
          <div className="eyebrowTag">Acceso principal</div>
          <h2 className="landingSectionTitle">Cuando estés listo, entra a la calculadora</h2>
          <p className="landingSectionText">
            La página pública se queda como carta de presentación. La calculadora abre aparte y mantiene su propio entorno de trabajo para resolver problemas reales.
          </p>
        </div>
        <div className="finalCtaAction">
          <button className="btn btnGlow landingPrimaryBtn" onClick={() => nav('/auto')}>
            Abrir calculadora
          </button>
        </div>
      </motion.section>

      
    </div>
  )
}
