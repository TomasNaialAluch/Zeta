import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import WhatsAppLink from '@/components/ui/WhatsAppLink'
import {fechaLarga, googleCalendarUrl} from '@/lib/calendario'
import {codigoReserva, eventoCliente} from '@/lib/reserva'
import {buscarReserva} from '@/lib/reserva-store'
import {TARJETA} from '@/lib/tarjeta'

export const dynamic = 'force-dynamic'

type Props = {params: {id: string}}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const r = await buscarReserva(params.id)
  if (!r) return {title: 'Reserva', robots: {index: false}}
  const title = `${r.tipo} con ZETA`
  const description = `${r.nombre ? `Reserva de ${r.nombre}, ` : ''}${fechaLarga(r.fechaISO)}`
  const images = [{url: `/reserva/${params.id}/tarjeta`, ...TARJETA}]
  return {title, description, robots: {index: false, follow: false}, referrer: 'no-referrer', openGraph: {title, description, images}}
}

/** Adonde lleva el link que queda en el calendario: el comprobante. */
export default async function ReservaPage({params}: Props) {
  const r = await buscarReserva(params.id)
  if (!r) notFound()
  return (
    <main className="on-dark min-h-[100svh] bg-ink px-5 pb-20 pt-[96px] text-paper md:px-14 md:pt-[124px]">
      <div className="mx-auto grid max-w-[1000px] items-center gap-10 md:grid-cols-2 md:gap-16">
        {/* eslint-disable-next-line @next/next/no-img-element -- se arma en el momento, no pasa por el optimizador */}
        <img
          src={`/reserva/${params.id}/tarjeta`}
          {...TARJETA}
          alt={`Comprobante ${codigoReserva(r.id)}: ${r.tipo}, ${fechaLarga(r.fechaISO)}`}
          className="h-auto w-full"
        />
        <div>
          <h1 className="t-serif text-[46px] md:text-[64px]">{r.nombre ? `Tu reserva, ${r.nombre}.` : 'Tu reserva.'}</h1>
          <p className="mt-5 text-lg leading-[1.5] md:text-[21px]">
            {r.confirmada ? 'La fecha está confirmada. Nos vemos ahí.' : 'Recibimos tu pedido. La fecha queda reservada recién cuando te la confirmemos.'}
          </p>
          <div className="mt-8 flex flex-col gap-3.5">
            <a href={googleCalendarUrl(r.fechaISO, eventoCliente(r, r.id))} target="_blank" rel="noopener noreferrer" className="btn btn-p">
              Agregar a Google Calendar
            </a>
            <a href={`/reserva/${params.id}/calendario`} className="btn !px-3">
              iPhone u otro calendario
            </a>
            <WhatsAppLink className="btn">Escribir por WhatsApp</WhatsAppLink>
          </div>
        </div>
      </div>
    </main>
  )
}
