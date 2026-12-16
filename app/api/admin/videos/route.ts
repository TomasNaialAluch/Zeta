import {mkdir, writeFile} from 'fs/promises'
import path from 'path'
import {isAdmin} from '@/lib/firebase-admin'
import {esLocal} from '@/lib/dev-store'
import {guardarVideos, leerVideos, validarVideos} from '@/lib/videos-store'

export const dynamic = 'force-dynamic'

const denied = () => Response.json({error: 'No autorizado'}, {status: 401})

export async function GET(request: Request) {
  if (!(await isAdmin(request))) return denied()
  return Response.json(await leerVideos())
}

export async function PUT(request: Request) {
  if (!(await isAdmin(request))) return denied()
  const items = validarVideos(await request.json().catch(() => null))
  if (!items) return Response.json({error: 'Hay un video sin título o con datos inválidos'}, {status: 400})
  await guardarVideos(items)
  return Response.json({ok: true})
}

/** Solo en local. En producción el navegador sube el archivo directo a Firebase Storage. */
export async function POST(request: Request) {
  if (!(await isAdmin(request))) return denied()
  if (!esLocal) return Response.json({error: 'No disponible'}, {status: 404})
  const id = `local${Date.now()}`
  const dir = path.join(process.cwd(), '.dev-data', 'videos')
  await mkdir(dir, {recursive: true})
  await writeFile(path.join(dir, `${id}.mp4`), Buffer.from(await request.arrayBuffer()))
  return Response.json({src: `/api/videos/${id}`})
}
