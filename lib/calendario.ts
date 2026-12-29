/** Fechas y eventos de calendario. Sirve en el servidor y en el navegador. */
export type Evento = {titulo: string; detalle: string; lugar?: string; link?: string; imagen?: Buffer}

/** Una fecha que existe de verdad (no 2027-02-31), o vacío. */
export const fechaValida = (v: unknown) => {
  const iso = String(v ?? '')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return ''
  const d = new Date(`${iso}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(iso) ? iso : ''
}
export const fechaLarga = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('es-AR', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'})
const dia = (iso: string) => iso.replace(/-/g, '')
const diaSiguiente = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + 1)
  return dia(d.toISOString().slice(0, 10))
}

/* ---------- Calendario: día completo, porque el formulario no pide hora ---------- */

export function googleCalendarUrl(iso: string, e: Evento) {
  const params = new URLSearchParams({action: 'TEMPLATE', text: e.titulo, dates: `${dia(iso)}/${diaSiguiente(iso)}`, details: [e.detalle, e.link].filter(Boolean).join('\n')})
  if (e.lugar) params.set('location', e.lugar)
  return `https://calendar.google.com/calendar/render?${params}`
}

const icsTexto = (s: string) => s.replace(/\\/g, '\\\\').replace(/\r?\n|\r/g, '\\n').replace(/[;,]/g, '\\$&')
/** El formato pide líneas de hasta 75 bytes; las que siguen empiezan con un espacio. */
const codificador = new TextEncoder()
const plegar = (linea: string) => {
  let salida = ''
  let bytes = 0
  for (const c of linea) {
    const n = codificador.encode(c).length
    if (bytes + n > 73) {
      salida += '\r\n '
      bytes = 1
    }
    salida += c
    bytes += n
  }
  return salida
}

const adjuntar = (png: Buffer) =>
  'ATTACH;FMTTYPE=image/png;ENCODING=BASE64;VALUE=BINARY;X-FILENAME=zeta.png:'
    .concat(png.toString('base64'))
    .match(/.{1,74}/g)!
    .join('\r\n ')

/** El archivo que abren iPhone, Outlook y cualquier otro calendario. */
export function archivoCalendario(iso: string, uid: string, e: Evento, ahora = new Date(), confirmada = false) {
  return (
    [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//ZETA//Reservas//ES',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${uid}@zetalezcano.com.ar`,
      `DTSTAMP:${ahora.toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
      `DTSTART;VALUE=DATE:${dia(iso)}`,
      `DTEND;VALUE=DATE:${diaSiguiente(iso)}`,
      `SUMMARY:${icsTexto(e.titulo)}`,
      `DESCRIPTION:${icsTexto([e.detalle, e.link].filter(Boolean).join('\n'))}`,
      ...(e.lugar ? [`LOCATION:${icsTexto(e.lugar)}`] : []),
      ...(e.link ? [`URL:${e.link}`] : []),
      `STATUS:${confirmada ? 'CONFIRMED' : 'TENTATIVE'}`,
      'TRANSP:TRANSPARENT',
    ]
      .map(plegar)
      // La tarjeta va adentro del evento, como adjunto. Google Calendar no la toma: para eso está el link.
      .concat(e.imagen ? adjuntar(e.imagen) : [])
      // Aviso a las 9 de la mañana del día anterior (el evento dura todo el día: empieza a las 0).
      .concat('BEGIN:VALARM', 'ACTION:DISPLAY', plegar(`DESCRIPTION:${icsTexto(e.titulo)}`), 'TRIGGER:-PT15H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR')
      .join('\r\n') + '\r\n'
  )
}
