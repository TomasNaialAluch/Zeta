import {randomUUID} from 'crypto'
import {pedidos} from '@/lib/firebase-admin'
import {esLocal, escribir, leer} from '@/lib/dev-store'
import {fechaValida} from '@/lib/calendario'
import {enviarMails} from '@/lib/mails'
import type {DatosPedido} from '@/lib/reserva'

const FIELDS = ['nombre', 'contacto', 'tipo', 'lugar', 'fecha', 'personas', 'mensaje', 'restricciones'] as const

export async function POST(request: Request) {
  const raw = await request.json().catch(() => null)
  if (!raw || !String(raw.nombre ?? '').trim() || !String(raw.contacto ?? '').trim()) {
    return Response.json({ok: false, error: 'Faltan datos obligatorios'}, {status: 400})
  }
  // Solo los campos conocidos, con largo acotado.
  const data = Object.fromEntries(FIELDS.map((k) => [k, String(raw[k] ?? '').slice(0, 2000)])) as DatosPedido
  const fechaISO = fechaValida(raw.fechaISO)

  let saved = false
  let id = randomUUID().replace(/-/g, '').slice(0, 20)
  try {
    const pedido = {...data, fechaISO, estado: 'nuevo', enCalendario: false, creado: new Date().toISOString()}
    if (esLocal) {
      const items = await leer<object[]>('pedidos.json', [])
      await escribir('pedidos.json', [{id, ...pedido}, ...items])
    } else id = (await pedidos().add(pedido)).id
    saved = true
  } catch (error) {
    console.error('No se pudo guardar el pedido', error)
  }

  // Si falla un mail, el pedido ya quedó guardado en el admin.
  const mailed = await enviarMails(data, fechaISO, id, saved)

  if (!saved) console.log('CONSULTA', data)
  // En desarrollo no hay credenciales: la consola alcanza. En producción, si no quedó en ningún lado, se avisa.
  const ok = saved || mailed || process.env.NODE_ENV !== 'production'
  return Response.json({ok, ...(saved ? {id} : {})}, {status: ok ? 200 : 502})
}
