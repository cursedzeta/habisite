# Reunión del lunes 30/11 — preguntas y qué se muestra

Con Sol y el equipo. Cada pregunta dice qué se resuelve con la respuesta.
Después de la reunión, pasar lo decidido a `CLAUDE.md` §12 y borrar este
archivo (o dejarlo como acta).

---

## Qué mostrar

1. **La landing reorganizada** (challenge.habisite.com): el orden nuevo
   (inicio, el reto, premios, jurado, concursos anteriores, inscripción),
   el bloque de premios en el inicio y el texto del reto de Sol.
2. **La página de inscripción aparte** (challenge.habisite.com/inscripcion):
   formal, sin distracciones, con el paso de pago **de ejemplo**.
   - ⚠️ El paso 1 inscribe de verdad: usar un alias tipo
     `growthimbar+demo@gmail.com`, no un correo real.
   - ⚠️ La confirmación dice que llega un correo con el comprobante: todavía
     no es así, es parte de lo que se arma esta semana.
3. **Concursos anteriores** y **el jurado 2026-II** (Joaquín, Jarod, Heidi).

---

## Preguntas

### El precio

1. **¿Cuánto cuesta la inscripción y en qué moneda?**
   → Es lo que se cobra en PayPal y define si las comisiones son aceptables
   (con montos chicos, la parte fija de la comisión puede llevarse ~15 %).

2. **¿El precio depende de cuántos son en el equipo, o es uno solo por
   equipo?**
   → Define si el formulario tiene que preguntar el tamaño del equipo antes
   de pagar. La tabla del FigJam (USD 10 / 7 / 5 por persona) es solo un
   ejemplo.

3. **¿De cuántos integrantes puede ser un equipo como máximo?**
   → La tabla llega a 3; hoy la plataforma permite 5. Define cuántas
   invitaciones puede mandar quien paga.

4. **¿Se muestra el precio en la landing antes de inscribirse?**
   → Recomendación: sí. Evita sorpresas en el checkout (la principal causa
   de abandono) y da confianza.

5. **¿Hay becas, descuentos o códigos promocionales?**
   → Si los hay, el checkout tiene que poder aplicarlos y conviene
   programarlo desde el principio.

6. **¿Se devuelve la inscripción en algún caso?** (pagó dos veces, no pudo
   entregar…)
   → Define cómo se manejan los reembolsos en PayPal y qué dicen las bases.

### Los equipos

Decidido (27/11): paga una sola persona y después invita al resto; los
invitados no pagan.

7. **Si quien pagó invita a alguien y no acepta, ¿puede invitar a otra
   persona en su lugar?**
   → Define si el lugar pagado se puede reasignar.

8. **¿Se puede sumar un integrante después de pagar?**
   → Si el precio depende del tamaño, habría que cobrar la diferencia.

### El pago y la plata

9. **¿A qué cuenta va la plata, a nombre de quién y de qué país?**
   → Define qué cuenta de PayPal se abre (Business) y cuánto tarda en
   liberarse el dinero (una cuenta nueva retiene hasta 21 días).

10. **¿Solo PayPal y tarjeta, o algún otro medio** (transferencia, Mercado
    Pago)?
    → Define si hay un solo medio de pago o más.

11. **¿Quién de Habisite revisa los pagos y atiende los reclamos?**
    → Define a quién se le avisa de cada pago y a quién le escribe quien
    tuvo un problema.

### Lo que recibe quien pagó

12. **¿Existen ya las reglas del concurso en PDF?**
    → El correo de confirmación las tiene que llevar, y van en todos los
    lugares posibles. Hoy es lo que más frena: también las pide el tilde
    del formulario.

13. **¿Qué tiene que decir el comprobante?** (¿hace falta algún dato de
    facturación o número fiscal?)
    → Define qué datos se piden en el formulario.

14. **¿Está bien un único recordatorio a las 24 horas si no pagó?**
    → Confirma lo que se propuso.

### La presentación y las fechas

15. **¿Les gusta el formulario en una página aparte, o lo prefieren en la
    landing?**
    → Si no les gusta, vuelve a la landing (ya está preparado).

16. **¿Hay fechas para abrir y cerrar la inscripción?**
    → El pago tiene que estar listo antes de abrir, y define hasta cuándo
    se cobra. La landing hoy no muestra fechas.

17. **Los premios: ¿son en cursos o en efectivo, y por persona o por
    equipo?**
    → La landing muestra USD 800 / 200 / 100 como dice el PDF de Sol
    («cursos para cada participante del grupo de IMB»); confirmar que se
    lee bien.

### Datos que faltan para la página

18. **Del jurado:** el apellido y el país del Arq. Joaquín, si fue jurado en
    las dos ediciones, y el país de Heidi de Cienfuegos (puse El Salvador,
    deducido de su biografía).

19. **De la 1ª edición:** fotos de los participantes, universidades y
    países, el 2º y el 3º puesto, y el resto del jurado.

---

## Después de la reunión (semana del 30/11)

- Integrar PayPal en **sandbox** (sin dinero real): botones oficiales, cobro
  y webhook. Definir con Gonzalo quién hace qué.
- La inscripción pendiente de pago, el grupo y el panel solo después de
  pagar, el correo de confirmación con comprobante y el recordatorio.
- Reemplazar el pago de ejemplo (`web/src/pago/`) por el real.
