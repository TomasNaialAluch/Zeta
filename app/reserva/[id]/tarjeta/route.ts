import {buscarReserva} from '@/lib/reserva-store'
import {tarjetaPng} from '@/lib/tarjeta'

/** El comprobante como imagen. */
export async function GET(_: Request, {params}: {params: {id: string}}) {
  const r = await buscarReserva(params.id)
  if (!r) return new Response('No encontramos esta reserva.', {status: 404})
  return new Response(await tarjetaPng(r), {
    headers: {'Content-Type': 'image/png', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex'},
  })
}
