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

/** Los renglones del comprobante: los mismos en el mail y en la imagen. */
export const filasReserva = (r: Pick<Reserva, 'nombreCompleto' | 'tipo' | 'personas' | 'zona' | 'pedida'>) =>
  (
    [
      ['Reserva de', r.nombreCompleto],
      ['Evento', r.tipo],
      ['Invitados', r.personas],
      ['Zona', r.zona],
      ['Pedido el', r.pedida],
    ] as [string, string][]
  ).filter(([, v]) => v)

export const estadoReserva = (r: {confirmada: boolean; fechaISO: string}) =>
  r.confirmada ? 'Fecha confirmada' : r.fechaISO ? 'Fecha a confirmar por ZETA' : 'Fecha a definir'

/** El evento que queda en el calendario de quien reservó. */
export const eventoCliente = (r: {nombre: string; tipo: string; confirmada?: boolean}, id?: string): Evento => ({
  titulo: `ZETA, ${r.tipo}${r.nombre ? `, reserva de ${r.nombre}` : ''}${r.confirmada ? '' : ' (a confirmar)'}`,
  detalle: [
    r.confirmada ? 'Fecha confirmada por ZETA.' : 'Fecha pedida a ZETA, pendiente de confirmación.',
    ...(id ? [`Pedido ${codigoReserva(id)}`, '', 'Ver el comprobante:'] : []),
  ].join('\n'),
  link: id ? linkReserva(id) : site.url,
})
