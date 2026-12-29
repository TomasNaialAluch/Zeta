import {site} from '@/content/site'
import {digits, isEmail, isPhone} from '@/lib/contact-fields'
import {archivoCalendario, fechaLarga, googleCalendarUrl, type Evento} from '@/lib/calendario'
import {codigoReserva, datosPublicos, diaPedido, estadoReserva, eventoCliente, filasReserva, linkReserva, type DatosPedido} from '@/lib/reserva'
import {tarjetaPng} from '@/lib/tarjeta'

const RESEND_URL = 'https://api.resend.com/emails'

const html = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const unaLinea = (s: string) => s.replace(/\s+/g, ' ').trim()

/* ---------- Armado de los mails ----------
 * La estética del sitio con lo que entienden los programas de mail: tablas, estilos en línea y colores planos.
 * Los colores van también en bgcolor. Las letras del sitio cargan solo donde se puede (Mail de Apple); en Gmail
 * se ve Georgia, por eso el logo es una imagen. Si las fotos no cargan, el texto se entiende igual.
 */

type Mail = {to: string; reply_to?: string; subject: string; text: string; html: string; attachments?: {filename: string; content: string}[]}
type Boton = [href: string, texto: string]
type Contenido = {
  asomo: string // lo que muestra la bandeja al lado del asunto
  foto: string
  titulo: string
  intro: string
  fechaISO: string
  codigo: string
  filas: [string, string][]
  botones: Boton[]
  aviso: string
}

const TINTA = '#0E0E0E'
const GRIS = '#5c574f'
const PAPEL = '#F4F1EB'
const SUAVE = '#C9C4BA'
const ORO = '#F5C04C'
const SERIF = "'Instrument Serif',Georgia,'Times New Roman',serif"
const SANS = 'Inter,Helvetica,Arial,sans-serif'
const TABLA = 'role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%"'
const img = (archivo: string) => `${site.url}/mails/${archivo}`

const boton = ([href, texto]: Boton, i: number) => {
  const [fondo, letra] = i ? [TINTA, PAPEL] : [PAPEL, TINTA]
  return `<tr><td style="padding:0 0 12px"><table ${TABLA}><tr><td align="center" bgcolor="${fondo}" style="background:${fondo};border:1px solid ${PAPEL}"><a href="${html(href)}" style="display:block;padding:17px 20px;font:600 16px/20px ${SANS};color:${letra};text-decoration:none">${html(texto)}</a></td></tr></table></td></tr>`
}

/** El comprobante: un papel claro sobre el fondo oscuro. El mismo diseño, como imagen, está en lib/tarjeta.tsx. */
function tarjeta({fechaISO, codigo, foto, filas}: Contenido) {
  const parte = (o: Intl.DateTimeFormatOptions) => new Date(`${fechaISO}T12:00:00Z`).toLocaleDateString('es-AR', {...o, timeZone: 'UTC'})
  const estado = `<span style="display:inline-block;margin-top:10px;padding:5px 11px;background:${TINTA};font:600 14px/20px ${SANS};color:${PAPEL}">${estadoReserva({fechaISO, confirmada: false})}</span>`
  const dia = fechaISO
    ? `<td class="d" valign="middle" style="padding-right:20px;font:400 104px/100px ${SERIF};color:${TINTA}">${parte({day: 'numeric'})}</td><td width="100%" valign="middle" style="font:400 26px/30px ${SERIF};color:${TINTA}">${parte({weekday: 'long'})}<br>${parte({month: 'long'})} ${parte({year: 'numeric'})}<br>${estado}</td>`
    : `<td>${estado}</td>`
  const renglones = filas
    .map(
      ([k, v]) =>
        `<tr><td width="112" valign="top" style="width:112px;padding:11px 12px 11px 0;border-top:1px solid ${SUAVE};font:400 16px/23px ${SANS};color:${GRIS}">${html(k)}</td><td valign="top" style="padding:11px 0;border-top:1px solid ${SUAVE};font:600 16px/23px ${SANS};color:${TINTA};word-break:break-word">${html(v).replace(/\n/g, '<br>')}</td></tr>`,
    )
    .join('')
  const muesca = (lado: string) => `<td width="13" style="width:13px;font-size:0;line-height:0"><div style="width:13px;height:26px;background:${TINTA};border-radius:${lado}">&nbsp;</div></td>`
  return `<table ${TABLA} bgcolor="${PAPEL}" style="background:${PAPEL}">
<tr><td><img src="${img(foto)}" width="544" alt="" style="display:block;width:100%;height:auto;border:0"></td></tr>
<tr><td class="c" style="padding:20px 28px 12px"><table ${TABLA}><tr><td class="n" style="font:400 25px/30px ${SERIF};color:${TINTA}">Comprobante de pedido</td>${codigo ? `<td align="right" style="font:600 17px/30px ${SANS};color:${TINTA};white-space:nowrap">${codigo}</td>` : ''}</tr></table></td></tr>
<tr><td><table ${TABLA}><tr>${muesca('0 13px 13px 0')}<td style="font-size:0;line-height:0"><div style="border-top:2px dashed #9b958b;margin:0 8px">&nbsp;</div></td>${muesca('13px 0 0 13px')}</tr></table></td></tr>
<tr><td class="c" style="padding:12px 28px 20px"><table ${TABLA}><tr>${dia}</tr></table></td></tr>
<tr><td class="c" style="padding:0 28px 16px"><table ${TABLA}>${renglones}</table></td></tr>
<tr><td><img src="${img('especias.jpg')}" width="544" alt="" style="display:block;width:100%;height:auto;border:0"></td></tr></table>`
}

function armar(c: Contenido) {
  const {titulo, intro, filas, botones, aviso} = c
  const pie: Boton[] = [
    [site.url, 'zetalezcano.com.ar'],
    [`https://instagram.com/${site.ig}`, `@${site.ig}`],
    [`mailto:${site.email}`, site.email],
  ]
  const texto = [
    'ZETA', '', titulo, '', intro, '',
    `Comprobante de pedido ${c.codigo}`.trim(),
    c.fechaISO ? fechaLarga(c.fechaISO) : '', estadoReserva({fechaISO: c.fechaISO, confirmada: false}), '',
    ...filas.map(([k, v]) => `${k}: ${v}`), '',
    ...botones.map(([href, t]) => `${t}: ${href}`), '',
    aviso, '', 'ZETA, Damián Lezcano', site.url,
  ]
  const fila = (dentro: string, relleno: string) => `<tr><td class="l" style="padding:${relleno}">${dentro}</td></tr>`
  return {
    text: texto.join('\n').replace(/\n{3,}/g, '\n\n'),
    html: `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>${html(titulo)}</title>
<style>@font-face{font-family:'Instrument Serif';src:url(${img('InstrumentSerif-Regular.ttf')})}:root{color-scheme:dark}@media(max-width:480px){.l{padding-left:16px!important;padding-right:16px!important}.c{padding-left:18px!important;padding-right:18px!important}.n{font-size:21px!important}.d{font-size:84px!important;line-height:84px!important;padding-right:14px!important}.t{font-size:46px!important;line-height:48px!important}}</style></head>
<body bgcolor="${TINTA}" style="margin:0;padding:0;background:${TINTA}">
<div style="display:none;max-height:0;overflow:hidden">${html(c.asomo)}</div>
<table ${TABLA} bgcolor="${TINTA}" style="background:${TINTA}"><tr><td align="center">
<table ${TABLA} style="max-width:600px;background:${TINTA}" bgcolor="${TINTA}">
${fila(`<a href="${site.url}" style="text-decoration:none"><img src="${img('zeta.png')}" width="84" alt="ZETA" style="display:block;border:0;font:400 38px/40px ${SERIF};color:${ORO}"></a>`, '26px 28px 22px')}
${fila(`<h1 class="t" style="margin:0;font:400 58px/60px ${SERIF};color:${PAPEL}">${html(titulo)}</h1><p style="margin:16px 0 0;font:400 18px/28px ${SANS};color:${PAPEL}">${html(intro)}</p>`, '8px 28px 28px')}
${fila(tarjeta(c), '0 28px 28px')}
${fila(`<table ${TABLA}>${botones.map(boton).join('')}</table>${aviso ? `<p style="margin:10px 0 0;font:400 15px/23px ${SANS};color:${SUAVE}">${html(aviso)}</p>` : ''}`, '0 28px 30px')}
${fila(`<p style="margin:0;padding-top:26px;border-top:1px solid #3a352f;font:400 24px/28px ${SERIF};color:${PAPEL}">ZETA, Damián Lezcano</p><p style="margin:8px 0 0;font:400 15px/26px ${SANS};color:${SUAVE}">Chef privado para cenas y eventos en Buenos Aires<br>${pie.map(([href, t]) => `<a href="${href}" style="color:${SUAVE};text-decoration:underline">${t}</a>`).join(' &nbsp; ')}</p>`, '0 28px 44px')}
</table></td></tr></table></body></html>`,
  }
}

const adjunto = (ics: string) => [{filename: 'reserva-zeta.ics', content: Buffer.from(ics).toString('base64')}]
const AVISO_ADJUNTO = 'Para iPhone, Outlook u otro calendario, abrí el archivo adjunto reserva-zeta.ics.'

/** Para el administrador: todos los datos, y "Responder" le escribe directo a la persona. */
export function mailAdmin(to: string, d: DatosPedido, fechaISO: string, uid: string, guardado = true, imagen?: Buffer): Mail {
  const nombre = unaLinea(d.nombre)
  const contacto = d.contacto.trim()
  const filas: [string, string][] = [
    ['Reserva de', nombre],
    ['Contacto', contacto],
    ['Evento', d.tipo],
    ['Invitados', d.personas],
    ['Zona', d.lugar],
    ['Restricciones', d.restricciones],
    ['Mensaje', d.mensaje],
  ]
  const conDatos = filas.filter(([, v]) => v.trim() && !['Sin indicar', 'Sin definir'].includes(v))
  const tipo = d.tipo === 'Sin indicar' ? 'Evento' : unaLinea(d.tipo) || 'Evento'
  const link = guardado ? linkReserva(uid) : undefined
  const evento: Evento = {
    titulo: `${nombre}: ${tipo} (a confirmar)`,
    detalle: conDatos.map(([k, v]) => `${k}: ${v}`).join('\n').slice(0, 1200) + (link ? `\n\nVer el comprobante ${codigoReserva(uid)}:` : ''),
    lugar: d.lugar === 'Sin indicar' ? undefined : unaLinea(d.lugar),
    link,
    imagen,
  }
  const botones: Boton[] = []
  if (isPhone(contacto)) {
    // Los números sin código de país se toman como celulares argentinos.
    const n = digits(contacto).replace(/^0+/, '')
    botones.push([`https://wa.me/${n.startsWith('54') || contacto.startsWith('+') ? n : `549${n}`}`, 'Responder por WhatsApp'])
  }
  if (fechaISO) botones.push([googleCalendarUrl(fechaISO, evento), 'Agregar a Google Calendar'])
  botones.push([`${site.url}/admin`, 'Ver en el admin'])
  return {
    to,
    ...(isEmail(contacto) ? {reply_to: contacto} : {}),
    subject: `Nueva reserva: ${nombre}, ${tipo}`.slice(0, 180),
    ...armar({
      asomo: `${tipo}. ${fechaISO ? fechaLarga(fechaISO) : 'Fecha a definir'}. ${contacto}`,
      foto: datosPublicos(d).foto,
      codigo: guardado ? codigoReserva(uid) : '',
      titulo: 'Entró una reserva.',
      intro: isEmail(contacto) ? 'Si respondés este mail, le llega directo a la persona.' : 'La persona dejó un teléfono, no un mail.',
      fechaISO,
      filas: conDatos,
      botones,
      aviso: fechaISO ? AVISO_ADJUNTO : 'Todavía no eligió fecha, por eso no hay evento para el calendario.',
    }),
    ...(fechaISO ? {attachments: adjunto(archivoCalendario(fechaISO, uid, evento))} : {}),
  }
}

/**
 * Para quien reservó. Cualquiera puede escribir un mail ajeno en el formulario, así que acá no va texto libre
 * (ver datosPublicos en lib/reserva.ts), para que nadie use a ZETA para mandar publicidad o links.
 */
export function mailCliente(d: DatosPedido, fechaISO: string, uid: string, guardado = true, imagen?: Buffer): Mail {
  const datos = datosPublicos(d)
  const {nombre} = datos
  const link = guardado ? linkReserva(uid) : undefined
  const evento = {...eventoCliente(datos, guardado ? uid : undefined), imagen}
  const botones: Boton[] = []
  if (fechaISO) {
    botones.push([googleCalendarUrl(fechaISO, evento), 'Agregar a Google Calendar'])
    if (link) botones.push([`${link}/calendario`, 'Agregar en iPhone u otro calendario'])
  }
  botones.push([`https://wa.me/${site.whatsapp}`, 'Escribir por WhatsApp'])
  return {
    to: d.contacto.trim(),
    reply_to: site.email,
    subject: nombre ? `${nombre}, recibimos tu reserva` : 'Recibimos tu reserva',
    ...armar({
      asomo: 'Te respondemos dentro de las 24 horas hábiles para confirmar la fecha.',
      foto: datos.foto,
      codigo: guardado ? codigoReserva(uid) : '',
      titulo: nombre ? `Gracias, ${nombre}.` : 'Gracias.',
      intro: 'Recibimos tu pedido. Te respondemos dentro de las 24 horas hábiles. La fecha queda reservada recién cuando te la confirmemos.',
      fechaISO,
      filas: [...filasReserva({...datos, pedida: diaPedido(new Date())}), ['Contacto', d.contacto.trim()]],
      botones,
      aviso: `${fechaISO && !link ? `${AVISO_ADJUNTO} ` : ''}Si no hiciste este pedido, ignorá este mail.`,
    }),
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
 * `guardado`: si el pedido quedó en la base; sin eso no existe su tarjeta (/reserva/…) y no se linkea.
 * RESEND_API_KEY y CONTACT_TO: sin ellas no se envía nada.
 * MAIL_FROM: remitente del dominio verificado en Resend. Sin ella solo sale el del administrador.
 */
export async function enviarMails(d: DatosPedido, fechaISO: string, uid: string, guardado: boolean) {
  const apiKey = process.env.RESEND_API_KEY
  const admin = process.env.CONTACT_TO
  const from = process.env.MAIL_FROM
  if (!apiKey || !admin) return false
  const cliente = from && isEmail(d.contacto.trim()) && !/[,;<>"]/.test(d.contacto) && permiteCliente(d.contacto)
  // La tarjeta que va adentro del evento. Si no se puede armar, los mails salen igual.
  const imagen =
    guardado && fechaISO
      ? await tarjetaPng({...datosPublicos(d), id: uid, fechaISO, pedida: diaPedido(new Date()), confirmada: false}).catch((error) => {
          console.error('No se pudo armar la tarjeta', error)
          return undefined
        })
      : undefined
  const [ok] = await Promise.all([
    enviar(apiKey, from || 'ZETA <onboarding@resend.dev>', mailAdmin(admin, d, fechaISO, uid, guardado, imagen)),
    cliente ? enviar(apiKey, from, mailCliente(d, fechaISO, uid, guardado, imagen)) : false,
  ])
  return ok
}
