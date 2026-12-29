import {pedidos} from '@/lib/firebase-admin'
import {esLocal, leer} from '@/lib/dev-store'
import {fechaValida} from '@/lib/calendario'
import {datosPublicos, diaPedido, type DatosPedido, type Reserva} from '@/lib/reserva'

type Guardado = Partial<DatosPedido> & {id?: string; fechaISO?: string; estado?: string; creado?: string}

/** Los datos que se pueden mostrar de una reserva guardada, o null si no existe, no tiene fecha o se rechazó. */
export async function buscarReserva(id: string): Promise<Reserva | null> {
  if (!/^[A-Za-z0-9]{1,40}$/.test(id)) return null
  const p = esLocal
    ? (await leer<Guardado[]>('pedidos.json', [])).find((x) => x.id === id)
    : ((await pedidos().doc(id).get()).data() as Guardado | undefined)
  const fechaISO = fechaValida(p?.fechaISO)
  if (!p || !fechaISO || p.estado === 'rechazado') return null
  return {...datosPublicos(p), id, fechaISO, pedida: p.creado ? diaPedido(p.creado) : '', confirmada: p.estado === 'aceptado'}
}
