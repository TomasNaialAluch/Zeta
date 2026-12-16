import {isAdmin} from '@/lib/firebase-admin'
import {guardarFoto} from '@/lib/projects-store'

const TYPES = ['image/webp', 'image/jpeg']

export async function POST(request: Request) {
  if (!(await isAdmin(request))) return Response.json({error: 'No autorizado'}, {status: 401})
  const type = request.headers.get('content-type') ?? ''
  if (!TYPES.includes(type)) return Response.json({error: 'Formato no admitido'}, {status: 415})
  const data = Buffer.from(await request.arrayBuffer())
  // Un documento de Firestore admite 1 MiB; el navegador ya la achica antes de mandarla.
  if (!data.length || data.length > 1_000_000) return Response.json({error: 'La foto es muy pesada'}, {status: 413})
  return Response.json({src: `/api/fotos/${await guardarFoto(type, data)}`})
}
