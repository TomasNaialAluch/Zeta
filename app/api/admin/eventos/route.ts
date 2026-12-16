import {isAdmin} from '@/lib/firebase-admin'
import {guardarEventos, leerEventos, validar} from '@/lib/projects-store'

export const dynamic = 'force-dynamic'

const denied = () => Response.json({error: 'No autorizado'}, {status: 401})

export async function GET(request: Request) {
  if (!(await isAdmin(request))) return denied()
  return Response.json(await leerEventos())
}

export async function PUT(request: Request) {
  if (!(await isAdmin(request))) return denied()
  const items = validar(await request.json().catch(() => null))
  if (!items) return Response.json({error: 'Hay un evento sin título o con datos inválidos'}, {status: 400})
  await guardarEventos(items)
  return Response.json({ok: true})
}
