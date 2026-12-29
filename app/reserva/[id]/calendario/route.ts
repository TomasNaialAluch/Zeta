import {archivoCalendario} from '@/lib/calendario'
import {eventoCliente} from '@/lib/reserva'
import {buscarReserva} from '@/lib/reserva-store'
import {tarjetaPng} from '@/lib/tarjeta'

/** El archivo .ics: en iPhone abre directo la pantalla para agregar el evento. */
export async function GET(_: Request, {params}: {params: {id: string}}) {
  const r = await buscarReserva(params.id)
  if (!r) return new Response('No encontramos esta reserva.', {status: 404})
  const evento = {...eventoCliente(r, r.id), imagen: await tarjetaPng(r)}
  return new Response(archivoCalendario(r.fechaISO, r.id, evento, new Date(), r.confirmada), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'inline; filename="reserva-zeta.ics"',
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  })
}
