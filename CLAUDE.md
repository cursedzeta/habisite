# Habisite Design Challenge — contexto del proyecto

Este archivo es la fuente de verdad para cualquiera que agarre el repo: personas
o sesiones de Claude Code. Si algo cambia y contradice lo de acá, **actualizá
este archivo en el mismo commit.**

Última actualización: 3 de diciembre de 2026 (premios según Sol, un solo
llamado al final de la landing, concursos anteriores sin fotos de autores).

---

## 1. Qué es esto

**Habisite** es un estudio latinoamericano de diseño de espacios. Organiza el
**Habisite Challenge 2026-II** (antes «Habisite Design Challenge 2026»), un
concurso internacional de arquitectura para estudiantes de últimos años y
egresados de Latinoamérica. **El nombre nuevo va en todo el sitio**: hay
partes de la landing y de los paneles que todavía dicen el viejo.

Son **cinco superficies** y son **una sola aplicación**, no proyectos separados:

| Superficie | Quién entra | Para qué | Estado |
|---|---|---|---|
| **Landing del concurso** | Público | Se inscribe y cae en el grupo de WhatsApp | En producción |
| **Jurados y ediciones** | Público | Memoria de la 1ª edición y jurado 2026-II. Sin puntajes | Sin construir · pedido de Jarod |
| **Panel de concursantes** | Inscriptos, login con Google | Su equipo sube un PDF | Prototipo con datos inventados |
| **Panel de jurado** | Jurados, invitados uno por uno | Califican | Prototipo con datos inventados |
| **Panel de admin** | Habisite | Admite propuestas, cierra la evaluación, publica | Sin construir |

Todo comparte una sola base: lo que carga el jurado y lo que publica el admin
le llega al concursante con una consulta, no con una integración entre sistemas.

**El puntaje del jurado nunca sale de adentro del sistema**: ordena y define el
podio, pero el concursante no ve ningún número. Si ve o no la devolución
escrita está **en disputa** (ver §6.2).

A futuro, el sitio institucional (`habisite.com`, hoy en WordPress) también se
migra a código y se aloja en este mismo proyecto de Railway.

---

## 2. Estado actual

**En producción:**

- **https://challenge.habisite.com** — la landing del concurso. Ver §5.
- **https://api.challenge.habisite.com** — la API del concurso, con su Postgres
  en la red privada. Desplegada por Gonzalo el 8/10.

**Hecho:**

- `web/` — React 19 + Vite 8. **Sin Tailwind** (ver §9). El sistema de diseño
  exportado desde Claude Design y portado a código.
- `backendGonzalo/` — NestJS + PostgreSQL. 42 endpoints: login con Google,
  inscripción, equipos e invitaciones, propuesta y PDF, evaluación en dos
  vueltas, resultados y diez correos por Resend.
- `contrato/openapi.yaml` — generado desde el back.
- **El formulario de la landing conectado a la API** (`POST /inscripcion`, con
  Turnstile). Hecho el 8/10.
- **El ingreso a los paneles**: Google o enlace por correo, con la sesión
  real de `GET /yo`. **Una sola URL, `/panel`**, que muestra la vista según el
  rol; el admin puede mirar las otras dos. Los datos de la persona ya son
  reales; lo de adentro de cada panel todavía es de ejemplo. Los dos
  métodos de ingreso funcionan en producción desde el 9/10.
- **Concursos anteriores**: sección en la landing y página
  `/concursos-anteriores` con los tres proyectos de la 1ª edición (2025-I):
  el ganador, *Tres Horizontes*, y dos finalistas, con galería y visor de la
  lámina con zoom. La sección de la landing usa un carrusel 3D en bucle
  (`web/src/ediciones/Carrusel3D.jsx`, 23/10): nueve imágenes sobre una
  franja de tinta, y la central lleva a la ficha. **Solo en la landing:**
  se probó también como selector de la galería de cada ficha y Tomás lo
  descartó el 23/10; las fichas siguen con la galería en columnas. Todos los datos en `web/src/ediciones/edicion-2025-i.js`;
  lo que falta (universidades, jurado, cifras) figura ahí en `null`
  y se ve como «próximamente». **Sin fotos de los autores**: no se van a
  publicar (Tomás, 3/12). El 2º y el 3º puesto no se conocen.
- **Los correos llevan al panel y dicen el nombre nuevo** (9/10, Gonzalo):
  «ir al panel» y el botón del jurado van a `/panel`; todo dice «Habisite
  Challenge 2026-II», también la fila de `edicion` en la base (migración
  `005`) y el remitente («Habisite Challenge <noreply@habisite.com>»).
- **Las inscripciones se copian solas a una planilla de Google** (19/10,
  pedido de Jarod): la API reescribe la pestaña «Inscripciones» cada 5
  minutos. La base sigue siendo Postgres; la planilla es un espejo para el
  equipo. La dueña es `challenge@habisite.com`. Todo en
  `backendGonzalo/docs/13`.
- **Cuentas de prueba, una por rol** (30/10, pedido de Sol; migración
  `006`). Son alias de la cuenta del equipo y se entra con el **enlace por
  correo** en `/panel`; el correo llega a `growthimbar@gmail.com`:

  | Rol | Correo para pedir el enlace |
  |---|---|
  | Concursante | `growthimbar+concursante@gmail.com` |
  | Jurado | `growthimbar+jurado@gmail.com` |
  | Administración | `growthimbar+admin@gmail.com` |

  Con Google no sirven: Google devuelve `growthimbar@gmail.com` sin el
  alias, que es otra cuenta (participante). **Hay que bloquearlas antes de
  abrir la evaluación** (§8).
- **Entorno de prueba** (30/10, para Sol, que no tiene la casilla del
  equipo): en la pantalla de ingreso, «Entrar al entorno de prueba» deja
  elegir un rol y lleva a `/panel?prueba=<rol>` (`participante`, `jurado`,
  `admin`). **Es solo del front** (`web/src/sesion/prueba.js`): un `yo`
  inventado, sin cookie ni API. Se decidió así para no abrir un «entrar
  como admin» real sin verificar, que dejaría ver los datos de los
  inscriptos. Cuando una sección del panel pase a leer de la API, con
  `yo.prueba` tiene que seguir mostrando datos de ejemplo.
- **El formulario en su propia página, `/inscripcion`** (27/11). La landing
  conserva la sección `#inscripcion` como un llamado con botón, que desde
  el 3/12 es el único cierre («Aún hay tiempo para inscribirte»). Todos los
  «Inscribirme» llevan a la página. `?completar=` (el correo de alerta)
  redirige de la landing a `/inscripcion`, y `?origen=` se guarda apenas se
  abre cualquier página. **Desde el 27/11 la página es formal**: sin
  hero, menú ni pie; solo «Volver al inicio», una columna y dos pasos
  (*Tus datos* · *Pago*). El formulario va en tono claro
  (`<Inscripcion tono="claro">`) y su envío real a `POST /inscripcion` se
  mantiene; después viene un **pago de ejemplo** que no cobra
  (`web/src/pago/PagoDeEjemplo.jsx`: botones con aspecto de PayPal, USD 10
  de ejemplo y una confirmación inventada), para la presentación del 30/11.
  Se borra con la integración real (§12). Para volver al formulario en la
  landing: `<div className="signup"><Inscripcion /></div>` (el tono por
  defecto es el naranja).
- **Nadie se inscribió todavía** (19/10): no hay inscriptos reales que
  migrar si cambia el flujo.

**No existe todavía:**

- El contenido de los paneles conectado a la API (propuesta, equipo,
  evaluación): hoy sale de `datos-demo.js`.
- Lo que falta del jurado. Los tres lugares de la 2026-II están cargados:
  el Arq. Joaquín (13/10), en la 2026-II y en la 2025-I, **sin apellido ni
  país todavía**; el Arq. Jarod Daza Fraile (19/10), de Colombia, solo en la
  2026-II: en la 1ª edición ganó con *Tres Horizontes*; y la Arq. Heidi de
  Cienfuegos (23/10), de B100 arquitectos, solo en la 2026-II, con el país
  (El Salvador) **deducido de su biografía, por confirmar**. Todo el jurado
  vive en `web/src/jurado.js`; la landing muestra tres lugares y completa
  con «próximamente». Sin distintivo de «jurado de la 1ª edición» en la
  landing: daba a entender que ya no lo era.
- Las acciones del panel de admin (existe la pantalla, no las acciones).
- El sitio institucional migrado.

**Reparto de trabajo:** Tomás hace el front (`web/`). Gonzalo hace el back
(`backendGonzalo/`).

---

## 3. Estructura del repo

`github.com/cursedzeta/habisite`, rama `main`.

```
habisite/
├─ web/            front — React + Vite. ESTO es lo que está desplegado.
│  ├─ src/
│  │  ├─ App.jsx           enrutador mínimo: /, /inscripcion, /concursos-anteriores, /ingresar y /panel
│  │  ├─ Landing.jsx       la landing
│  │  ├─ barra.js          la barra sobre el hero y los anclas, para landing y ediciones
│  │  ├─ ediciones/        concursos anteriores: sección, página y visor
│  │  │  ├─ Carrusel3D.jsx     el carrusel 3D de la sección de la landing
│  │  │  └─ edicion-2025-i.js  TODOS los datos de la 1ª edición
│  │  ├─ jurado.js         el jurado de TODAS las ediciones, una vez por persona
│  │  ├─ Inscripcion.jsx   el formulario, contra la API (tono claro o sobre naranja)
│  │  ├─ PaginaInscripcion.jsx  la página /inscripcion: datos y pago
│  │  ├─ pago/PagoDeEjemplo.jsx el pago de ejemplo, sin PayPal (se borra en §12)
│  │  ├─ origen.js         guarda ?origen= / utm_source al abrir cualquier página
│  │  ├─ premios.js        los premios: los usan el hero y la sección
│  │  ├─ api.js            dirección de la API y pedir()
│  │  ├─ listas.js         países y tipos, compartidos por formulario y paneles
│  │  ├─ sesion/           ingreso (Google o enlace), la puerta de los paneles
│  │  │                    y el entorno de prueba (prueba.js, sin API)
│  │  ├─ paneles/          prototipo de los paneles (datos inventados)
│  │  ├─ index.css         importa los 4 CSS en orden
│  │  ├─ ds/               el sistema de diseño (13 componentes)
│  │  │  ├─ base.jsx       Icon · Button · IconButton · Badge · Eyebrow · Card · SectionHeader
│  │  │  ├─ formulario.jsx Field · Input · Select · Checkbox
│  │  │  └─ navegacion.jsx Navbar · Footer
│  │  └─ estilos/
│  │     ├─ tokens.css        colores, tipografía, espaciado, radios
│  │     ├─ componentes.css   los estilos hs-* del sistema
│  │     ├─ pagina.css        estilos de la landing
│  │     ├─ interacciones.css NUESTRAS modificaciones (ver §9)
│  │     ├─ paneles.css       los paneles
│  │     ├─ ediciones.css     concursos anteriores y el visor
│  │     ├─ carrusel.css      el carrusel 3D
│  │     └─ inscripcion.css   /inscripcion, el pago de ejemplo y el llamado de la landing
│  ├─ public/ediciones/  imágenes de cada edición, en WebP
│  ├─ public/jurado/     retratos del jurado: blanco y negro, 4:5, WebP
│  └─ package.json
├─ material/       originales pesados de la organización (láminas PDF). Fuera de git
├─ backendGonzalo/ back — NestJS. Su documentación está en docs/ adentro
├─ contrato/
│  └─ openapi.yaml la frontera entre los dos, generada desde el back
├─ docs/           los documentos que manda la organización, con la fecha
│                  en que llegaron: AAAA-MM-DD - Quién - Qué.pdf
├─ reference/      identidad extraída del WordPress viejo
├─ prototipo/      prototipos HTML previos, superados por web/
├─ plan/           plan técnico inicial (tiene partes vencidas)
├─ req-concursantes.md
└─ req-jurado.md
```

**Dónde está la definición de cada cosa.** Hay tres fuentes y hoy **no
coinciden del todo**:

1. **`backendGonzalo/docs/`** — lo que está implementado. Sale de lo que
   definió **Sol** el 7 y 8/9 (`docs/2026-09-08 - Sol - …`). Para el front, los
   que importan son el **07** (qué endpoint usa cada pantalla) y el **11** (el
   formulario).
2. **`docs/2026-10-08 - Jarod - Ajustes a la plataforma 2026-II.pdf`** — lo que
   pide Jarod, más nuevo, y que contradice varias cosas de Sol. Ver §6.2.
3. **`req-concursantes.md` y `req-jurado.md`** — lo que se habló con Tomás el
   8/9, actualizado el 8/10 con el estado de cada punto.

**Cuando choquen, no se implementa ninguna de las dos versiones** hasta que la
organización decida. La tabla de §6.2 dice cuáles están en esa situación.

**Un solo repo, un servicio de Railway por carpeta.** Railway soporta monorepos:
cada servicio apunta al mismo repo con su propio *Root Directory*: `web/` y
`backendGonzalo/`.

**`contrato/openapi.yaml` es la frontera.** Lo genera el back; de ahí el front
saca sus tipos (`npx openapi-typescript ../contrato/openapi.yaml -o
src/api/tipos.ts`) y puede programar pantallas sin esperar a la API.

---

## 4. Infraestructura

- **Cloudflare es el DNS autoritativo** de `habisite.com`
  (`leonard.ns.cloudflare.com`, `annalise.ns.cloudflare.com`).
- **`habisite.com` sigue en WordPress**, hosteado fuera de Railway. Cloudflare
  tapa el origen. Falta averiguar dónde se paga ese hosting.
- **El correo de `@habisite.com` es Cloudflare Email Routing**: no hay
  buzones, solo reenvíos. `noreply@` se descarta; `challenge@` reenvía a
  `growthimbar@gmail.com` y es además una cuenta de Google (sin Gmail), dueña
  de la planilla de inscripciones. Su contraseña no va en el repo.

### Railway

Proyecto **`habisite-plataforma`** (`2ddeacf4-f570-4ea9-afc7-8428393fbaf4`),
workspace *GrowthIMBAR's Projects*, único entorno `production`.

| Servicio | Root | Dominio |
|---|---|---|
| `challenge-web` | `web/` | challenge.habisite.com |
| `challenge-api` | `backendGonzalo/` | api.challenge.habisite.com |
| `Postgres` | — | solo red privada (`postgres.railway.internal`) |

La API y su base se desplegaron el 08.10; el detalle está en
`backendGonzalo/docs/02-arquitectura.md`. Queda espacio para el sitio
institucional migrado.

⚠️ **`api.challenge` va con la nube GRIS (DNS only), no naranja.** El
certificado gratis de Cloudflare cubre un solo nivel (`*.habisite.com`) y
`api.challenge.habisite.com` tiene dos: con proxy, el navegador da error de
certificado. En gris, el certificado lo emite Railway. Por lo mismo, la API no cree en la
cabecera `CF-Connecting-IP` salvo que el pedido venga de un rango de
Cloudflare (`backendGonzalo/docs/02`): si algún día pasa a naranja, funciona
sin tocar nada.

### El proyecto viejo (borrado)

Existía un proyecto `Habisite` con una API Java en `api.habisite.com`, una
integración con WhatsApp y un Postgres de 1.1 GB. **Se borró el 8/9/2026 con
autorización explícita**: la base tenía contactos viejos que se descartaron.

- El código de esos servicios está en **`Valebongi/Habisite`** (no en este repo).
- Las variables de entorno (credenciales SMTP, `DATABASE_URL`, `ADMIN_SEED_PASS`)
  quedaron respaldadas **fuera del repo**, en `C:\Users\zenga\IMB\respaldo-railway\`.
  No están en git y no deben commitearse.

---

## 5. Despliegue

El servicio se redespliega solo con cada push a `main` que toque `web/`
(*watch path* `web/**`, así los commits del back no redespliegan el front).

**Cómo está montado.** `web/` es una SPA estática: `vite build` produce `dist/`,
pero Railway necesita un proceso escuchando en un puerto. Por eso existe:

```json
"start": "serve -s dist -l tcp://0.0.0.0:${PORT:-3000}"
```

El `-s` hace que cualquier ruta desconocida caiga en `index.html`, que hoy no
hace falta pero sí cuando los paneles tengan rutas.

⚠️ **Nunca pidas la URL de un archivo nuevo antes de que termine el
deploy.** `serve -s` responde a cualquier ruta que no existe con
`index.html` y **código 200**, y Cloudflare cachea por extensión: si se
pide `/jurado/foto.webp` antes de que exista, guarda ese HTML como la
imagen por **4 horas** y la foto aparece rota aunque esté bien subida.
Pasó el 13/10. Para comprobar un deploy, mirar primero que el bundle
nuevo esté publicado y recién después pedir el archivo. Si ya pasó:
renombrar el archivo o purgar esa URL en Cloudflare (*Caching →
Configuration → Purge Cache → Custom Purge*).

**Si creás un servicio nuevo, fijá el Root Directory ANTES del primer deploy.**
Railway lanza un build automático al crear el servicio, y sin root configurado
construye desde la raíz del repo —donde no hay `package.json`— y falla.

### Dominios en Cloudflare

Para agregar un dominio a un servicio de Railway hacen falta **dos** registros
(el CNAME solo no alcanza: sin el TXT, Railway devuelve 404 en vez de enrutar):

| Tipo | Nombre | Valor | Proxy |
|---|---|---|---|
| CNAME | `challenge` | el que da Railway | **Proxied (naranja)** |
| TXT | `_railway-verify.challenge` | el que da Railway | — |

Y **SSL/TLS en modo `Full`** (*SSL/TLS → Overview*). Ni `Flexible` (bucle
infinito de redirecciones) ni `Full (Strict)` (error 526 en cada renovación
de certificado).

Dos cosas normales que parecen errores:

- Railway muestra el CNAME como `REQUIRES_UPDATE` para siempre. Es porque la
  nube naranja se lo tapa. Lo que vale es `Verified: yes`.
- El certificado tarda entre minutos y una hora.

⚠️ **Si el certificado se traba, NO borres y vuelvas a agregar el dominio.**
Let's Encrypt permite 5 certificados por dominio por semana; pasarse deja el
dominio bloqueado 7 días. El truco correcto es poner el CNAME en gris (*DNS
only*), esperar a que Railway emita, y volver a naranja.

---

## 6. Reglas del concurso

El detalle de cómo está hecho el back está en `backendGonzalo/docs/`: modelo
de datos (03), máquinas de estado (04), equipos (05), evaluación (06), API
(07), correos (10). Esta sección resume las reglas, no las repite.

### 6.1 En lo que todos coinciden

- **El concursante nunca ve un número.** Solo se publica el podio.
- **El jurado puntúa por criterio, de 1 a 10.** Clave única sobre (propuesta,
  jurado, criterio). Los criterios y sus pesos viven **en la tabla
  `criterios`**: la pantalla de puntuación se genera desde `GET /criterios`,
  nunca contra campos fijos.
- **Un jurado no ve los puntajes de los otros hasta el cierre.** Si el segundo
  jurado ve el 9 que puso el primero, tiende a acercarse a ese número.
- **El cierre de entregas se aplica en el servidor**, no en el botón, con zona
  horaria explícita. Hay 15 minutos de gracia después del cierre (pedido de Sol).
- **Una propuesta es de un equipo**, de hasta 5 integrantes (valor en
  `edicion.max_integrantes`). Una persona no puede estar en dos equipos.
- **Nadie entra sin inscribirse.** El perfil nace del formulario de la landing
  o de una invitación, no del primer login.
- **Un empate en el podio lo decide el jurado en reunión.**
- **Solo `admin` cierra la evaluación y publica los resultados.**

### 6.2 En disputa entre Sol y Jarod — no implementar todavía

| Tema | Sol (8/9) · **implementado** | Jarod (8/10) |
|---|---|---|
| ¿El jurado ve al autor? | Sí | No: anónimo hasta el cierre. Una propuesta identificable queda descalificada |
| Reparto | Dos vueltas: cada jurado preselecciona un tercio, después los tres puntúan a los finalistas | Menos de ~100 propuestas: todos ven todas. Más: dos rondas |
| Devolución escrita | Opcional e interna: el concursante no la ve | El concursante la recibe |
| Corregir la calificación | Puede dejarla a medias y seguir otro día | Una sola vez: al enviar queda bloqueada |
| Criterios | 7: 35/20/20/10/5/5/5, con «cumplimiento de entregables» | 6: Creatividad y concepto 30, Potencial de mercado y aprovechamiento 20, Narrativa 15, Entorno 15, Viabilidad 10, Sostenibilidad 10. «Cumplimiento» pasa a ser un filtro de admisión previo |
| El PDF | Una sola lámina, 30 MB | Hasta 2 paneles (páginas), 40 MB |
| Cuadro de áreas | — | Obligatorio: área construida, útil y de ocupación |
| Aviso de resultados | Por el grupo de WhatsApp y redes | Por correo |
| Hora del cierre | API en `America/Argentina/Buenos_Aires` | Hora de Colombia (GMT-5) |

Las preguntas para cerrar esto se le mandaron a Jarod el 8/10.

---

## 7. Decisiones tomadas — no volver a discutirlas

- **El backend del concurso es nuevo**, no reutiliza el repo Java viejo.
  NestJS + PostgreSQL.
- **Se entra con Google o con un enlace por correo**, para los tres roles.
  **Sin contraseñas** (decidido el 9/10; `backendGonzalo/docs/12`). El
  enlace vence a los 15 minutos y sirve una vez.
- **Un solo repo** con `web/` y `backendGonzalo/`, un servicio de Railway por
  carpeta.
- **Subdominio, no ruta**: `challenge.habisite.com` y
  `api.challenge.habisite.com` (este último para que la cookie de sesión sea
  *same-site* con el front).
- **El formulario es la inscripción**, no un pre-registro, y es el único
  del concurso: todos los canales (LinkedIn, Instagram…) llevan a él.
  **Desde el 27/11 vive en su propia página, `/inscripcion`** (la landing
  solo tiene el botón). Se presenta así el 30/11; si a la organización no
  le gusta, vuelve a la landing.
- **La inscripción es paga, y el grupo de WhatsApp y el panel son solo
  para quien pagó** (decidido el 27/11; reemplaza la decisión anterior de
  mandar al grupo apenas se envía el formulario). Ver §12.
- **El enlace al grupo lo da la API** (`/r/{token}`, que registra el clic). El
  front nunca lo tiene escrito.
- **Los correos salen por Resend desde `noreply@habisite.com`.**
- **El proyecto viejo de Railway se borró**, con su base de datos.
- **Una propuesta es de un equipo** y **se entrega un único PDF**, con visor y
  zoom en el panel.
- **El concursante nunca ve un puntaje.**

---

## 8. Pendientes que bloquean

1. **Quién decide entre Sol y Jarod** en los temas de §6.2. Es lo que más
   frena los paneles.
2. **Las fechas reales de la edición 2026-II.** Las que muestra la landing
   (24 mayo – 13 junio 2026) ya pasaron y nunca estuvieron confirmadas.
3. **El texto de las bases y términos.** El tilde del formulario es
   obligatorio y el correo de invitación al equipo los enlaza; mientras no
   existan, `GET /edicion/publica` devuelve `terminosUrl: null`.
4. **El enlace del grupo de WhatsApp.** Vive en una variable de entorno de la
   API, así que se cambia sin tocar código.
5. **Cuántas propuestas llegaron en la 1ª edición.** Según Jarod, define si se
   evalúa en una vuelta o en dos.
6. **La lista y las fotos de los jurados 2026-II**, y el material de la 1ª
   edición, para la página de jurados y ediciones.
7. **Confirmar los premios en la reunión.** Sol pasó los montos en
   noviembre: USD 800 («Cursos para cada participante del grupo de IMB
   en construcción y arquitectura»), USD 200 y USD 100. **Solo el primero
   lleva cursos**: el 2º y el 3º son únicamente dinero (Sol, 3/12). Falta
   aclarar si el 1º es dinero más cursos o cursos por ese valor. Ya
   están en la landing; viven solo en `web/src/premios.js`.
8. **El link del menú de WordPress** apuntando a `challenge.habisite.com`, más
   una Redirect Rule 301 desde `habisite.com/habisite-design-challenge-2026/`.
9. **Pasar el proyecto de Google a «En producción»** antes de abrir la
   inscripción: en modo *Testing* hay tope de 100 usuarios y las sesiones se
   caen a los 7 días.
10. **Bloquear las cuentas de prueba antes de abrir la evaluación.** El
    jurado de prueba entra en el reparto y en el cálculo de resultados como
    uno real, y el concursante figura entre los inscriptos y en la planilla:
    `update perfiles set estado = 'bloqueado' where correo like
    'growthimbar+%@gmail.com';` (ver `migraciones/006`).
11. **La inscripción paga**: sí es paga (27/11). Lo que falta definir está
    en §12, «Por definir».

---

## 9. El sistema de diseño

**No usamos Tailwind.** Se usó al principio y se sacó: el diseño definitivo se
generó en Claude Design y trae su propio CSS con clases `hs-*` y custom
properties. Mezclarlo con el preflight de Tailwind alteraba la reproducción.

### La identidad

Tres colores y una tipografía:

| Token | Valor | Papel |
|---|---|---|
| `--ink` | `#0A0B0D` | Texto y trazos. Fondo del pie. |
| `--orange` | `#E43301` | La superficie de marca: hero e inscripción. |
| `--cream` | `#FFFAE6` | Detalle, nunca el papel. |

**Montserrat, solo tres pesos**: Regular 400, Semibold 600, Bold 700.

El naranja tiene luminancia media: blanco y tinta dan ambos ≈4.4:1 sobre él.
Por eso, sobre naranja, **nunca un botón naranja** — se usa `variant="ink"` o
la inversión blanca. El token `--control-fill-inverse` existe justamente para
que esa regla no dependa de que alguien la recuerde.

### Los cuatro CSS y su orden

`index.css` los importa en este orden, y el orden importa:

1. `tokens.css` — los valores
2. `componentes.css` — los estilos `hs-*`
3. `pagina.css` — la landing
4. `interacciones.css` — **lo nuestro**

**Los tres primeros son copia literal de lo que exportó Claude Design.
Todo lo que modificamos va en `interacciones.css`**, que carga último y por eso
puede pisar al resto. Esa separación es deliberada: permite comparar contra el
diseño original sin adivinar qué tocamos nosotros. Mantenerla.

Hoy `interacciones.css` contiene: la escala al 90%, el degradé del hero sin el
negro original, la deriva ambiental, la barra transparente sobre el hero, y tres
arreglos de omisiones del sistema (fondo del `<button>` del pie, color de las
`<option>` del select, y el `backdrop-filter` sin prefijo), y lo que sumó el
formulario de inscripción (ayudas y errores legibles sobre naranja, la fila
del teléfono), el color de texto en hover de los `Button` con `href`, y lo
de la maqueta de Sol de noviembre: el bloque de premios y el botón centrado
del hero, el texto de «El reto» con título por objetivo y las tarjetas de
premios sin listas de beneficios.

Después de esos cuatro, con estilos nuevos y no modificaciones:
`paneles.css`, `ediciones.css` (concursos anteriores y su visor) y
`carrusel.css` (el carrusel 3D; su geometría y movimiento están en el
objeto de configuración de `Carrusel3D.jsx`). Los valores que necesitaron
y no estaban van con nombre arriba de cada archivo: `--ed-*` y `--car-*`.

### Idioma

**El código va en español**: props, variables, comentarios y commits.

**Excepción deliberada:** los 13 componentes de `src/ds/` conservan sus nombres
en inglés (`Button`, `Card`, `Field`) porque son los del sistema exportado, y
así el port se puede verificar contra el original. No renombrarlos sin motivo.

### Reglas

- **Ningún componente escribe un valor suelto.** Si hace falta un número nuevo,
  se le pone nombre en `tokens.css` primero.
- **El radio de todos los controles** —botones, campos, badges— sale de
  `--radius-pill` en `tokens.css`. Es un solo valor a propósito: el sistema
  quiere una sola forma para todo lo interactivo.
- Todo movimiento respeta `prefers-reduced-motion`.

### Una trampa del compilador

Lightning CSS **descarta la propiedad estándar cuando el fuente declara la
prefijada y la estándar juntas**, y se queda solo con `-webkit-`. Eso dejó a
Firefox sin `backdrop-filter` dos veces. Declarar siempre **solo la estándar**:
el compilador agrega el prefijo por su cuenta.

---

## 10. Comandos

```bash
cd web
npm install
npm run dev      # http://localhost:5173  (strictPort: falla si está ocupado)
npm run build
npm run lint
npm start        # sirve dist/ como en producción
```

**A qué API habla el front.** En `npm run dev`, a `http://localhost:3000`; en
el build, a `https://api.challenge.habisite.com`. `VITE_API_URL` pisa
cualquiera de las dos. Está en `web/src/api.js`.

En desarrollo hay que levantar la API local (`backendGonzalo/README.md` y
`backendGonzalo/docs/08`): la de producción solo acepta pedidos desde
`challenge.habisite.com`, y así tampoco se cargan inscripciones de prueba en
la base real. Para el captcha en local, Cloudflare tiene claves de prueba
(ver `backendGonzalo/docs/11`).

---

## 11. Para Gonzalo — lo que quedó de su lado

Escrito por Tomás el 9/10 para que Gonzalo retome desde acá. Tachar lo que se
vaya haciendo y borrar la sección cuando esté todo.

**Contexto:** el 9/10 Tomás le sumó al back el **ingreso con un enlace por
correo** (sin contraseñas) y unificó los paneles en **una sola URL, `/panel`**,
que muestra la vista según el rol. Todo está en producción y probado con un
participante y con un admin. El detalle está en
`backendGonzalo/docs/12-ingreso-por-enlace.md`.

1. **Google en producción** — **ya funciona** (9/10, lo hizo Tomás en la
   consola, cliente OAuth `259278501857-mo1b…`; probado con `zengatomi@` y
   `growthimbar@`). Queda lo de antes de abrir la inscripción:
   - [x] *URIs de redireccionamiento autorizados*:
         `https://api.challenge.habisite.com/auth/google/callback`
   - [x] *Orígenes de JavaScript autorizados*: `https://challenge.habisite.com`
   - [x] Usuarios de prueba (modo *Testing*): `gonzalomaurino@gmail.com`,
         `zengatomi@gmail.com` y `growthimbar@gmail.com` (la cuenta del equipo
         para probar como participante, cargada por Tomás el 9/10).
   - [ ] Cambiar el nombre de la app a «Habisite Challenge» y **pasar el
         proyecto a *En producción*** antes de abrir la inscripción. Ver el
         checklist de `backendGonzalo/docs/01-google-oauth.md`, «Producción».
2. ~~**Revisar lo que se sumó a su back** (`docs/12`): la migración
   `004-enlace-de-ingreso.sql` (ya aplicada en producción), `POST /auth/enlace`,
   `POST /auth/enlace/canjear`, `src/auth/enlace-ingreso.*` y el correo `c14`.~~
   **Hecho el 9/10.** Tres correcciones, en «La revisión de Gonzalo» de
   `docs/12`: un redirector abierto en `retorno`, el token que quedaba en
   `envios.datos` y un C14 que podía salir vencido. Las pruebas sumaron
   dos más: un `CF-Connecting-IP` inválido daba 500 solo con correos
   inscriptos, y el canje no revalidaba el retorno guardado. Y la API ya no
   cree en `CF-Connecting-IP` salvo que el pedido venga de Cloudflare (§4):
   con la nube gris, cualquiera la inventaba para esquivar el límite por IP.
3. **Los enlaces de `src/correo/enlaces.ts` apuntan a la landing y no al panel:**
   - [x] `ingreso()` (el botón del correo de invitación al jurado, C7) manda a
         `/auth/google?retorno=/`. Mejor `{FRONTEND_URL}/panel`: ahí el jurado
         elige Google o enlace por correo, y no queda trabado si Google falla.
   - [x] `panel()` devuelve `{FRONTEND_URL}/`. Lo usan C8, C9 y C13 como «ir al
         panel», así que tendría que ser `/panel`. **Ojo:** `destinoGrupo()`
         también usa `panel()` como respaldo cuando no hay grupo, y ahí sí
         corresponde la landing: separarlos. *(Hecho el 9/10: `destinoGrupo()`
         usa `landing()`. Las notas de C1 y C7 ya no dicen «solo con Google».)*
4. ~~**Nombre de la edición en los correos:** el encabezado de todas las
   plantillas dice «DESIGN CHALLENGE 2026» y los textos «Habisite Design
   Challenge 2026». Pasarlos a «Habisite Challenge 2026-II» (CLAUDE.md §1), y
   también `CORREO_REMITENTE` en Railway.~~ **Hecho el 9/10**, junto con el
   título del contrato, `docs/01` y la fila de `edicion` (migración `005`,
   la aplica el pre-deploy). Los asuntos que ya tenían el año (C1 y C7) dicen
   «2026-II»; el resto sigue sin año, para que sean cortos.
5. **`WHATSAPP_URL` en Railway** cuando exista el grupo. Hasta entonces, el
   enlace al grupo de los correos y de la pantalla de gracias vuelve a la
   landing.
6. **Revisar `src/planilla/`** (19/10, Tomás): la copia de las inscripciones
   a Google Sheets, con `docs/13`. Tres variables nuevas en `entorno.ts`;
   `GOOGLE_SHEETS_CREDENCIALES` no se valida al arrancar a propósito (una
   clave mal pegada no tiene que tumbar la inscripción). Sin endpoints
   nuevos: el contrato no cambia.

7. **Revisar `migraciones/006-cuentas-de-prueba.sql`** (30/10, Tomás): tres
   perfiles de prueba, uno por rol, sobre alias `growthimbar+…@gmail.com`.
   Solo datos, sin código. Ojo con el reparto: ver el aviso del archivo.

### Para Tomás — lo que cambió del lado tuyo (9/10, Gonzalo)

- **`web/src/sesion/sesion.js` tiene `destinoTrasEntrar(retorno)`**, y
  `entrar()` de `Ingreso.jsx` la usa. Antes navegaba a lo que devolvía
  `POST /auth/enlace/canjear` tal cual, y un `retorno` como `/\otro.com`
  (el navegador lo lee como `//otro.com`) sacaba a la persona del sitio ya
  con sesión. Ahora todo destino de otro origen, la landing y `/ingresar`
  terminan en `/panel`. La API también rechaza esos retornos (400).
- **Los correos mandan a `/panel` sin sesión**: el jurado (C7) llega ahí y
  elige Google o enlace. `/panel` tiene que seguir mostrando el ingreso
  cuando `GET /yo` da 401, como hoy.
- **La edición en la base se llama «Habisite Challenge 2026-II»**: es lo que
  devuelve la API donde aparezca `nombre` de la edición.
- **`contrato/openapi.yaml` regenerado**: cambian el título y la descripción
  de la sesión, no hay endpoints nuevos.
- **Dos arreglos en `paneles.css`**, que encontraron las pruebas de interfaz:
  - El texto de «Entrar con Google» no se veía: `.ing a` lo pintaba naranja
    sobre el fondo naranja del botón. Ahora es `.ing a:not(.hs-btn)`.
  - La tarjeta de ingreso era más ancha que un teléfono (401 px en 390): en
    menos de 520 px se achican los márgenes y los botones pueden partir el
    texto.
- **Queda de tu lado:** en el teléfono, **el panel** (con sesión) también
  desborda: a 390 px el documento mide 465 y «Salir» queda fuera de
  pantalla. Es `.crm-top` (flex sin wrap) y `.crm-cuerpo`. No lo toqué
  porque es el prototipo.

---

## 12. La inscripción paga (PayPal) — en diseño

El flujo lo dibujó Tomás en FigJam (27/11): *FigJam — zeta*,
`figma.com/board/hLiOCsG35Q4RGHwfrfZkqc`. Se integra la semana del 30/11.
**Hasta que esté hecho, el formulario funciona como antes** (sin pago).

### El recorrido

1. LinkedIn u otros medios → landing (solo el botón de inscribirse).
2. Formulario en `/inscripcion` → la inscripción se guarda **pendiente de
   pago**.
3. Checkout de PayPal (cuenta PayPal o tarjeta), **en dólares**.
4. Según el resultado del cobro:
   - **Completado** → inscripción pagada.
   - **Pendiente** → pantalla «pago en revisión»; cuando el webhook de
     PayPal confirma, pasa a pagada.
   - **Rechazado** → error en pantalla: reintentar o cambiar de medio.
   - **Abandonado** → recordatorio automático con el enlace para pagar.
5. Inscripción pagada → pantalla de confirmación con el enlace al panel, y
   correo de confirmación con el comprobante, el enlace al panel, el
   enlace al grupo y las reglas del concurso en PDF.
6. Panel del concursante y grupo de WhatsApp.

### Decidido (27/11, Tomás)

- **Paga una sola persona por el equipo** y después invita al resto. Los
  invitados no pagan.
- **Panel y grupo de WhatsApp solo después del pago confirmado.** Una
  inscripción pendiente no entra.
- **El recordatorio por pago abandonado sale a las 24 h.**
- **Las reglas del concurso, en todos los lugares posibles**: el correo de
  confirmación, el panel, la página de inscripción.
- **Primero se aprende PayPal en sandbox, sin dinero real.** La cuenta
  real (Business, país, titular) se resuelve después.
- **Quién hace cada parte** (front, back) se define con Gonzalo; puede
  hacerlo todo Tomás.

### Por definir (la reunión del 30/11 no se hizo)

- **Precios.** La tabla del FigJam (USD 10 una persona; 7 por persona de a
  dos; 5 por persona de a tres) es un ejemplo, **no** es definitiva.
- Si el precio depende del tamaño del equipo, cuántos integrantes se
  declaran al pagar, y el máximo del equipo (la tabla llega a 3; hoy el
  tope es 5).
- Si el precio se muestra en la landing antes de inscribirse.
- Si hay devoluciones, becas o descuentos.
- Qué pasa con los equipos y las invitaciones si el líder nunca paga.

### Ojo con las comisiones

En montos chicos la parte fija de la comisión de PayPal pesa mucho: la
tabla del FigJam la calcula sobre USD 20/30/50, pero con USD 5 se puede ir
cerca de un 15 %. Cobrar por equipo en un solo pago baja el porcentaje.
PayPal retiene hasta 21 días los primeros cobros de una cuenta nueva; por
ser un servicio intangible, se puede marcar el pedido completado y liberan
el dinero 7 días después.
