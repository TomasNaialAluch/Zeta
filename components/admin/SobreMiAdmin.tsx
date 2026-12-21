'use client'
import {useCallback, useEffect, useState} from 'react'
import type {User} from 'firebase/auth'
import {achicar} from '@/lib/achicar-foto'
import type {SobreMi} from '@/content/about'

export default function SobreMiAdmin({user}: {user: User}) {
  const [data, setData] = useState<SobreMi | null>(null)
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState('')

  const headers = useCallback(async () => ({Authorization: `Bearer ${await user.getIdToken()}`}), [user])

  useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch('/api/admin/sobre-mi', {headers: await headers(), cache: 'no-store'})
        if (!res.ok) throw new Error(`El servidor respondió ${res.status}`)
        setData(await res.json())
      } catch (e) {
        setMsg(`No se pudo cargar Sobre mí. ${(e as Error).message}`)
      }
    })()
  }, [headers])

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const patch = (p: Partial<SobreMi>) => {
    setData((prev) => ({...prev!, ...p}))
    setDirty(true)
    setMsg('')
  }

  async function cambiarFoto(file: File) {
    setMsg('')
    setBusy('SUBIENDO FOTO…')
    try {
      const blob = await achicar(file)
      const res = await fetch('/api/admin/fotos', {method: 'POST', headers: {...(await headers()), 'Content-Type': 'image/jpeg'}, body: blob})
      if (!res.ok) throw new Error(`No se pudo subir la foto (${res.status}).`)
      patch({photo: (await res.json()).src})
    } catch (e) {
      setMsg((e as Error).message)
    }
    setBusy('')
  }

  async function guardar() {
    setMsg('')
    if (!data!.paragraphs.some((p) => p.trim())) return setMsg('Escribí la descripción antes de guardar.')
    setBusy('GUARDANDO…')
    try {
      const res = await fetch('/api/admin/sobre-mi', {method: 'PUT', headers: {...(await headers()), 'Content-Type': 'application/json'}, body: JSON.stringify(data)})
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? `El servidor respondió ${res.status}`)
      setDirty(false)
      setMsg('Guardado. Ya se ve en la página.')
    } catch (e) {
      setMsg(`No se pudo guardar. ${(e as Error).message}`)
    }
    setBusy('')
  }

  const btn = 'meta px-4 py-2 border border-ink rounded-full transition-colors disabled:opacity-30'
  const input = 'w-full bg-transparent border-b border-ink py-2 outline-none'

  if (data === null) return <p className="meta text-g1">{msg || 'CARGANDO…'}</p>

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <button className={`${btn} bg-ink text-paper hover:opacity-80`} disabled={!!busy || !dirty} onClick={guardar}>GUARDAR Y PUBLICAR</button>
        <span className="meta text-g1">{busy || (dirty ? 'TENÉS CAMBIOS SIN GUARDAR' : '')}</span>
      </div>
      {msg && <p role="status" className="meta mb-6 text-[#E2573B]">{msg}</p>}

      <div className="grid md:grid-cols-3 gap-8">
        <div>
          <p className="meta text-g1 mb-3">FOTO</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={data.photo} alt="Foto actual de Sobre mí" className="w-full aspect-[4/5] object-cover bg-g2 mb-4" />
          <label className={`${btn} hover:bg-g2/70 inline-block cursor-pointer`}>
            CAMBIAR FOTO
            <input type="file" accept="image/*" className="sr-only" disabled={!!busy}
              onChange={(ev) => { const file = ev.target.files?.[0]; ev.target.value = ''; if (file) cambiarFoto(file) }} />
          </label>
          <p className="text-sm text-g1 mt-3">Conviene una foto vertical. Se recorta como la ves acá.</p>
        </div>
        <fieldset disabled={busy === 'GUARDANDO…'} className="md:col-span-2 min-w-0 space-y-5">
          <label className="block">
            <span className="meta text-g1">DESCRIPCIÓN (UN PÁRRAFO POR RENGLÓN)</span>
            <textarea className={input} rows={12} value={data.paragraphs.join('\n')} onChange={(ev) => patch({paragraphs: ev.target.value.split('\n')})} />
          </label>
          <label className="block">
            <span className="meta text-g1">FRASE EN CURSIVA (OPCIONAL)</span>
            <input className={input} value={data.phrase} onChange={(ev) => patch({phrase: ev.target.value})} />
          </label>
          <label className="block">
            <span className="meta text-g1">CIERRE EN MAYÚSCULAS (OPCIONAL)</span>
            <input className={input} value={data.closing} onChange={(ev) => patch({closing: ev.target.value})} />
          </label>
        </fieldset>
      </div>
    </div>
  )
}
