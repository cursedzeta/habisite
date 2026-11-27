import { useEffect, useRef, useState } from 'react'
import { Button, Eyebrow, Field, Input, Select, Checkbox } from './ds'
import { pedir, TURNSTILE_SITIO } from './api'
import { PAISES, TIPOS } from './listas'
import { leerOrigen } from './origen'

/* ==========================================================
   El formulario de inscripción, contra la API real.

   Es el único formulario del concurso y ya no es un pre-registro:
   deja a la persona habilitada para entrar con Google. Todo lo que
   pide el back está en backendGonzalo/docs/11-formulario-para-el-front.md.

   Es solo el formulario (y su pantalla de gracias), sin sección ni
   título: lo pone la página /inscripcion (PaginaInscripcion.jsx).

   Dos tonos, según el fondo:
   - tono="claro": campos normales del sistema, sobre blanco. Es el de
     /inscripcion desde el 27/11 (sus estilos, en inscripcion.css).
   - tono="naranja" (el de siempre): campos onBrand, para montarlo
     dentro de un contenedor .signup, como estaba en la landing hasta
     noviembre. Si vuelve ahí, alcanza con <div className="signup">
     <Inscripcion /></div>.

   Con onInscripcion, al salir bien no muestra la pantalla de gracias:
   le pasa la respuesta a quien lo monta (el paso de pago) y queda
   como estaba, por si la persona vuelve a corregir sus datos.
   ========================================================== */

const VACIO = {
  correo: '',
  nombre: '',
  apellido: '',
  tipoInstitucion: '',
  institucion: '',
  pais: '',
  prefijo: '',
  numero: '',
  aceptaBases: false,
}

/* Un solo intento de redirección; si el navegador la frena queda el botón. */
const ESPERA_REDIRECCION = 3000

function prefijoDe(pais) {
  return PAISES.find((p) => p[0] === pais)?.[2] ?? ''
}

/* De '+5491123456789' a { prefijo: '+54', numero: '91123456789' }.
   Se prueba primero el prefijo más largo: +591 antes que +5. */
function partirTelefono(telefono) {
  if (!telefono) return { prefijo: '', numero: '' }
  const prefijos = PAISES.map((p) => p[2])
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
  const hit = prefijos.find((p) => telefono.startsWith(p))
  return hit ? { prefijo: hit, numero: telefono.slice(hit.length) } : { prefijo: '', numero: telefono }
}

/* Sin prefijo elegido ("Otro"), el número se escribe completo con +. */
function armarTelefono(prefijo, numero) {
  const digitos = numero.replace(/[\s\-().]/g, '')
  if (!digitos) return null
  return prefijo ? prefijo + digitos.replace(/^\+/, '') : digitos
}

function validar(v) {
  const errores = {}
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.correo.trim())) {
    errores.correo = 'Escribe un correo válido.'
  }
  const telefono = armarTelefono(v.prefijo, v.numero)
  if (telefono && !/^\+[1-9]\d{6,14}$/.test(telefono)) {
    errores.telefono = v.prefijo
      ? 'Revisa el número: solo dígitos, sin el prefijo del país.'
      : 'Escribe el número completo, empezando por + y el código de país.'
  }
  if (!v.aceptaBases) errores.aceptaBases = 'Para inscribirte tienes que aceptar las bases.'
  return errores
}

/* ==========================================================
   Turnstile (captcha de Cloudflare)

   El token es de un solo uso y vence a los 5 minutos: después de
   cualquier envío fallido hay que reiniciar el widget, o el
   segundo intento siempre da 403.
   ========================================================== */

let cargaTurnstile = null

function cargarTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile)
  if (!cargaTurnstile) {
    cargaTurnstile = new Promise((resolver, rechazar) => {
      const s = document.createElement('script')
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      s.async = true
      s.onload = () => resolver(window.turnstile)
      s.onerror = () => {
        cargaTurnstile = null
        rechazar(new Error('No cargó Turnstile'))
      }
      document.head.appendChild(s)
    })
  }
  return cargaTurnstile
}

function useTurnstile(contenedor) {
  const [token, setToken] = useState(null)
  const widget = useRef(null)

  useEffect(() => {
    let vivo = true
    cargarTurnstile()
      .then((ts) => {
        if (!vivo || !contenedor.current) return
        widget.current = ts.render(contenedor.current, {
          sitekey: TURNSTILE_SITIO,
          // Solo aparece si Cloudflare necesita que la persona haga algo.
          appearance: 'interaction-only',
          theme: 'light',
          callback: (t) => setToken(t),
          'expired-callback': () => setToken(null),
          'error-callback': () => setToken(null),
        })
      })
      .catch(() => {})

    return () => {
      vivo = false
      if (widget.current != null) window.turnstile?.remove(widget.current)
      widget.current = null
    }
  }, [contenedor])

  function reiniciar() {
    setToken(null)
    if (widget.current != null) window.turnstile?.reset(widget.current)
  }

  return { token, reiniciar }
}

/* ========================================================== */

function Gracias({ resultado, nombre, enNaranja }) {
  const completa = resultado.estado === 'completa'

  useEffect(() => {
    if (!completa) return
    const t = setTimeout(() => window.location.assign(resultado.whatsapp), ESPERA_REDIRECCION)
    return () => clearTimeout(t)
  }, [completa, resultado.whatsapp])

  return (
    <div className={enNaranja ? 'done' : 'done done--claro'} role="status">
      <Eyebrow tone={enNaranja ? 'on-brand' : 'brand'}>{completa ? 'Inscripción confirmada' : 'Inscripción recibida'}</Eyebrow>
      {completa ? (
        <p>
          ¡Listo{nombre ? `, ${nombre}` : ''}! Te llevamos al grupo oficial del concurso…
        </p>
      ) : (
        <>
          <p>Te mandamos un correo para que completes tus datos cuando puedas.</p>
          <p>
            Mientras tanto, súmate al grupo oficial: ahí compartimos las bases, toda la información
            del concurso y el acceso a la plataforma.
          </p>
        </>
      )}
      <div>
        {/* Siempre la URL que da la API: registra el clic y frena el recordatorio. */}
        <Button variant={enNaranja ? 'ink' : 'primary'} size="lg" href={resultado.whatsapp}>
          Ir al grupo de WhatsApp
        </Button>
      </div>
    </div>
  )
}

export default function Inscripcion({ tono = 'naranja', onInscripcion }) {
  // Sobre naranja, los campos onBrand y el botón en tinta (CLAUDE.md §9).
  const enNaranja = tono === 'naranja'

  const [v, setV] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [aviso, setAviso] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [resultado, setResultado] = useState(null)

  const [terminosUrl, setTerminosUrl] = useState(null)
  const [origen] = useState(leerOrigen)
  const [tokenCompletar, setTokenCompletar] = useState(null)
  const [prefijoTocado, setPrefijoTocado] = useState(false)

  const refTurnstile = useRef(null)
  const turnstile = useTurnstile(refTurnstile)

  useEffect(() => {
    // Hasta que se escriban las bases viene null: el texto va sin enlace.
    pedir('/edicion/publica')
      .then((e) => setTerminosUrl(e?.terminosUrl ?? null))
      .catch(() => {})

    // Viene del botón «Completar mi inscripción» del correo de alerta.
    const completar = new URLSearchParams(window.location.search).get('completar')
    if (completar) {
      pedir(`/inscripcion/completar/${encodeURIComponent(completar)}`)
        .then((d) => {
          const tel = partirTelefono(d.telefono)
          setV((prev) => ({
            ...prev,
            correo: d.correo ?? '',
            nombre: d.nombre ?? '',
            apellido: d.apellido ?? '',
            tipoInstitucion: d.tipoInstitucion ?? '',
            institucion: d.institucion ?? '',
            pais: d.pais ?? '',
            ...tel,
          }))
          if (tel.prefijo) setPrefijoTocado(true)
          setTokenCompletar(completar)
        })
        // 404: el token no existe o ya se usó. Queda el formulario vacío.
        .catch(() => {})
    }
  }, [])

  function set(k, val) {
    setV((prev) => ({ ...prev, [k]: val }))
    if (errores[k]) setErrores((prev) => ({ ...prev, [k]: undefined }))
  }

  function elegirPais(pais) {
    setV((prev) => ({ ...prev, pais, prefijo: prefijoTocado ? prev.prefijo : prefijoDe(pais) }))
  }

  async function enviar(e) {
    e.preventDefault()
    setAviso(null)

    const encontrados = validar(v)
    setErrores(encontrados)
    if (Object.keys(encontrados).length) {
      // El tilde no tiene lugar para un error propio: se avisa abajo.
      setAviso(
        encontrados.correo || encontrados.telefono ? 'Revisa los campos marcados.' : encontrados.aceptaBases,
      )
      return
    }
    if (!turnstile.token) {
      setAviso('Estamos verificando el envío. Inténtalo de nuevo en unos segundos.')
      return
    }

    // Lo que quedó vacío se omite: la API no acepta "".
    const opcional = (s) => s.trim() || undefined
    const cuerpo = {
      correo: v.correo.trim(),
      aceptaBases: true,
      nombre: opcional(v.nombre),
      apellido: opcional(v.apellido),
      telefono: armarTelefono(v.prefijo, v.numero) ?? undefined,
      tipoInstitucion: v.tipoInstitucion || undefined,
      institucion: opcional(v.institucion),
      pais: v.pais || undefined,
      turnstileToken: turnstile.token,
      origen: origen ?? undefined,
      tokenCompletar: tokenCompletar ?? undefined,
    }

    setEnviando(true)
    try {
      const respuesta = await pedir('/inscripcion', { metodo: 'POST', cuerpo })
      if (onInscripcion) {
        // El token de Turnstile ya se usó: si vuelve y reenvía, hace falta otro.
        // Reenviar no duplica nada: la API reconoce el correo (docs/11, §4).
        turnstile.reiniciar()
        onInscripcion(respuesta, { correo: cuerpo.correo })
      } else {
        setResultado(respuesta)
      }
    } catch (err) {
      turnstile.reiniciar()
      if (err.estado === 400) {
        setAviso(err.detalles.length ? err.detalles.join(' · ') : 'Revisa los datos e inténtalo de nuevo.')
      } else if (err.estado === 403) {
        setAviso('No pudimos verificar el envío. Inténtalo de nuevo.')
      } else if (err.estado === 429) {
        setAviso('Demasiados intentos. Espera un minuto e inténtalo de nuevo.')
      } else {
        setAviso('Algo falló de nuestro lado. Inténtalo de nuevo en unos minutos.')
      }
    } finally {
      setEnviando(false)
    }
  }

  const tipo = TIPOS.find((t) => t[0] === v.tipoInstitucion)

  const bases = terminosUrl ? (
    <a href={terminosUrl} target="_blank" rel="noreferrer">
      las bases del concurso
    </a>
  ) : (
    'las bases del concurso'
  )

  return resultado ? (
    <Gracias resultado={resultado} nombre={v.nombre.trim().split(' ')[0]} enNaranja={enNaranja} />
  ) : (
    <form className={enNaranja ? 'fields' : 'fields fields--claro'} onSubmit={enviar} noValidate>
      <Field
        className="full"
        label="Correo de Google"
        htmlFor="correo"
        hint="Con este correo vas a entrar a la plataforma."
        error={errores.correo}
      >
        <Input
          onBrand={enNaranja}
          id="correo"
          type="email"
          autoComplete="email"
          maxLength={254}
          value={v.correo}
          readOnly={Boolean(tokenCompletar)}
          invalid={Boolean(errores.correo)}
          placeholder="tu@gmail.com"
          onChange={(e) => set('correo', e.target.value)}
        />
      </Field>

      <Field label="Nombre" htmlFor="nombre">
        <Input
          onBrand={enNaranja}
          id="nombre"
          autoComplete="given-name"
          maxLength={120}
          value={v.nombre}
          placeholder="Juan Carlos"
          onChange={(e) => set('nombre', e.target.value)}
        />
      </Field>

      <Field label="Apellido" htmlFor="apellido">
        <Input
          onBrand={enNaranja}
          id="apellido"
          autoComplete="family-name"
          maxLength={120}
          value={v.apellido}
          placeholder="Pérez García"
          onChange={(e) => set('apellido', e.target.value)}
        />
      </Field>

      <Field label="Actualmente" htmlFor="tipo">
        <Select
          onBrand={enNaranja}
          id="tipo"
          value={v.tipoInstitucion}
          onChange={(e) => set('tipoInstitucion', e.target.value)}
        >
          <option value="">Selecciona</option>
          {TIPOS.map((t) => (
            <option key={t[0]} value={t[0]}>
              {t[1]}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Universidad o trabajo" htmlFor="institucion">
        <Input
          onBrand={enNaranja}
          id="institucion"
          autoComplete="organization"
          maxLength={200}
          value={v.institucion}
          placeholder={tipo ? tipo[2] : 'Facultad, escuela o estudio'}
          onChange={(e) => set('institucion', e.target.value)}
        />
      </Field>

      <Field label="País" htmlFor="pais">
        <Select onBrand={enNaranja} id="pais" value={v.pais} onChange={(e) => elegirPais(e.target.value)}>
          <option value="">Selecciona</option>
          {PAISES.map((p) => (
            <option key={p[0]} value={p[0]}>
              {p[1]}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Teléfono" htmlFor="telefono" error={errores.telefono}>
        <div className="telefono">
          <Select
            onBrand={enNaranja}
            aria-label="Código de país"
            value={v.prefijo}
            onChange={(e) => {
              setPrefijoTocado(true)
              set('prefijo', e.target.value)
            }}
          >
            {PAISES.map((p) => (
              <option key={p[0]} value={p[2]}>
                {p[2] ? `${p[0]} ${p[2]}` : 'Otro'}
              </option>
            ))}
          </Select>
          <Input
            onBrand={enNaranja}
            id="telefono"
            type="tel"
            autoComplete="tel-national"
            value={v.numero}
            invalid={Boolean(errores.telefono)}
            placeholder={v.prefijo ? '11 2345 6789' : '+00 000 000 000'}
            onChange={(e) => set('numero', e.target.value)}
          />
        </div>
      </Field>

      <div className="full">
        <Checkbox
          onBrand={enNaranja}
          checked={v.aceptaBases}
          onChange={(e) => set('aceptaBases', e.target.checked)}
          label={
            <>
              Acepto {bases} y el tratamiento de mis datos para recibir información del Habisite
              Challenge 2026-II.
            </>
          }
        />
      </div>

      <div className="full" ref={refTurnstile} />

      <div className="full submit">
        <Button variant={enNaranja ? 'ink' : 'primary'} size="lg" type="submit" disabled={enviando}>
          {enviando ? 'Enviando…' : onInscripcion ? 'Continuar al pago' : 'Inscribirme'}
        </Button>
        <span
          className={enNaranja ? 'signup__fine' : 'fields__aviso'}
          role={aviso ? 'alert' : undefined}
        >
          {aviso}
        </span>
      </div>
    </form>
  )
}
