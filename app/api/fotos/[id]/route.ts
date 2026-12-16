import {leerFoto} from '@/lib/projects-store'

export async function GET(_: Request, {params}: {params: {id: string}}) {
  if (!/^[A-Za-z0-9]+$/.test(params.id)) return new Response(null, {status: 404})
  const foto = await leerFoto(params.id)
  if (!foto) return new Response(null, {status: 404})
  const {type, data} = foto
  return new Response(new Uint8Array(data), {
    headers: {'Content-Type': type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff'},
  })
}
