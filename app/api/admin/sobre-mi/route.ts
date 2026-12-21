import {isAdmin} from '@/lib/firebase-admin'
import {guardarSobreMi, leerSobreMi, validarSobreMi} from '@/lib/about-store'

export const dynamic = 'force-dynamic'

const denied = () => Response.json({error: 'No autorizado'}, {status: 401})

export async function GET(request: Request) {
  if (!(await isAdmin(request))) return denied()
  return Response.json(await leerSobreMi())
}

export async function PUT(request: Request) {
  if (!(await isAdmin(request))) return denied()
  const data = validarSobreMi(await request.json().catch(() => null))
  if (!data) return Response.json({error: 'Falta la foto o la descripción'}, {status: 400})
  await guardarSobreMi(data)
  return Response.json({ok: true})
}
