/* De qué canal vino la persona (?origen=linkedin o utm_source).

   Se guarda apenas se abre cualquier página (main.jsx), no al montar
   el formulario: la gente llega a la landing con ?origen= y recién
   después pasa a /inscripcion, donde la URL ya no lo trae. Va en
   sessionStorage: dura lo que dura la pestaña. Ver
   backendGonzalo/docs/11, «Origen». */

const CLAVE = 'origen'

function enLaUrl() {
  const params = new URLSearchParams(window.location.search)
  return params.get('origen') || params.get('utm_source')
}

export function guardarOrigen() {
  const origen = enLaUrl()
  if (!origen) return
  try {
    sessionStorage.setItem(CLAVE, origen)
  } catch {
    // Sin sessionStorage (modo privado estricto): se lee de la URL o se pierde.
  }
}

/* El de la URL gana: si llegó directo a /inscripcion?origen=…, ese. */
export function leerOrigen() {
  const origen = enLaUrl()
  try {
    return origen || sessionStorage.getItem(CLAVE)
  } catch {
    return origen
  }
}
