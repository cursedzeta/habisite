import { useEffect, useRef, useState } from 'react'
import { Badge, Button, Eyebrow, Icon } from '../ds'
import { RUTA_PANEL } from '../sesion/sesion'

/* ==========================================================
   El paso 2 de /inscripcion: pago DE EJEMPLO.

   MOCKUP para la presentación del 30/11 a la organización. No cobra,
   no carga nada de PayPal y no habla con la API: los botones solo
   pasan a una confirmación inventada. El monto (USD 10) y el número
   de pedido son de ejemplo y lo dicen en pantalla.

   Lo reemplaza la integración real de la semana del 30/11
   (CLAUDE.md §12): los botones oficiales del SDK de PayPal (cuenta o
   tarjeta, en USD) contra una inscripción pendiente de pago, y la
   confirmación con el comprobante que devuelva la API. Al hacerla,
   borrar esta carpeta y los estilos .pago-* y --ins-paypal-* de
   inscripcion.css.
   ========================================================== */

const CONCEPTO = 'Inscripción · Habisite Challenge 2026-II'
const MONTO = 'USD 10'

const FECHA = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric' })

/* HC-2026-XXXX, cuatro cifras al azar. Solo para la vista previa. */
function pedidoDeEjemplo() {
  return `HC-2026-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`
}

/* Al cambiar de pantalla, el foco va al título: quien usa lector de
   pantalla se entera de que la página cambió. */
function useFocoAlMontar() {
  const ref = useRef(null)
  useEffect(() => {
    ref.current?.focus()
  }, [])
  return ref
}

export default function PagoDeEjemplo({ correo, whatsapp, onVolver, onPagado }) {
  const [comprobante, setComprobante] = useState(null)

  function pagar(medio) {
    setComprobante({ medio, fecha: new Date(), pedido: pedidoDeEjemplo() })
    onPagado?.()
  }

  return comprobante ? (
    <Confirmacion comprobante={comprobante} correo={correo} whatsapp={whatsapp} />
  ) : (
    <Resumen correo={correo} onPagar={pagar} onVolver={onVolver} />
  )
}

function Resumen({ correo, onPagar, onVolver }) {
  const titulo = useFocoAlMontar()

  return (
    <div className="pago">
      <h2 className="pago__titulo" ref={titulo} tabIndex={-1}>
        Pago de la inscripción
      </h2>

      <p className="pago__vista-previa" role="note">
        <b>Vista previa:</b> el pago todavía no está activo. No se cobra nada.
      </p>

      <dl className="pago__detalle">
        <div>
          <dt>Concepto</dt>
          <dd>{CONCEPTO}</dd>
        </div>
        <div>
          <dt>Correo</dt>
          <dd>{correo}</dd>
        </div>
        <div className="pago__total">
          <dt>Total</dt>
          <dd>
            {MONTO}
            <Badge tone="outline">Monto de ejemplo</Badge>
          </dd>
        </div>
      </dl>

      {/* Imitan los botones de PayPal Checkout, uno debajo del otro.
          Texto con estilo, sin logo ni nada cargado de PayPal. */}
      <div className="pago__botones">
        <button
          type="button"
          className="pago__boton pago__boton--paypal"
          aria-label="Pagar con PayPal (ejemplo)"
          onClick={() => onPagar('PayPal')}
        >
          <span className="pago__paypal-pay">Pay</span>
          <span className="pago__paypal-pal">Pal</span>
        </button>
        <button
          type="button"
          className="pago__boton pago__boton--tarjeta"
          onClick={() => onPagar('Tarjeta de débito o crédito')}
        >
          Tarjeta de débito o crédito
        </button>
        <p className="pago__nota">Pago seguro con PayPal, en dólares. No hace falta tener cuenta.</p>
      </div>

      <button type="button" className="pago__volver" onClick={onVolver}>
        <Icon name="arrow-left" size={14} />
        Volver a mis datos
      </button>
    </div>
  )
}

function Confirmacion({ comprobante, correo, whatsapp }) {
  const titulo = useFocoAlMontar()

  return (
    <div className="pago pago--confirmada" role="status">
      <span className="pago__sello" aria-hidden="true">
        <Icon name="check" size={22} />
      </span>
      <Eyebrow tone="brand">Pago recibido</Eyebrow>
      <h2 className="pago__titulo" ref={titulo} tabIndex={-1}>
        Inscripción confirmada <span className="pago__ejemplo">(ejemplo)</span>
      </h2>
      <p className="pago__texto">
        Te mandamos un correo con el comprobante, el acceso al panel, el grupo oficial y las reglas
        del concurso.
      </p>

      <dl className="pago__detalle">
        <div>
          <dt>Concepto</dt>
          <dd>{CONCEPTO}</dd>
        </div>
        <div>
          <dt>Monto</dt>
          <dd>
            {MONTO}
            <Badge tone="outline">Ejemplo</Badge>
          </dd>
        </div>
        <div>
          <dt>Medio</dt>
          <dd>{comprobante.medio}</dd>
        </div>
        <div>
          <dt>Fecha</dt>
          <dd>{FECHA.format(comprobante.fecha)}</dd>
        </div>
        <div>
          <dt>Pedido</dt>
          <dd>
            {comprobante.pedido}
            <Badge tone="outline">Ejemplo</Badge>
          </dd>
        </div>
        <div>
          <dt>Correo</dt>
          <dd>{correo}</dd>
        </div>
      </dl>

      <div className="pago__acciones">
        <Button variant="primary" size="lg" href={RUTA_PANEL}>
          Entrar al panel
        </Button>
        {/* Siempre la URL que da la API: registra el clic (docs/11, §4). */}
        <Button variant="outline" size="lg" href={whatsapp}>
          Ir al grupo oficial
        </Button>
      </div>
    </div>
  )
}
