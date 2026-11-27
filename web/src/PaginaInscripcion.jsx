import { useEffect, useState } from 'react'
import { Eyebrow, Icon } from './ds'
import Inscripcion from './Inscripcion'
import PagoDeEjemplo from './pago/PagoDeEjemplo'

/* /inscripcion — el formulario en su propia página, para que ahí mismo
   se pague la inscripción (CLAUDE.md §12). Se presenta el 30/11.

   Formal y sin distracciones: sin hero, sin menú y sin el pie de la
   landing, nada que saque a la persona del formulario salvo «Volver al
   inicio». Una sola columna con dos pasos:

   1. Tus datos: Inscripcion.jsx en tono claro, con su envío real a
      POST /inscripcion (Turnstile, ?completar= y origen, como siempre).
   2. Pago: por ahora PagoDeEjemplo.jsx, un mockup que no cobra.

   El formulario queda montado (oculto) durante el paso 2: si la persona
   vuelve a sus datos, los encuentra como los dejó. */

export const RUTA_INSCRIPCION = '/inscripcion'

const PASOS = ['Tus datos', 'Pago']

export default function PaginaInscripcion() {
  // datos → pago → pagado
  const [paso, setPaso] = useState('datos')
  const [inscripcion, setInscripcion] = useState(null)

  useEffect(() => {
    const anterior = document.title
    document.title = 'Inscripción · Habisite Challenge 2026-II'
    return () => {
      document.title = anterior
    }
  }, [])

  // Cada paso empieza arriba, no donde quedó el botón del anterior.
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [paso])

  const actual = paso === 'datos' ? 0 : 1

  return (
    <div className="escala ins">
      <header className="ins-franja">
        <span className="ins-franja__marca">Habisite</span>
        <a className="ins-franja__volver" href="/">
          <Icon name="arrow-left" size={16} />
          Volver al inicio
        </a>
      </header>

      <main className="ins-columna">
        <header className="ins-encabezado">
          <Eyebrow tone="brand">Habisite Challenge 2026-II</Eyebrow>
          <h1 className="ins-encabezado__titulo">Inscripción</h1>
          <p className="ins-encabezado__bajada">
            Completa tus datos y paga la inscripción. Al confirmarse el pago, recibes el acceso a la
            plataforma, el grupo oficial y las reglas del concurso.
          </p>
        </header>

        <ol className="ins-pasos" aria-label="Pasos de la inscripción">
          {PASOS.map((texto, i) => {
            const hecho = i < actual || paso === 'pagado'
            const estado = hecho ? 'hecho' : i === actual ? 'actual' : 'pendiente'
            return (
              <li
                key={texto}
                className={`ins-pasos__paso ins-pasos__paso--${estado}`}
                aria-current={estado === 'actual' ? 'step' : undefined}
              >
                <span className="ins-pasos__n" aria-hidden="true">
                  {hecho ? <Icon name="check" size={14} /> : i + 1}
                </span>
                {texto}
              </li>
            )
          })}
        </ol>

        <div className="ins-placa">
          <div hidden={paso !== 'datos'}>
            <Inscripcion
              tono="claro"
              onInscripcion={(resultado, datos) => {
                setInscripcion({ ...datos, whatsapp: resultado.whatsapp })
                setPaso('pago')
              }}
            />
          </div>

          {paso !== 'datos' && (
            <PagoDeEjemplo
              correo={inscripcion.correo}
              whatsapp={inscripcion.whatsapp}
              onVolver={() => setPaso('datos')}
              onPagado={() => setPaso('pagado')}
            />
          )}
        </div>
      </main>
    </div>
  )
}
