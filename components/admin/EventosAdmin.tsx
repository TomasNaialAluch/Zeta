'use client'
import {useCallback, useEffect, useState} from 'react'
import type {User} from 'firebase/auth'
import type {Evento} from '@/lib/projects-store'

const LAYOUTS = [
  {id: 'full', label: 'Una foto grande'},
  {id: 'asym', label: 'Una foto, a un costado'},
  {id: 'pair', label: 'Dos fotos lado a lado (usa la 2ª y la 3ª)'},
] as const

const slugify = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'evento'

/** Achica la foto en el navegador hasta que entre en ~900 KB. */
async function achicar(file: File): Promise<Blob> {
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error(`No pude leer "${file.name}". Probá con una foto JPG o PNG.`)
  }
  for (const max of [1800, 1400, 1000]) {
    const k = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * k)
    canvas.height = Math.round(bitmap.height * k)
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    for (const q of [0.84, 0.72, 0.6]) {
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', q))
      if (blob && blob.size < 900_000) return blob
    }
  }
  throw new Error(`"${file.name}" es demasiado pesada.`)
}

function swap<T>(list: T[], i: number, j: number) {
  const next = [...list]
  ;[next[i], next[j]] = [next[j], next[i]]
  return next
}

export default function EventosAdmin({user}: {user: User}) {
  const [items, setItems] = useState<Evento[] | null>(null)
  const [open, setOpen] = useState<number | null>(null)
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState('')

  const headers = useCallback(async () => ({Authorization: `Bearer ${await user.getIdToken()}`}), [user])

  useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch('/api/admin/eventos', {headers: await headers(), cache: 'no-store'})
        if (!res.ok) throw new Error(`El servidor respondió ${res.status}`)
        setItems(await res.json())
      } catch (e) {
        setMsg(`No se pudieron cargar los eventos. ${(e as Error).message}`)
      }
    })()
  }, [headers])

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const change = (next: Evento[]) => {
    setItems(next)
    setDirty(true)
    setMsg('')
  }
  const patch = (i: number, p: Partial<Evento>) => change(items!.map((e, j) => (j === i ? {...e, ...p} : e)))

  function crear() {
    const used = new Set(items!.map((e) => e.slug))
    let slug = 'evento-nuevo'
    for (let n = 2; used.has(slug); n++) slug = `evento-nuevo-${n}`
    change([{slug, title: '', type: 'EVENTO', date: '', place: 'BUENOS AIRES', guests: '', lines: [], context: '', layout: 'full', photos: []}, ...items!])
    setOpen(0)
  }

  async function subir(i: number, files: File[]) {
    const slug = items![i].slug
    setMsg('')
    try {
      for (const [n, file] of files.entries()) {
        setBusy(`SUBIENDO FOTO ${n + 1} DE ${files.length}…`)
        const blob = await achicar(file)
        const res = await fetch('/api/admin/fotos', {method: 'POST', headers: {...(await headers()), 'Content-Type': 'image/jpeg'}, body: blob})
        if (!res.ok) throw new Error(`No se pudo subir "${file.name}" (${res.status}).`)
        const {src} = await res.json()
        setItems((prev) => prev!.map((e) => (e.slug === slug ? {...e, photos: [...e.photos, {src, kind: e.title || 'Foto del evento'}]} : e)))
        setDirty(true)
      }
    } catch (e) {
      setMsg((e as Error).message)
    }
    setBusy('')
  }

  async function guardar() {
    setMsg('')
    if (items!.some((e) => !e.title.trim())) return setMsg('Hay un evento sin título.')
    // A los nuevos se les arma la dirección a partir del título; los demás conservan la suya.
    const used = new Set(items!.filter((e) => !e.slug.startsWith('evento-nuevo')).map((e) => e.slug))
    const final = items!.map((e) => {
      if (!e.slug.startsWith('evento-nuevo')) return e
      const base = slugify(e.title)
      let slug = base
      for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`
      used.add(slug)
      return {...e, slug}
    })
    setBusy('GUARDANDO…')
    try {
      const res = await fetch('/api/admin/eventos', {method: 'PUT', headers: {...(await headers()), 'Content-Type': 'application/json'}, body: JSON.stringify(final)})
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? `El servidor respondió ${res.status}`)
      setItems(final)
      setDirty(false)
      setMsg('Guardado. Ya se ve en la página.')
    } catch (e) {
      setMsg(`No se pudo guardar. ${(e as Error).message}`)
    }
    setBusy('')
  }

  const btn = 'meta px-4 py-2 border border-ink rounded-full transition-colors disabled:opacity-30'
  const solid = `${btn} bg-ink text-paper hover:opacity-80`
  const ghost = `${btn} hover:bg-g2/70`
  const input = 'w-full bg-transparent border-b border-ink py-2 outline-none'

  if (items === null) return <p className="meta text-g1">{msg || 'CARGANDO…'}</p>

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <button className={ghost} disabled={!!busy} onClick={crear}>+ NUEVO EVENTO</button>
        <button className={solid} disabled={!!busy || !dirty} onClick={guardar}>GUARDAR Y PUBLICAR</button>
        <span className="meta text-g1">{busy || (dirty ? 'TENÉS CAMBIOS SIN GUARDAR' : '')}</span>
      </div>
      {msg && <p role="status" className="meta mb-6 text-[#E2573B]">{msg}</p>}

      <ul className="space-y-4">
        {items.map((e, i) => (
          <li key={e.slug} className="border border-g2 p-4 md:p-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="meta text-g1 w-8">{String(i + 1).padStart(3, '0')}</span>
              {e.photos[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={e.photos[0].src} alt="" className="w-14 h-14 object-cover" />
              ) : (
                <span className="w-14 h-14 bg-g2" />
              )}
              <span className="font-serif text-2xl flex-1 min-w-[8rem]">{e.title || 'Sin título'}</span>
              <button className={ghost} aria-label="Subir en el orden" disabled={!!busy || i === 0} onClick={() => { change(swap(items, i, i - 1)); setOpen(null) }}>↑</button>
              <button className={ghost} aria-label="Bajar en el orden" disabled={!!busy || i === items.length - 1} onClick={() => { change(swap(items, i, i + 1)); setOpen(null) }}>↓</button>
              <button className={ghost} onClick={() => setOpen(open === i ? null : i)}>{open === i ? 'CERRAR' : 'EDITAR'}</button>
            </div>

            {open === i && (
              <div className="mt-6 space-y-5">
                {(
                  [
                    ['title', 'TÍTULO', 'PIZZA OMAKASE'],
                    ['type', 'TIPO', 'EVENTO'],
                    ['date', 'FECHA', 'DIC 2026'],
                    ['place', 'LUGAR', 'BUENOS AIRES'],
                    ['guests', 'INVITADOS', '30 INVITADOS'],
                  ] as const
                ).map(([key, label, ph]) => (
                  <label key={key} className="block">
                    <span className="meta text-g1">{label}</span>
                    <input className={input} value={e[key]} placeholder={ph} onChange={(ev) => patch(i, {[key]: ev.target.value})} />
                  </label>
                ))}
                <label className="block">
                  <span className="meta text-g1">MENÚ O DESCRIPCIÓN (UNA LÍNEA POR RENGLÓN)</span>
                  <textarea className={input} rows={4} value={e.lines.join('\n')} onChange={(ev) => patch(i, {lines: ev.target.value.split('\n')})} />
                </label>
                <label className="block">
                  <span className="meta text-g1">TEXTO LARGO (OPCIONAL)</span>
                  <textarea className={input} rows={3} value={e.context} onChange={(ev) => patch(i, {context: ev.target.value})} />
                </label>
                <label className="block">
                  <span className="meta text-g1">CÓMO SE VE EN EL INICIO</span>
                  <select className={input} value={e.layout} onChange={(ev) => patch(i, {layout: ev.target.value as Evento['layout']})}>
                    {LAYOUTS.map((l) => (
                      <option key={l.id} value={l.id}>{l.label}</option>
                    ))}
                  </select>
                </label>

                <div>
                  <p className="meta text-g1 mb-1">FOTOS</p>
                  <p className="text-sm text-g1 mb-3">La foto principal es la que se ve primero en la página. Podés subir varias juntas.</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    {e.photos.map((f, j) => (
                      <div key={f.src}>
                        <div className="relative">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={f.src} alt={f.kind} className={`w-full aspect-square object-cover bg-g2 ${j === 0 ? 'ring-2 ring-ink' : ''}`} />
                          {j === 0 && <span className="meta absolute top-2 left-2 bg-ink text-paper px-2 py-1 rounded-full">★ PRINCIPAL</span>}
                        </div>
                        {j > 0 && (
                          <button className={`${ghost} w-full mt-2 !px-2`} onClick={() => patch(i, {photos: [f, ...e.photos.filter((_, k) => k !== j)]})}>
                            ☆ HACER PRINCIPAL
                          </button>
                        )}
                        <button className="meta w-full py-2 text-[#E2573B] hover:underline" onClick={() => patch(i, {photos: e.photos.filter((_, k) => k !== j)})}>
                          QUITAR
                        </button>
                      </div>
                    ))}
                  </div>
                  <label className={`${ghost} inline-block cursor-pointer`}>
                    + SUBIR FOTOS
                    <input type="file" accept="image/*" multiple className="sr-only" disabled={!!busy}
                      onChange={(ev) => { const files = Array.from(ev.target.files ?? []); ev.target.value = ''; if (files.length) subir(i, files) }} />
                  </label>
                </div>

                <button
                  className="meta underline underline-offset-4 text-[#E2573B] disabled:opacity-30"
                  disabled={!!busy || items.length === 1}
                  onClick={() => {
                    if (!confirm(`¿Sacar "${e.title || 'este evento'}" de la página? Se aplica cuando toques Guardar.`)) return
                    change(items.filter((_, j) => j !== i))
                    setOpen(null)
                  }}
                >
                  ELIMINAR EVENTO
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
