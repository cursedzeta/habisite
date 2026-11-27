import { useRef } from 'react'
import {
  Button,
  Card,
  Eyebrow,
  SectionHeader,
  IconButton,
  Navbar,
  Footer,
} from './ds'
import { RUTA_INSCRIPCION } from './PaginaInscripcion'
import { PREMIOS } from './premios'
import { LUGARES_JURADO_2026_II, juradoDe, nombreJurado } from './jurado'
import { irA as go, useAnclaInicial, useSobreHero } from './barra'
import SeccionAnteriores from './ediciones/SeccionAnteriores'

/* En el orden de las secciones (pedido de Sol, noviembre). El pie
   usa la misma lista. */
const NAV = [
  ['El reto', 'reto'],
  ['Premios', 'premios'],
  ['Jurado', 'jurado'],
  ['Concursos anteriores', 'concursos-anteriores'],
  ['Inscripción', 'inscripcion'],
]

/* Sin fechas a propósito: no va a haber calendario publicado; todo se
   comparte en el grupo de WhatsApp. */
const FACTS = [
  ['Modalidad', 'Individual o en equipo · en línea'],
  ['Entrega', 'Un único PDF'],
  ['Información', 'Se comparte en el grupo oficial'],
]

/* Trofeo de trazo con el número del puesto adentro de la copa. Es un
   SVG en línea y no un ícono del sistema (que son máscaras): así el
   número sale en Montserrat y escala junto con el trofeo. */
function Trofeo({ puesto, nombre }) {
  return (
    <svg
      className="trofeo"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={nombre}
    >
      <path d="M14 6h20v12a10 10 0 0 1-20 0z" />
      <path d="M14 10H8v4a8 8 0 0 0 7.2 8" />
      <path d="M34 10h6v4a8 8 0 0 1-7.2 8" />
      <path d="M24 28v7" />
      <path d="M17 35h14v6H17z" />
      <text className="trofeo__puesto" x="24" y="16" textAnchor="middle" dominantBaseline="central">
        {puesto}
      </text>
    </svg>
  )
}

function Hero({ refHero }) {
  return (
    <section ref={refHero} className="hero" data-screen-label="Hero">
      <div className="page hero__in">
        <div className="hero__grid">
          <div>
            <h1 className="hero__h1">
              Habisite
              <br />
              Challenge
              <br />
              <span>2026-II</span>
            </h1>
            <p className="hero__sub">
              Un reto abierto al talento emergente de América Latina para imaginar nuevas formas de
              habitar el espacio.
            </p>
          </div>

          <div className="hero-premios">
            <p className="hero-premios__rotulo">Premios</p>
            <ul className="hero-premios__lista">
              {PREMIOS.map((p) => (
                <li key={p.puesto}>
                  <Trofeo puesto={p.puesto} nombre={p.nombre} />
                  <p className="hero-premios__monto">{p.monto}</p>
                  <p className="hero-premios__detalle">{p.detalle}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="hero__accion">
          <Button
            href={RUTA_INSCRIPCION}
            variant="on-brand-outline"
            size="lg"
            icon="arrow-right"
            className="hero__inscribirse"
          >
            ¡Inscríbete y participa!
          </Button>
        </div>

        <dl className="facts">
          {FACTS.map((f) => (
            <div key={f[0]}>
              <dt>{f[0]}</dt>
              <dd>{f[1]}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

/* La tarjeta que pidió Jarod: foto en blanco y negro, profesión · país
   y enfoque. */
function TarjetaJurado({ j }) {
  const lugar = [j.profesion, j.pais].filter(Boolean).join(' · ')
  return (
    <article className="juror">
      <img
        className="juror__foto"
        src={j.fotoChica}
        srcSet={`${j.fotoChica} 400w, ${j.foto} 800w`}
        sizes="300px"
        alt={`Retrato de ${nombreJurado(j)}`}
        width="400"
        height="500"
        loading="lazy"
      />
      <h3>{nombreJurado(j)}</h3>
      {lugar && <p className="juror__role">{lugar}</p>}
      {j.enfoque && (
        <p className="juror__enfoque">
          <b>Enfoque:</b> {j.enfoque}
        </p>
      )}
      {j.bio && <p className="juror__bio">{j.bio}</p>}
      {j.portafolio && (
        <a className="juror__enlace" href={j.portafolio} target="_blank" rel="noreferrer">
          {j.textoPortafolio ?? 'Ver portafolio'}
        </a>
      )}
    </article>
  )
}

function Jurado() {
  const track = useRef(null)
  const jurado = juradoDe('2026-II')
  const porConfirmar = Math.max(0, LUGARES_JURADO_2026_II - jurado.length)

  function slide(dir) {
    const t = track.current
    if (t) t.scrollBy({ left: dir * (t.clientWidth * 0.62), behavior: 'smooth' })
  }

  return (
    <section className="sec" id="jurado" data-screen-label="Jurado">
      <div className="page">
        <div className="sec__head">
          <SectionHeader
            eyebrow="Jurado"
            title={
              <>
                Quién lee tu <em>propuesta</em>
              </>
            }
            text="Profesionales de la arquitectura y el desarrollo de América Latina. Presentamos al jurado de la 2026-II a medida que se confirma."
          />
          <div className="arrows">
            <IconButton icon="arrow-left" label="Anterior" onClick={() => slide(-1)} />
            <IconButton icon="arrow-right" label="Siguiente" onClick={() => slide(1)} />
          </div>
        </div>

        <div className="rail" ref={track}>
          {jurado.map((j) => (
            <TarjetaJurado key={j.id} j={j} />
          ))}
          {Array.from({ length: porConfirmar }, (_, i) => (
            <article className="juror juror--pendiente" key={`pendiente-${i}`}>
              <div className="juror__ph">
                <span>Próximamente</span>
              </div>
              <h3>Próximamente</h3>
            </article>
          ))}
        </div>

        <p className="fine">El resto del jurado 2026-II se presenta a medida que se confirma.</p>
      </div>
    </section>
  )
}

/* El texto es el de Sol (noviembre), pasado a español neutro. */
const OBJETIVOS = [
  [
    '01',
    'Imaginar nuevas formas de habitar',
    'Explorar propuestas de residencia temporal que respondan a las nuevas necesidades de descanso, recreación y bienestar.',
  ],
  [
    '02',
    'Integrar arquitectura y naturaleza',
    'Reconocer las cualidades del entorno paisajístico y ambiental, incorporándolas como parte esencial de la experiencia arquitectónica.',
  ],
  [
    '03',
    'Diseñar experiencias de descanso',
    'Crear espacios que promuevan la desconexión, el relax, el encuentro con la naturaleza y nuevas maneras de disfrutar el tiempo libre.',
  ],
  [
    '04',
    'Transformar ideas en oportunidades',
    'Dar visibilidad al talento y conectar propuestas creativas con oportunidades de desarrollo, acercando las ideas a su posible materialización.',
  ],
]

function Reto() {
  return (
    <section className="sec" id="reto" data-screen-label="El reto">
      <div className="page reto">
        <div>
          <SectionHeader
            eyebrow="El reto"
            title={
              <>
                Imagina nuevas formas de habitar. <em>Proyecta nuevas experiencias.</em>
              </>
            }
          />
          <p className="reto__texto">
            Habisite abre un espacio para que estudiantes y profesionales transformen sus ideas en
            propuestas arquitectónicas capaces de redefinir la experiencia de habitar
            temporalmente.
          </p>
          <p className="reto__texto">
            El desafío consiste en diseñar un espacio de residencia y descanso integrado a un entorno
            paisajístico y ambiental, explorando nuevas formas de conectar arquitectura, naturaleza y
            bienestar. Un lugar pensado para desconectar, disfrutar del entorno y redescubrir el valor
            del descanso y las vacaciones.
          </p>
        </div>

        <ul className="rows">
          {OBJETIVOS.map(([n, titulo, texto]) => (
            <li key={n}>
              <span className="rows__n">{n}</span>
              <div>
                <h3 className="rows__titulo">{titulo}</h3>
                <p className="rows__t">{texto}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* Los mismos datos que el bloque del hero: salen de premios.js. */
function Premios() {
  return (
    <section className="sec" id="premios" data-screen-label="Premios">
      <div className="page">
        <SectionHeader
          eyebrow="Reconocimiento"
          title={
            <>
              Lo que puedes <em>ganar</em>
            </>
          }
        />
        <div className="prizes">
          {PREMIOS.map((p) => (
            <Card
              key={p.puesto}
              tone={p.puesto === 1 ? 'cream' : 'white'}
              outline={p.puesto !== 1}
              className="prize-card"
            >
              <Eyebrow tone="brand">{p.nombre}</Eyebrow>
              <p className="prize-card__amount">{p.monto}</p>
              <p className="prize-card__detalle">{p.detalle}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

/* El formulario se fue a su propia página (/inscripcion, noviembre):
   acá queda el llamado, en el mismo lugar y con el mismo id, para que
   el ancla del menú siga funcionando. Sobre naranja, el botón en tinta. */
function LlamadoInscripcion() {
  return (
    <section className="signup ins-llamado" id="inscripcion" data-screen-label="Inscripción">
      <div className="page ins-llamado__in">
        <div>
          <SectionHeader
            onBrand
            eyebrow="Inscripción"
            title={
              <>
                Inscripción <em>2026-II</em>
              </>
            }
          />
          <p className="signup__apoyo">
            Deja tus datos y súmate al grupo oficial, donde compartimos las bases, toda la información
            del concurso y el acceso a la plataforma.
          </p>
        </div>
        <Button
          variant="ink"
          size="lg"
          href={RUTA_INSCRIPCION}
          icon="arrow-right"
          className="ins-llamado__boton"
        >
          Inscribirme
        </Button>
      </div>
    </section>
  )
}

export default function Landing() {
  const refHero = useRef(null)
  const sobreHero = useSobreHero(refHero)
  useAnclaInicial()

  function navegar(label) {
    const hit = NAV.find((n) => n[0] === label)
    if (hit) go(hit[1])
  }

  return (
    <>
      <div className={`topbar ${sobreHero ? 'topbar--sobre-hero' : ''}`}>
        <Navbar
          className="page"
          onBrand
          brand="Habisite"
          links={NAV.map((n) => n[0])}
          cta="Inscribirme"
          onCta={() => window.location.assign(RUTA_INSCRIPCION)}
          onNavigate={navegar}
        />
      </div>

      <div className="escala">
      <Hero refHero={refHero} />
      <Reto />
      <Premios />
      <Jurado />
      <SeccionAnteriores />
      <LlamadoInscripcion />

      <section className="footcta">
        <div className="page footcta__in">
          <p>
            Aún hay tiempo para <em>inscribirte</em>
          </p>
          <Button variant="primary" size="lg" href={RUTA_INSCRIPCION}>
            Inscribirme
          </Button>
        </div>
      </section>

      <Footer
        brand="Habisite"
        tagline="Estudio latinoamericano de arquitectura, interiorismo y paisaje. Enseñamos lo que hacemos."
        columns={[
          {
            title: 'Concurso',
            links: NAV.map((n) => n[0]),
          },
          { title: 'Estudio', links: ['Proyectos', 'Talleres 2026', 'Publicaciones', 'Contacto'] },
        ]}
        onNavigate={navegar}
        note="© 2026 Habisite · Challenge 2026-II"
      />
      </div>
    </>
  )
}
