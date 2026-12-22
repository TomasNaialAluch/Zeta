'use client'
import {useCallback, useEffect, useState} from 'react'
import type {User} from 'firebase/auth'
import {getApp} from 'firebase/app'
import {getDownloadURL, getStorage, ref, uploadBytesResumable} from 'firebase/storage'
import type {ExperienceVideo as Video} from '@/content/experience'

const MAX_MB = 200

function toJpeg(source: CanvasImageSource, width: number, height: number): Promise<Blob> {
  const k = Math.min(1, 1080 / Math.max(width, height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * k)
  canvas.height = Math.round(height * k)
  canvas.getContext('2d')!.drawImage(source, 0, 0, canvas.width, canvas.height)
  return new Promise((ok, fail) =>
    canvas.toBlob((b) => (b && b.size < 1_000_000 ? ok(b) : fail(new Error('No pude armar la portada.'))), 'image/jpeg', 0.75),
  )
}

/** Saca la portada de un cuadro del propio video. */
function portadaDe(file: File): Promise<Blob> {
  return new Promise((ok, fail) => {
    const url = URL.createObjectURL(file)
    const v = document.createElement('video')
    const done = (run: () => void) => {
      clearTimeout(timer)
      URL.revokeObjectURL(url)
      run()
    }
    const error = () => done(() => fail(new Error(`El navegador no puede leer "${file.name}". Exportalo como MP4 (H.264) y probá de nuevo.`)))
    const timer = setTimeout(error, 20000)
    v.muted = true
    v.playsInline = true
    v.preload = 'auto'
    v.onerror = error
    v.onloadeddata = () => {
      v.currentTime = Math.min(1, v.duration / 2)
    }
    v.onseeked = () => {
      if (!v.videoWidth) return error()
      toJpeg(v, v.videoWidth, v.videoHeight).then((b) => done(() => ok(b)), (e) => done(() => fail(e)))
    }
    v.src = url
  })
}

export default function VideosAdmin({user}: {user: User}) {
  const [items, setItems] = useState<Video[] | null>(null)
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState('')

  const headers = useCallback(async () => ({Authorization: `Bearer ${await user.getIdToken()}`}), [user])

  useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch('/api/admin/videos', {headers: await headers(), cache: 'no-store'})
        if (!res.ok) throw new Error(`El servidor respondió ${res.status}`)
        setItems(await res.json())
      } catch (e) {
        setMsg(`No se pudieron cargar los videos. ${(e as Error).message}`)
      }
    })()
  }, [headers])

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const change = (next: Video[]) => {
    setItems(next)
    setDirty(true)
    setMsg('')
  }
  const patch = (i: number, p: Partial<Video>) => change(items!.map((v, j) => (j === i ? {...v, ...p} : v)))
  const move = (i: number, j: number) => {
    const next = [...items!]
    ;[next[i], next[j]] = [next[j], next[i]]
    change(next)
  }

  async function subirPortada(blob: Blob): Promise<string> {
    const res = await fetch('/api/admin/fotos', {method: 'POST', headers: {...(await headers()), 'Content-Type': 'image/jpeg'}, body: blob})
    if (!res.ok) throw new Error(`No se pudo subir la portada (${res.status}).`)
    return (await res.json()).src
  }

  async function subirArchivo(file: File): Promise<string> {
    if (process.env.NODE_ENV === 'development') {
      const res = await fetch('/api/admin/videos', {method: 'POST', headers: {...(await headers()), 'Content-Type': 'video/mp4'}, body: file})
      if (!res.ok) throw new Error(`No se pudo subir el video (${res.status}).`)
      return (await res.json()).src
    }
    const storage = getStorage(getApp(), 'gs://zeta-web-41868.firebasestorage.app')
    const task = uploadBytesResumable(ref(storage, `videos/${Date.now()}.mp4`), file, {contentType: 'video/mp4', cacheControl: 'public, max-age=31536000'})
    task.on('state_changed', (s) => setBusy(`SUBIENDO VIDEO… ${Math.round((s.bytesTransferred / s.totalBytes) * 100)}%`))
    await task
    return getDownloadURL(task.snapshot.ref)
  }

  async function agregar(file: File) {
    setMsg('')
    if (file.type !== 'video/mp4') return setMsg('El video tiene que ser MP4.')
    if (file.size > MAX_MB * 1024 * 1024) return setMsg(`El video pesa más de ${MAX_MB} MB. Comprimilo y probá de nuevo.`)
    try {
      setBusy('PREPARANDO…')
      const portada = await portadaDe(file)
      setBusy('SUBIENDO VIDEO…')
      const src = await subirArchivo(file)
      const poster = await subirPortada(portada)
      setItems((prev) => [...prev!, {src, poster, title: '', type: 'EVENTO', note: ''}])
      setDirty(true)
    } catch (e) {
      setMsg((e as Error).message)
    }
    setBusy('')
  }

  async function cambiarPortada(src: string, file: File) {
    setMsg('')
    setBusy('SUBIENDO PORTADA…')
    try {
      const bitmap = await createImageBitmap(file)
      const poster = await subirPortada(await toJpeg(bitmap, bitmap.width, bitmap.height))
      setItems((prev) => prev!.map((v) => (v.src === src ? {...v, poster} : v)))
      setDirty(true)
    } catch (e) {
      setMsg((e as Error).message)
    }
    setBusy('')
  }

  async function guardar() {
    setMsg('')
    if (items!.some((v) => !v.title.trim())) return setMsg('Ponele un título a cada video antes de guardar.')
    setBusy('GUARDANDO…')
    try {
      const res = await fetch('/api/admin/videos', {method: 'PUT', headers: {...(await headers()), 'Content-Type': 'application/json'}, body: JSON.stringify(items)})
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? `El servidor respondió ${res.status}`)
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
      <div className="flex flex-wrap items-center gap-3 mb-3">
        <label className={`${ghost} cursor-pointer ${busy ? 'opacity-30 pointer-events-none' : ''}`}>
          + SUBIR VIDEO
          <input type="file" accept="video/mp4" className="sr-only" disabled={!!busy}
            onChange={(ev) => { const f = ev.target.files?.[0]; ev.target.value = ''; if (f) agregar(f) }} />
        </label>
        <button className={solid} disabled={!!busy || !dirty} onClick={guardar}>GUARDAR Y PUBLICAR</button>
        <span className="meta text-g1">{busy || (dirty ? 'TENÉS CAMBIOS SIN GUARDAR' : '')}</span>
      </div>
      <p className="text-sm text-g1 mb-6">Los de Pizza omakase y Asado se ven en la página de esos trabajos. Los que agregues no aparecen en el sitio por ahora. MP4, mejor en vertical. La portada se arma sola y la podés cambiar.</p>
      {msg && <p role="status" className="meta mb-6 text-[#E2573B]">{msg}</p>}

      {!items.length && <p className="font-serif text-2xl text-g1">No hay videos. Sin videos, la sección no aparece en el inicio.</p>}
      <ul className="space-y-4">
        {items.map((v, i) => (
          <li key={v.src} className="border border-g2 p-4 md:p-5 flex flex-col md:flex-row gap-5">
            <div className="w-40 shrink-0">
              <video src={v.src} poster={v.poster} controls preload="none" playsInline className="w-full aspect-[9/16] bg-ink object-contain" />
              <label className={`${ghost} block text-center mt-2 cursor-pointer !px-2`}>
                CAMBIAR PORTADA
                <input type="file" accept="image/*" className="sr-only" disabled={!!busy}
                  onChange={(ev) => { const f = ev.target.files?.[0]; ev.target.value = ''; if (f) cambiarPortada(v.src, f) }} />
              </label>
            </div>
            <div className="flex-1 space-y-5">
              {(
                [
                  ['title', 'TÍTULO', 'ASADO'],
                  ['type', 'TIPO', 'EVENTO — PARRILLA'],
                  ['note', 'FRASE DEBAJO DEL VIDEO', 'Un día de evento: el fuego, la parrilla y la mesa.'],
                ] as const
              ).map(([key, label, ph]) => (
                <label key={key} className="block">
                  <span className="meta text-g1">{label}</span>
                  <input className={input} value={v[key]} placeholder={ph} onChange={(ev) => patch(i, {[key]: ev.target.value})} />
                </label>
              ))}
              <div className="flex flex-wrap items-center gap-3">
                <button className={ghost} disabled={!!busy || i === 0} onClick={() => move(i, i - 1)}>↑ SUBIR</button>
                <button className={ghost} disabled={!!busy || i === items.length - 1} onClick={() => move(i, i + 1)}>↓ BAJAR</button>
                <button className="meta px-2 py-2 text-[#E2573B] hover:underline disabled:opacity-30" disabled={!!busy}
                  onClick={() => confirm(`¿Sacar "${v.title || 'este video'}" de la página? Se aplica cuando toques Guardar.`) && change(items.filter((_, j) => j !== i))}>
                  QUITAR
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
