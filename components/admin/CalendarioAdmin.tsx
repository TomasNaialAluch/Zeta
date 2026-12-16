'use client'
import {useState} from 'react'

type Pedido = {
  id: string
  nombre: string
  contacto: string
  tipo: string
  fechaISO: string
  personas: string
  estado: 'nuevo' | 'aceptado' | 'rechazado'
}

const DIAS = ['LU', 'MA', 'MI', 'JU', 'VI', 'SA', 'DO']
const toIso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`

/** Mes a mes: pedidos por aceptar en naranja, aceptados en verde. Los rechazados no se muestran. */
export default function CalendarioAdmin({items}: {items: Pedido[]}) {
  const now = new Date()
  const today = toIso(now.getFullYear(), now.getMonth(), now.getDate())
  const [view, setView] = useState({y: now.getFullYear(), m: now.getMonth()})
  const [picked, setPicked] = useState(today)

  const activos = items.filter((p) => p.estado !== 'rechazado')
  const byDay = new Map<string, Pedido[]>()
  for (const p of activos) if (p.fechaISO) byDay.set(p.fechaISO, [...(byDay.get(p.fechaISO) ?? []), p])
  const sinFecha = activos.filter((p) => !p.fechaISO)

  const move = (delta: number) => {
    const d = new Date(view.y, view.m + delta, 1)
    setView({y: d.getFullYear(), m: d.getMonth()})
  }
  const offset = (new Date(view.y, view.m, 1).getDay() + 6) % 7
  const days = new Date(view.y, view.m + 1, 0).getDate()
  const month = new Date(view.y, view.m, 1).toLocaleDateString('es-AR', {month: 'long', year: 'numeric'})
  const [py, pm, pd] = picked.split('-').map(Number)
  const pickedLabel = new Date(py, pm - 1, pd).toLocaleDateString('es-AR', {weekday: 'long', day: 'numeric', month: 'long'})
  const btn = 'meta px-4 py-2 border border-ink rounded-full hover:bg-g2/70 transition-colors'

  const card = (p: Pedido) => (
    <li key={p.id} className={`border-l-2 pl-3 py-1 ${p.estado === 'aceptado' ? 'border-[#2F7D4F]' : 'border-[#D97706]'}`}>
      <p className="meta text-g1">{p.estado === 'aceptado' ? 'ACEPTADO' : 'FALTA ACEPTAR'}</p>
      <p className="font-serif text-2xl">{p.nombre}</p>
      <p>{p.tipo} · Personas: {p.personas}</p>
      <p className="break-words">{p.contacto}</p>
    </li>
  )

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <button className={btn} aria-label="Mes anterior" onClick={() => move(-1)}>←</button>
        <h2 className="font-serif text-2xl md:text-4xl first-letter:uppercase flex-1 text-center">{month}</h2>
        <button className={btn} aria-label="Mes siguiente" onClick={() => move(1)}>→</button>
        <button className={btn} onClick={() => { setView({y: now.getFullYear(), m: now.getMonth()}); setPicked(today) }}>HOY</button>
      </div>

      <div className="grid grid-cols-7 gap-1 md:gap-2">
        {DIAS.map((d) => (
          <span key={d} className="meta text-g1 text-center py-1">{d}</span>
        ))}
        {Array.from({length: offset}, (_, i) => <span key={`x${i}`} />)}
        {Array.from({length: days}, (_, i) => {
          const iso = toIso(view.y, view.m, i + 1)
          const list = byDay.get(iso) ?? []
          return (
            <button
              key={iso}
              onClick={() => setPicked(iso)}
              aria-pressed={iso === picked}
              className={`min-h-[3.75rem] md:min-h-[6rem] border p-1 md:p-2 text-left align-top flex flex-col gap-1 transition-colors hover:border-ink ${
                iso === picked ? 'border-ink bg-g2/40' : 'border-g2'
              }`}
            >
              <span className={`meta ${iso === today ? 'underline underline-offset-4' : iso < today ? 'text-g1' : ''}`}>{i + 1}</span>
              {list.slice(0, 3).map((p) => (
                <span key={p.id} className={`block w-full truncate text-[10px] md:text-xs px-1 rounded text-paper ${p.estado === 'aceptado' ? 'bg-[#2F7D4F]' : 'bg-[#D97706]'}`}>
                  {p.nombre}
                </span>
              ))}
              {list.length > 3 && <span className="text-[10px] text-g1">+{list.length - 3}</span>}
            </button>
          )
        })}
      </div>

      <p className="meta text-g1 mt-4">
        <span className="inline-block w-3 h-3 bg-[#D97706] align-middle mr-2" />FALTA ACEPTAR
        <span className="inline-block w-3 h-3 bg-[#2F7D4F] align-middle ml-6 mr-2" />ACEPTADO
      </p>

      <h3 className="meta mt-10 mb-4">{pickedLabel}</h3>
      {byDay.get(picked)?.length ? (
        <ul className="space-y-5">{byDay.get(picked)!.map(card)}</ul>
      ) : (
        <p className="font-serif text-2xl text-g1">No hay nada este día.</p>
      )}

      {sinFecha.length > 0 && (
        <>
          <h3 className="meta mt-10 mb-4">SIN FECHA DEFINIDA ({sinFecha.length})</h3>
          <ul className="space-y-5">{sinFecha.map(card)}</ul>
        </>
      )}
    </div>
  )
}
