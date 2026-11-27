import { useEffect, useRef } from 'react'
import { Eyebrow, Footer, Navbar, SectionHeader } from './ds'
import { irA, useAnclaInicial, useSobreHero } from './barra'
import Inscripcion from './Inscripcion'

/* /inscripcion — el formulario en su propia página (noviembre; se
   presenta a la organización y puede volver a la landing).

   Misma barra, hero naranja y pie que la landing, como
   /concursos-anteriores. El formulario es el mismo componente de
   siempre (Inscripcion.jsx), con Turnstile, ?completar= y las
   pantallas de gracias. El origen ya lo guardó main.jsx al abrir
   cualquier página. */

export const RUTA_INSCRIPCION = '/inscripcion'

// «Inicio» vuelve a la landing; el resto son sus anclas.
const NAV = [
  ['Inicio', '/'],
  ['El reto', '/#reto'],
  ['Premios', '/#premios'],
  ['Jurado', '/#jurado'],
  ['Concursos anteriores', '/concursos-anteriores'],
]

// Los mismos que en la landing. «Inscripción» es esta página.
const DESTINOS_PIE = {
  'El reto': '/#reto',
  Premios: '/#premios',
  Jurado: '/#jurado',
  'Concursos anteriores': '/concursos-anteriores',
}

// Los textos de los pasos son los que tenía la sección de la landing.
const PASOS = [
  ['01', 'Te inscribes con tus datos.'],
  ['02', 'Te sumas al grupo oficial y recibes las bases.'],
  ['03', 'Subes tu propuesta desde la plataforma.'],
]

export default function PaginaInscripcion() {
  const refHero = useRef(null)
  const sobreHero = useSobreHero(refHero)
  useAnclaInicial()

  useEffect(() => {
    const anterior = document.title
    document.title = 'Inscripción · Habisite Challenge 2026-II'
    return () => {
      document.title = anterior
    }
  }, [])

  function navegar(label) {
    const hit = NAV.find((n) => n[0] === label)
    if (hit) window.location.assign(hit[1])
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
          onCta={() => irA('formulario')}
          onNavigate={navegar}
        />
      </div>

      <div className="escala">
        <section ref={refHero} className="hero ins-hero" data-screen-label="Inscripción">
          <div className="page hero__in">
            <Eyebrow tone="on-brand">Inscripción · Habisite Challenge 2026-II</Eyebrow>
            <h1 className="hero__h1">
              Inscripción
              <br />
              <span>2026-II</span>
            </h1>
            <p className="hero__sub">
              Deja tus datos y súmate al grupo oficial, donde compartimos las bases, toda la
              información del concurso y el acceso a la plataforma.
            </p>
          </div>
        </section>

        <section className="sec" id="formulario" data-screen-label="Formulario">
          <div className="page ins-cuerpo">
            <div className="ins-pasos">
              <SectionHeader
                eyebrow="El proceso"
                title={
                  <>
                    Tres pasos para <em>participar</em>
                  </>
                }
              />
              <ol className="rows ins-pasos__lista">
                {PASOS.map(([n, texto]) => (
                  <li key={n}>
                    <span className="rows__n">{n}</span>
                    <p className="rows__titulo">{texto}</p>
                  </li>
                ))}
              </ol>
            </div>

            {/* .signup trae los colores de los campos sobre naranja
                (pagina.css e interacciones.css); .ins-placa le saca el
                margen de sección y la vuelve una placa. */}
            <div className="signup ins-placa">
              <Inscripcion />
            </div>
          </div>
        </section>

        <Footer
          className="ins-pie"
          brand="Habisite"
          tagline="Estudio latinoamericano de arquitectura, interiorismo y paisaje. Enseñamos lo que hacemos."
          columns={[
            {
              title: 'Concurso',
              links: ['El reto', 'Premios', 'Jurado', 'Concursos anteriores', 'Inscripción'],
            },
            { title: 'Estudio', links: ['Proyectos', 'Talleres 2026', 'Publicaciones', 'Contacto'] },
          ]}
          onNavigate={(label) => {
            if (label === 'Inscripción') window.scrollTo({ top: 0, behavior: 'smooth' })
            else if (DESTINOS_PIE[label]) window.location.assign(DESTINOS_PIE[label])
          }}
          note="© 2026 Habisite · Challenge 2026-II"
        />
      </div>
    </>
  )
}
