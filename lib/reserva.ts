import {site} from '@/content/site'
import {formats, occasions} from '@/content/services'
import type {Evento} from '@/lib/calendario'

export type DatosPedido = Record<'nombre' | 'contacto' | 'tipo' | 'lugar' | 'fecha' | 'personas' | 'mensaje' | 'restricciones', string>

/** La página con el comprobante. El id es al azar (20 caracteres): solo la abre quien recibió el link. */
export const linkReserva = (id: string) => `${site.url}/reserva/${id}`
/** El código corto para nombrar un pedido por teléfono o WhatsApp. No alcanza para abrir la página. */
export const codigoReserva = (id: string) => `Z-${id.slice(0, 6).toUpperCase()}`

const FOTOS: [string, string][] = [
  ['Cena en casa', 'cena.jpg'],
  ['Empresa', 'empresa.jpg'],
  ['Evento', 'evento.jpg'],
]

/**
 * Lo que se le muestra a quien reservó. Cualquiera puede escribir un mail ajeno en el formulario, así que el
 * mensaje no va, y el nombre y la zona solo si parecen eso: sin links, teléfonos ni textos largos.
 */
export function datosPublicos(d: Partial<DatosPedido>) {
  const limpio = (v?: string) => (v ?? '').trim().replace(/\s+/g, ' ')
  const conocidos: string[] = [...occasions, ...formats.map((f) => f.name)]
  const elegidos = (d.tipo ?? '').split(' · ').filter((t) => conocidos.includes(t))
  const completo = limpio(d.nombre)
  const nombreCompleto = /^[\p{L}'’-]{1,20}( [\p{L}'’-]{1,20}){0,3}$/u.test(completo) ? completo : ''
  const zona = limpio(d.lugar)
  return {
    nombreCompleto,
    nombre: nombreCompleto.split(' ')[0],
    tipo: elegidos.join(' · ') || 'Evento',
    personas: /^\d{1,4}$/.test(d.personas ?? '') ? d.personas! : '',
    zona: zona !== 'Sin indicar' && /^[\p{L}\d ,'’-]{2,40}$/u.test(zona) && !/\d{5}|www|http/i.test(zona) ? zona : '',
    foto: FOTOS.find(([t]) => elegidos.includes(t))?.[1] ?? 'plato.jpg',
  }
}

export type Reserva = ReturnType<typeof datosPublicos> & {id: string; fechaISO: string; pedida: string; confirmada: boolean}

/** El día en que se hizo el pedido, en hora argentina. */
export const diaPedido = (creado: string | Date) =>
  new Date(creado).toLocaleDateString('es-AR', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Argentina/Buenos_Aires'})

/** Los renglones de la comanda: los mismos en el mail y en la imagen. */
export const filasReserva = (r: Pick<Reserva, 'nombreCompleto' | 'personas' | 'zona'>) =>
  (
    [
      ['Cliente', r.nombreCompleto],
      ['Invitados', r.personas],
      ['Zona', r.zona],
    ] as [string, string][]
  ).filter(([, v]) => v)

/** Lo pedido, como en una comanda: "1 Cena en casa", "12 Menú por pasos" (el formato, uno por invitado). */
export const itemsReserva = (tipo: string, personas: string): [string, string][] =>
  tipo.split(' · ').map((t) => t === 'Todavía no sé' ? ['-', 'Formato a definir'] : [formats.some((f) => f.name === t) && /^\d+$/.test(personas) ? personas : '1', t])

/** "DOM 14 MARZO" */
export function diaComanda(iso: string) {
  const parte = (o: Intl.DateTimeFormatOptions) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('es-AR', {...o, timeZone: 'UTC'})
  return `${parte({weekday: 'short'}).replace('.', '')} ${parte({day: 'numeric'})} ${parte({month: 'long'})}`.toUpperCase()
}

export const estadoReserva = (r: {confirmada: boolean; fechaISO: string}) =>
  r.confirmada ? {texto: 'Fecha confirmada', sello: 'sello-confirmada.png'} : r.fechaISO ? {texto: 'Fecha a confirmar', sello: 'sello-confirmar.png'} : {texto: 'Fecha a definir', sello: 'sello-definir.png'}

/** El evento que queda en el calendario de quien reservó. */
export const eventoCliente = (r: {nombre: string; tipo: string; confirmada?: boolean}, id?: string): Evento => ({
  titulo: `ZETA, ${r.tipo}${r.nombre ? `, reserva de ${r.nombre}` : ''}${r.confirmada ? '' : ' (a confirmar)'}`,
  detalle: [
    r.confirmada ? 'Fecha confirmada por ZETA.' : 'Fecha pedida a ZETA, pendiente de confirmación.',
    '',
    'ZETA, Damián Lezcano. Chef privado para cenas y eventos.',
    ...(id ? [site.url, '', `Pedido ${codigoReserva(id)}`, 'Ver el comprobante:'] : []),
  ].join('\n'),
  link: id ? linkReserva(id) : site.url,
})
