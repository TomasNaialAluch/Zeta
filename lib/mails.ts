import {site} from '@/content/site'
import {formats, occasions} from '@/content/services'
import {digits, isEmail, isPhone} from '@/lib/contact-fields'

const RESEND_URL = 'https://api.resend.com/emails'
export type DatosPedido = Record<'nombre' | 'contacto' | 'tipo' | 'lugar' | 'fecha' | 'personas' | 'mensaje' | 'restricciones', string>
type Evento = {titulo: string; detalle: string; lugar?: string}

const html = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const unaLinea = (s: string) => s.replace(/\s+/g, ' ').trim()

/** Una fecha que existe de verdad (no 2027-02-31), o vacío. */
export const fechaValida = (v: unknown) => {
  const iso = String(v ?? '')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return ''
  const d = new Date(`${iso}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(iso) ? iso : ''
}
const fechaLarga = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('es-AR', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'})
const dia = (iso: string) => iso.replace(/-/g, '')
const diaSiguiente = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + 1)
  return dia(d.toISOString().slice(0, 10))
}

/* ---------- Calendario: día completo, porque el formulario no pide hora ---------- */

export function googleCalendarUrl(iso: string, e: Evento) {
  const params = new URLSearchParams({action: 'TEMPLATE', text: e.titulo, dates: `${dia(iso)}/${diaSiguiente(iso)}`, details: e.detalle})
  if (e.lugar) params.set('location', e.lugar)
  return `https://calendar.google.com/calendar/render?${params}`
}

const icsTexto = (s: string) => s.replace(/\\/g, '\\\\').replace(/\r?\n|\r/g, '\\n').replace(/[;,]/g, '\\$&')
/** El formato pide líneas de hasta 75 bytes; las que siguen empiezan con un espacio. */
const plegar = (linea: string) => {
  let salida = ''
  let bytes = 0
  for (const c of linea) {
    const n = Buffer.byteLength(c)
    if (bytes + n > 73) {
      salida += '\r\n '
      bytes = 1
    }
    salida += c
    bytes += n
  }
  return salida
}

/** El archivo que abren iPhone, Outlook y cualquier otro calendario. */
export function archivoCalendario(iso: string, uid: string, e: Evento, ahora = new Date()) {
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
      `DESCRIPTION:${icsTexto(e.detalle)}`,
      ...(e.lugar ? [`LOCATION:${icsTexto(e.lugar)}`] : []),
      'STATUS:TENTATIVE',
      'TRANSP:TRANSPARENT',
      'END:VEVENT',
      'END:VCALENDAR',
    ]
      .map(plegar)
      .join('\r\n') + '\r\n'
  )
}

/* ---------- Armado de los mails ---------- */

type Mail = {to: string; reply_to?: string; subject: string; text: string; html: string; attachments?: {filename: string; content: string}[]}

const boton = (href: string, texto: string) =>
  `<a href="${html(href)}" style="display:inline-block;margin:0 8px 10px 0;padding:13px 20px;background:#0E0E0E;color:#F4F1EB;text-decoration:none;font-weight:600">${html(texto)}</a>`

function armar(titulo: string, intro: string, filas: [string, string][], botones: [string, string][], cierre: string) {
  const texto = [titulo, '', intro, '', ...filas.map(([k, v]) => `${k}: ${v}`), '', ...botones.map(([href, t]) => `${t}: ${href}`), '', cierre]
  const tabla = filas
    .map(
      ([k, v]) =>
        `<tr><td style="padding:9px 16px 9px 0;color:#6b6862;vertical-align:top;white-space:nowrap">${html(k)}</td><td style="padding:9px 0;vertical-align:top">${html(v).replace(/\n/g, '<br>')}</td></tr>`,
    )
    .join('')
  return {
    text: texto.join('\n'),
    html: `<!doctype html><html lang="es"><body style="margin:0;background:#F4F1EB"><div style="max-width:560px;margin:0 auto;padding:32px 22px;font:16px/1.5 Arial,sans-serif;color:#0E0E0E"><p style="margin:0 0 26px;font:700 20px Georgia,serif;letter-spacing:3px">ZETA</p><h1 style="margin:0 0 12px;font:400 32px/1.15 Georgia,serif">${html(titulo)}</h1><p style="margin:0 0 20px">${html(intro)}</p><table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;margin:0 0 24px;border-top:1px solid #cfcac1;border-bottom:1px solid #cfcac1;font-size:16px">${tabla}</table><div>${botones.map(([href, t]) => boton(href, t)).join('')}</div><p style="margin:16px 0 0;color:#55524d;font-size:14px">${html(cierre)}</p></div></body></html>`,
  }
}

const adjunto = (ics: string) => [{filename: 'reserva-zeta.ics', content: Buffer.from(ics).toString('base64')}]
const AVISO_ADJUNTO = 'Para iPhone, Outlook u otro calendario, abrí el archivo adjunto reserva-zeta.ics.'

/** Para el administrador: todos los datos, y "Responder" le escribe directo a la persona. */
export function mailAdmin(to: string, d: DatosPedido, fechaISO: string, uid: string): Mail {
  const nombre = unaLinea(d.nombre)
  const contacto = d.contacto.trim()
  const filas: [string, string][] = [
    ['Nombre', nombre],
    ['Contacto', contacto],
    ['Evento', d.tipo],
    ['Fecha', fechaISO ? fechaLarga(fechaISO) : d.fecha],
    ['Invitados', d.personas],
    ['Zona', d.lugar],
    ['Restricciones', d.restricciones],
    ['Mensaje', d.mensaje],
  ]
  const conDatos = filas.filter(([, v]) => v.trim() && v !== 'Sin indicar')
  const botones: [string, string][] = []
  if (isPhone(contacto)) {
    // Los números sin código de país se toman como celulares argentinos.
    const n = digits(contacto).replace(/^0+/, '')
    botones.push([`https://wa.me/${n.startsWith('54') || contacto.startsWith('+') ? n : `549${n}`}`, 'Responder por WhatsApp'])
  }
  const evento: Evento = {
    titulo: `${unaLinea(d.tipo)} — ${nombre} (a confirmar)`,
    detalle: conDatos.map(([k, v]) => `${k}: ${v}`).join('\n').slice(0, 1200),
    lugar: d.lugar === 'Sin indicar' ? undefined : unaLinea(d.lugar),
  }
  if (fechaISO) botones.push([googleCalendarUrl(fechaISO, evento), 'Agregar a Google Calendar'])
  botones.push([`${site.url}/admin`, 'Ver en el admin'])
  return {
    to,
    ...(isEmail(contacto) ? {reply_to: contacto} : {}),
    subject: `Nueva reserva: ${nombre}, ${unaLinea(d.tipo)}`.slice(0, 180),
    ...armar(
      'Entró una reserva',
      isEmail(contacto) ? 'Si respondés este mail, le llega directo a la persona.' : 'La persona dejó un teléfono, no un mail.',
      conDatos,
      botones,
      fechaISO ? AVISO_ADJUNTO : 'Todavía no eligió fecha, por eso no hay evento para el calendario.',
    ),
    ...(fechaISO ? {attachments: adjunto(archivoCalendario(fechaISO, uid, evento))} : {}),
  }
}

/**
 * Para quien reservó. Cualquiera puede escribir un mail ajeno en el formulario, así que acá no va texto libre
 * (mensaje, zona): solo opciones conocidas, para que nadie use a ZETA para mandar publicidad o links.
 */
export function mailCliente(d: DatosPedido, fechaISO: string, uid: string): Mail {
  const conocidos: string[] = [...occasions, ...formats.map((f) => f.name)]
  const tipo = d.tipo.split(' · ').filter((t) => conocidos.includes(t)).join(' · ')
  const primero = unaLinea(d.nombre).split(' ')[0]
  const nombre = /^[\p{L}'’-]{1,30}$/u.test(primero) ? primero : ''
  const personas = /^\d{1,4}$/.test(d.personas) ? d.personas : ''
  const filas: [string, string][] = [
    ...(tipo ? [['Evento', tipo] as [string, string]] : []),
    ['Fecha', fechaISO ? `${fechaLarga(fechaISO)} (a confirmar)` : 'A definir'],
    ...(personas ? [['Invitados', personas] as [string, string]] : []),
  ]
  const evento: Evento = {
    titulo: `${tipo || 'Evento'} con ZETA (a confirmar)`,
    detalle: `Fecha pedida a ZETA, pendiente de confirmación.\n${site.url}`,
  }
  const botones: [string, string][] = []
  if (fechaISO) botones.push([googleCalendarUrl(fechaISO, evento), 'Agregar a Google Calendar'])
  botones.push([`https://wa.me/${site.whatsapp}`, 'Escribir por WhatsApp'])
  return {
    to: d.contacto.trim(),
    reply_to: site.email,
    subject: 'Recibimos tu pedido — ZETA',
    ...armar(
      nombre ? `Gracias, ${nombre}.` : 'Gracias.',
      'Recibimos tu pedido. Te respondemos dentro de las 24 horas hábiles. La fecha queda reservada recién cuando te la confirmemos.',
      filas,
      botones,
      `${fechaISO ? `${AVISO_ADJUNTO} ` : ''}Si no hiciste este pedido, ignorá este mail.`,
    ),
    ...(fechaISO ? {attachments: adjunto(archivoCalendario(fechaISO, uid, evento))} : {}),
  }
}

/* ---------- Envío ---------- */

// Topes para que nadie use el formulario para llenarle la casilla a otro ni gaste los 100 mails diarios del
// plan gratis. Viven en memoria: alcanza porque el sitio corre en una sola instancia (apphosting.yaml).
const POR_CASILLA = 3
const POR_DIA = 40
let dia0 = ''
let enviados = new Map<string, number>()
export function permiteCliente(casilla: string, hoy = new Date().toISOString().slice(0, 10)) {
  if (hoy !== dia0) {
    dia0 = hoy
    enviados = new Map()
  }
  const clave = casilla.trim().toLowerCase()
  const total = Array.from(enviados.values()).reduce((a, b) => a + b, 0)
  if (total >= POR_DIA || (enviados.get(clave) ?? 0) >= POR_CASILLA) return false
  enviados.set(clave, (enviados.get(clave) ?? 0) + 1)
  return true
}

async function enviar(apiKey: string, from: string, mail: Mail) {
  try {
    const r = await fetch(RESEND_URL, {
      method: 'POST',
      headers: {Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json'},
      body: JSON.stringify({from, ...mail}),
      signal: AbortSignal.timeout(8000),
    })
    if (!r.ok) console.error('Resend no aceptó el mail', r.status, (await r.text()).slice(0, 300))
    return r.ok
  } catch (error) {
    console.error('No se pudo enviar el mail', error)
    return false
  }
}

/**
 * Avisa al administrador y, si dejó un mail, a quien reservó. Devuelve si salió el del administrador.
 * RESEND_API_KEY y CONTACT_TO: sin ellas no se envía nada.
 * MAIL_FROM: remitente del dominio verificado en Resend. Sin ella solo sale el del administrador.
 */
export async function enviarMails(d: DatosPedido, fechaISO: string, uid: string) {
  const apiKey = process.env.RESEND_API_KEY
  const admin = process.env.CONTACT_TO
  const from = process.env.MAIL_FROM
  if (!apiKey || !admin) return false
  const cliente = from && isEmail(d.contacto.trim()) && !/[,;<>"]/.test(d.contacto) && permiteCliente(d.contacto)
  const [ok] = await Promise.all([
    enviar(apiKey, from || 'ZETA <onboarding@resend.dev>', mailAdmin(admin, d, fechaISO, uid)),
    cliente ? enviar(apiKey, from, mailCliente(d, fechaISO, uid)) : false,
  ])
  return ok
}
