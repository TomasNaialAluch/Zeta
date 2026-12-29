import {codigoReserva, diaComanda, estadoReserva, itemsReserva} from '@/lib/reserva'

export type DatosComanda = {name: string; date?: string; type?: string; id?: string; people?: string}

/**
 * La comanda del mail, en chico, para la pantalla de gracias. ThankYou la anima: aparece el riel ([data-riel]),
 * cae el papel ([data-papel]) y se estampa el sello ([data-sello]).
 */
export default function ComandaMini({name, date, type, id, people = ''}: DatosComanda) {
  const corte = <div className="my-2 border-t-2 border-dashed border-ink" />
  const papel = (
    <div data-papel className="comanda-papel mx-auto w-[236px] bg-[#FBF9F4] px-5 pb-6 pt-5 text-left text-[14px] leading-[1.45] text-ink">
      <div className="t-serif text-center text-[46px] !leading-[.85]">ZETA</div>
      {id && <div className="mt-1.5 text-center">Comanda {codigoReserva(id)}</div>}
      {corte}
      {date && (
        <>
          <div className="whitespace-nowrap text-[18px] font-bold tracking-tight">{diaComanda(date)}</div>
          {corte}
        </>
      )}
      <div className="truncate font-bold">{name}</div>
      {itemsReserva(type || 'Evento', people).map(([n, t]) => (
        <div key={t} className="flex gap-2">
          <span className="min-w-[2ch]">{n}</span>
          <span>{t}</span>
        </div>
      ))}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img data-sello src={`/mails/${estadoReserva({confirmada: false, fechaISO: date ?? ''}).sello}`} alt="" width={124} height={52} className="ml-auto mt-2 block" />
    </div>
  )
  const quieto = (el: HTMLElement | null) => {
    // La pantalla vuelve al inicio con cualquier toque: la comanda queda afuera.
    if (el) el.onpointerdown = (e) => e.stopPropagation()
  }
  return (
    <div data-comanda aria-hidden className="relative mt-5 w-[300px] font-[family-name:'Courier_Prime',monospace]">
      <div data-riel className="comanda-riel relative z-10 h-3.5 w-full" />
      <div className="comanda-caida -mt-1.5">
        {id && date ? (
          <a ref={quieto} href={`/reserva/${id}`} target="_blank" rel="noopener noreferrer" tabIndex={-1} className="pointer-events-auto block">
            {papel}
          </a>
        ) : (
          <div ref={quieto} className="pointer-events-auto">
            {papel}
          </div>
        )}
      </div>
    </div>
  )
}
