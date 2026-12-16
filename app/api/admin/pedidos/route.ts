import {isAdmin, pedidos} from '@/lib/firebase-admin'
import {esLocal, escribir, leer} from '@/lib/dev-store'



export const dynamic = 'force-dynamic'

const denied = () => Response.json({error: 'No autorizado'}, {status: 401})

export async function GET(request: Request) {
  if (!(await isAdmin(request))) return denied()
  if (esLocal) return Response.json(await leer<{id: string}[]>('pedidos.json', []))
  const snap = await pedidos().orderBy('creado', 'desc').limit(500).get()
  return Response.json(snap.docs.map((d) => ({id: d.id, ...d.data()})))
}

export async function PATCH(request: Request) {
  if (!(await isAdmin(request))) return denied()
  const body = await request.json().catch(() => null)
  const id = String(body?.id ?? '')
  if (!/^[A-Za-z0-9]+$/.test(id)) return Response.json({error: 'Pedido inválido'}, {status: 400})
  const patch: Record<string, unknown> = {}
  if (['nuevo', 'aceptado', 'rechazado'].includes(body.estado)) patch.estado = body.estado
  if (typeof body.enCalendario === 'boolean') patch.enCalendario = body.enCalendario
  if (!Object.keys(patch).length) return Response.json({error: 'Nada para cambiar'}, {status: 400})
  if (esLocal) {
    const items = await leer<{id: string}[]>('pedidos.json', [])
    await escribir('pedidos.json', items.map((p) => (p.id === id ? {...p, ...patch} : p)))
    return Response.json({ok: true})
  }
  await pedidos().doc(id).update(patch)
  return Response.json({ok: true})
}
