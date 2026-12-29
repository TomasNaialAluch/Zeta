import {site} from '@/content/site'
import {digits, partesContacto} from '@/lib/contact-fields'
import {archivoCalendario, fechaLarga, googleCalendarUrl, type Evento} from '@/lib/calendario'
import {codigoReserva, datosPublicos, diaComanda, diaPedido, estadoReserva, eventoCliente, filasReserva, itemsReserva, linkReserva, type DatosPedido} from '@/lib/reserva'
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
  importante?: string
  fechaISO: string
  codigo: string
  filas: [string, string][]
  items: [string, string][]
  notas?: string
  botones: Boton[]
  aviso: string
}

const TINTA = '#0E0E0E'
const CLARO = '#F4F1EB'
const PAPEL = '#FBF9F4'
const SUAVE = '#C9C4BA'
const ORO = '#F5C04C'
const SERIF = "'Instrument Serif',Georgia,'Times New Roman',serif"
const SANS = 'Inter,Helvetica,Arial,sans-serif'
const MONO = "'Courier Prime','Courier New',Courier,monospace"
const TABLA = 'role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%"'
const img = (archivo: string) => `${site.url}/mails/${archivo}`

const boton = ([href, texto]: Boton, i: number) => {
  const [fondo, letra] = i ? [TINTA, CLARO] : [CLARO, TINTA]
  return `<tr><td style="padding:0 0 12px"><table ${TABLA}><tr><td align="center" bgcolor="${fondo}" style="background:${fondo};border:1px solid ${CLARO}"><a href="${html(href)}" style="display:block;padding:17px 20px;font:600 16px/20px ${SANS};color:${letra};text-decoration:none">${html(texto)}</a></td></tr></table></td></tr>`
}

/** El comprobante: una comanda de cocina colgada del riel. El mismo diseño, como imagen, está en lib/tarjeta.tsx. */
function comanda({fechaISO, codigo, foto, filas, items, notas}: Contenido) {
  const estado = estadoReserva({fechaISO, confirmada: false})
  const ancha = (archivo: string, alt = '') =>
    `<tr><td colspan="3"><img src="${img(archivo)}" width="544" alt="${alt}" style="display:block;width:100%;height:auto;border:0;font:400 60px/80px ${SERIF};color:${ORO};text-align:center"></td></tr>`
  // El papel deja un 6% libre a cada lado, igual que las imágenes de arriba y de abajo (assets-src/mails.py).
  const borde = `<td width="6%" style="width:6%;font-size:0;line-height:0">&nbsp;</td>`
  const papel = (dentro: string, relleno: string) =>
    `<tr>${borde}<td class="c" bgcolor="${PAPEL}" style="background:${PAPEL};padding:${relleno};color:${TINTA}">${dentro}</td>${borde}</tr>`
  const corte = `<div style="border-top:2px dashed ${TINTA};font-size:0;line-height:0;margin:14px 0">&nbsp;</div>`
  const par = (k: string, v: string) => {
    const clave = `font:400 16px/24px ${MONO};color:${TINTA}`
    const valor = `font:700 16px/24px ${MONO};color:${TINTA};word-break:break-word`
    // Un mail largo no entra al lado de su nombre sin cortarse: va en el renglón de abajo.
    return /\S{19}/.test(v)
      ? `<tr><td colspan="2" style="padding:3px 0 0;${clave}">${html(k)}</td></tr><tr><td colspan="2" align="right" style="padding:0 0 3px;${valor}">${html(v)}</td></tr>`
      : `<tr><td valign="top" style="padding:3px 12px 3px 0;${clave}">${html(k)}</td><td valign="top" align="right" style="padding:3px 0;${valor}">${html(v)}</td></tr>`
  }
  const item = ([n, t]: [string, string]) =>
    `<tr><td valign="top" style="padding:3px 14px 3px 0;font:700 19px/26px ${MONO};color:${TINTA};white-space:nowrap">${html(n)}</td><td width="100%" valign="top" style="padding:3px 0;font:700 19px/26px ${MONO};color:${TINTA}">${html(t)}</td></tr>`
  return `<table ${TABLA}>
${ancha(foto, 'ZETA')}
${papel(
  `<p style="margin:0;text-align:center;font:400 18px/24px ${MONO};color:${TINTA}">Comanda ${codigo}</p>${corte}
${fechaISO ? `<p class="d" style="margin:0;font:700 32px/38px ${MONO};color:${TINTA}">${diaComanda(fechaISO)}</p><p style="margin:2px 0 0;font:400 18px/24px ${MONO};color:${TINTA}">${fechaISO.slice(0, 4)}</p>${corte}` : ''}
<table ${TABLA}>${filas.map(([k, v]) => par(k, v)).join('')}</table>${corte}
<table ${TABLA}>${items.map(item).join('')}</table>${corte}
${notas ? `<p style="margin:0;font:400 17px/24px ${MONO};color:${TINTA};word-break:break-word">Notas:<br><b>${html(notas).replace(/\n/g, '<br>')}</b></p>${corte}` : ''}
<p style="margin:0;font:400 16px/23px ${MONO};color:${TINTA}">Pedido el ${diaPedido(new Date())}</p>
<img src="${img(estado.sello)}" width="190" align="right" alt="${estado.texto.toUpperCase()}" style="display:block;margin:12px 0 0 auto;border:0;font:700 19px/26px ${MONO};color:#A4371F">`,
  '18px 30px 10px',
)}
${ancha('picos.png')}</table>`
}

function armar(c: Contenido) {
  const {titulo, intro, importante, filas, items, notas, botones, aviso} = c
  const pie: Boton[] = [
    [site.url, 'zetalezcano.com.ar'],
    [`https://instagram.com/${site.ig}`, `@${site.ig}`],
    [`mailto:${site.email}`, site.email],
  ]
  const texto = [
    'ZETA', '', titulo, '', intro, '', importante ? `Importante: ${importante}` : '', '',
    `Comanda ${c.codigo}`.trim(),
    c.fechaISO ? fechaLarga(c.fechaISO) : '', estadoReserva({fechaISO: c.fechaISO, confirmada: false}).texto, '',
    ...filas.map(([k, v]) => `${k}: ${v}`), '',
    ...items.map(([n, t]) => `${n} ${t}`), '',
    ...(notas ? [`Notas: ${notas}`, ''] : []),
    ...botones.map(([href, t]) => `${t}: ${href}`), '',
    aviso, '', 'ZETA, Damián Lezcano', site.url,
  ]
  const fila = (dentro: string, relleno: string) => `<tr><td class="l" style="padding:${relleno}">${dentro}</td></tr>`
  return {
    text: texto.join('\n').replace(/\n{3,}/g, '\n\n'),
    html: `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>${html(titulo)}</title>
<style>@font-face{font-family:'Instrument Serif';src:url(${img('InstrumentSerif-Regular.ttf')})}@font-face{font-family:'Courier Prime';src:url(${img('CourierPrime-Regular.ttf')})}@font-face{font-family:'Courier Prime';font-weight:700;src:url(${img('CourierPrime-Bold.ttf')})}:root{color-scheme:dark}@media(max-width:480px){.l{padding-left:16px!important;padding-right:16px!important}.c{padding-left:18px!important;padding-right:18px!important}.d{font-size:25px!important;line-height:32px!important}.t{font-size:46px!important;line-height:48px!important}}</style></head>
<body bgcolor="${TINTA}" style="margin:0;padding:0;background:${TINTA}">
<div style="display:none;max-height:0;overflow:hidden">${html(c.asomo)}</div>
<table ${TABLA} bgcolor="${TINTA}" style="background:${TINTA}"><tr><td align="center">
<table ${TABLA} style="max-width:600px;background:${TINTA}" bgcolor="${TINTA}">
${fila(`<a href="${site.url}" style="text-decoration:none"><img src="${img('zeta.png')}" width="84" alt="ZETA" style="display:block;border:0;font:400 38px/40px ${SERIF};color:${ORO}"></a>`, '26px 28px 22px')}
${fila(`<h1 class="t" style="margin:0;font:400 58px/60px ${SERIF};color:${CLARO}">${html(titulo)}</h1><p style="margin:16px 0 0;font:400 18px/28px ${SANS};color:${CLARO}">${html(intro).replace(/Z-\w{6}/, '<span style="white-space:nowrap">$&</span>')}</p>${importante ? `<p style="margin:18px 0 0;padding:2px 0 2px 16px;border-left:3px solid ${ORO};font:400 18px/28px ${SANS};color:${CLARO}"><b style="color:${ORO}">Importante:</b> ${html(importante)}</p>` : ''}`, '8px 28px 28px')}
${fila(comanda(c), '0 28px 28px')}
${fila(`<table ${TABLA}>${botones.map(boton).join('')}</table>${aviso ? `<p style="margin:10px 0 0;font:400 15px/23px ${SANS};color:${SUAVE}">${html(aviso)}</p>` : ''}`, '0 28px 30px')}
${fila(`<p style="margin:0;padding-top:26px;border-top:1px solid #3a352f;font:400 24px/28px ${SERIF};color:${CLARO}">ZETA, Damián Lezcano</p><p style="margin:8px 0 0;font:400 15px/26px ${SANS};color:${SUAVE}">Chef privado para cenas y eventos en Buenos Aires<br>${pie.map(([href, t]) => `<a href="${href}" style="color:${SUAVE};text-decoration:underline">${t}</a>`).join(' &nbsp; ')}</p>`, '0 28px 44px')}
</table></td></tr></table></body></html>`,
  }
}

const adjunto = (ics: string) => [{filename: 'reserva-zeta.ics', content: Buffer.from(ics).toString('base64')}]
const AVISO_ADJUNTO = 'Para iPhone, Outlook u otro calendario, abrí el archivo adjunto reserva-zeta.ics.'

/** Para el administrador: todos los datos, y "Responder" le escribe directo a la persona. */
export function mailAdmin(to: string, d: DatosPedido, fechaISO: string, uid: string, guardado = true, imagen?: Buffer): Mail {
  const nombre = unaLinea(d.nombre)
  const contacto = d.contacto.trim()
  const {whatsapp, mail} = partesContacto(contacto)
  const filas: [string, string][] = [
    ['Cliente', nombre],
    ...(whatsapp || mail ? ([['WhatsApp', whatsapp], ['Mail', mail]] as [string, string][]) : ([['Contacto', contacto]] as [string, string][])),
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
  if (whatsapp) {
    // Los números sin código de país se toman como celulares argentinos.
    const n = digits(whatsapp).replace(/^0+/, '')
    botones.push([`https://wa.me/${n.startsWith('54') || whatsapp.startsWith('+') ? n : `549${n}`}`, 'Responder por WhatsApp'])
  }
  if (fechaISO) botones.push([googleCalendarUrl(fechaISO, evento), 'Agregar a Google Calendar'])
  botones.push([`${site.url}/admin`, 'Ver en el admin'])
  return {
    to,
    ...(mail ? {reply_to: mail} : {}),
    subject: `Nueva reserva: ${nombre}, ${tipo}`.slice(0, 180),
    ...armar({
      asomo: `${tipo}. ${fechaISO ? fechaLarga(fechaISO) : 'Fecha a definir'}. ${contacto}`,
      foto: datosPublicos(d).foto,
      codigo: guardado ? codigoReserva(uid) : '',
      titulo: 'Entró una reserva.',
      intro: mail ? 'Si respondés este mail, le llega directo a la persona.' : 'La persona dejó un teléfono, no un mail.',
      fechaISO,
      filas: conDatos.filter(([k]) => ['Cliente', 'WhatsApp', 'Mail', 'Contacto', 'Invitados', 'Zona'].includes(k)),
      items: itemsReserva(tipo, d.personas),
      notas: conDatos.filter(([k]) => ['Restricciones', 'Mensaje'].includes(k)).map(([, v]) => v).join('\n'),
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
  const {mail} = partesContacto(d.contacto)
  const datos = datosPublicos(d)
  const {nombre} = datos
  const cuando = fechaISO ? fechaLarga(fechaISO).replace(',', '') : ''
  const [primero, ...resto] = datos.tipo.split(' · ')
  const detalle = [
    [primero, ...resto.map((t) => t.toLowerCase())].join(', ').replace(/^./, (c) => c.toLowerCase()),
    datos.personas && `para ${datos.personas} ${datos.personas === '1' ? 'invitado' : 'invitados'}`,
    datos.zona && `en ${datos.zona}`,
  ]
    .filter(Boolean)
    .join(', ')
  const link = guardado ? linkReserva(uid) : undefined
  const evento = {...eventoCliente(datos, guardado ? uid : undefined), imagen}
  const botones: Boton[] = []
  if (fechaISO) {
    botones.push([googleCalendarUrl(fechaISO, evento), 'Agregar a Google Calendar'])
    if (link) botones.push([`${link}/calendario`, 'Agregar en iPhone u otro calendario'])
  }
  botones.push([`https://wa.me/${site.whatsapp}`, 'Escribir por WhatsApp'])
  return {
    to: mail,
    reply_to: site.email,
    subject: `Tu pedido de reserva${guardado ? ` ${codigoReserva(uid)}` : ''}${cuando && ` para el ${cuando}`}`,
    ...armar({
      asomo: 'Te respondemos dentro de las 24 horas hábiles para confirmar la fecha.',
      foto: datos.foto,
      codigo: guardado ? codigoReserva(uid) : '',
      titulo: nombre ? `Gracias, ${nombre}.` : 'Gracias.',
      // La reserva también en una oración: la entiende una persona, un lector de pantalla y el filtro de Gmail.
      intro: `Recibimos tu pedido de reserva${guardado ? ` ${codigoReserva(uid)}` : ''}${cuando && ` para el ${cuando}`}: ${detalle}.`,
      importante: `${fechaISO ? 'la fecha queda reservada recién cuando te la confirmemos. Te' : 'te'} respondemos dentro de las 24 horas hábiles. Si querés cambiar algo, respondé este mail.`,
      fechaISO,
      filas: [...filasReserva(datos), ['Contacto', mail]],
      items: itemsReserva(datos.tipo, datos.personas),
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
  const {mail} = partesContacto(d.contacto)
  const cliente = from && mail && !/[,;<>"]/.test(mail) && permiteCliente(mail)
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
