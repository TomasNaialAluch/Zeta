import {cache} from 'react'
import {getFirestore} from 'firebase-admin/firestore'
import {pedidos} from '@/lib/firebase-admin'
import {esLocal, escribir, leer} from '@/lib/dev-store'
import {projects as iniciales, type Project} from '@/content/projects'

/** Un evento tal como se guarda y se edita en /admin. */
export type Evento = {
  slug: string
  title: string
  type: string
  date: string
  place: string
  guests: string
  lines: string[]
  context: string
  layout: Project['layout']
  photos: {src: string; kind: string}[]
}

const db = () => {
  pedidos() // asegura que la app de firebase-admin esté inicializada
  return getFirestore()
}
export const fotos = () => db().collection('fotos')
const doc = () => db().collection('config').doc('eventos')

const desdeProyecto = (p: Project): Evento => ({
  slug: p.slug,
  title: p.title,
  type: p.type,
  date: p.date,
  place: p.place,
  guests: p.guests ?? '',
  lines: p.lines,
  context: p.context ?? '',
  layout: p.layout,
  photos: (p.images ?? []).flatMap((i) => (i.src ? [{src: i.src, kind: i.kind}] : [])),
})

const aProyecto = (e: Evento, i: number): Project => ({
  slug: e.slug,
  n: String(i + 1).padStart(3, '0'),
  title: e.title,
  type: e.type,
  date: e.date,
  place: e.place,
  guests: e.guests || undefined,
  lines: e.lines,
  context: e.context || undefined,
  // El diseño de a dos necesita tres fotos.
  layout: e.layout === 'pair' && e.photos.length > 0 && e.photos.length < 3 ? 'full' : e.layout,
  images: e.photos.length
    ? e.photos.map((f, j) => ({...f, ratio: j ? '4/5' : '3/2', size: j ? ('half' as const) : ('full' as const)}))
    : undefined,
})

export async function leerEventos(): Promise<Evento[]> {
  if (esLocal) return leer('eventos.json', iniciales.map(desdeProyecto))
  const snap = await doc().get()
  return snap.exists ? (snap.data()!.items as Evento[]) : iniciales.map(desdeProyecto)
}

export const guardarEventos = (items: Evento[]) => (esLocal ? escribir('eventos.json', items) : doc().set({items}))

export async function guardarFoto(type: string, data: Buffer): Promise<string> {
  if (esLocal) {
    const id = `local${Date.now()}${Math.floor(Math.random() * 1e6)}`
    await escribir(`foto-${id}.json`, {type, data: data.toString('base64')})
    return id
  }
  return (await fotos().add({type, data, creado: new Date().toISOString()})).id
}

export async function leerFoto(id: string): Promise<{type: string; data: Buffer} | null> {
  if (esLocal) {
    const f = await leer<{type: string; data: string} | null>(`foto-${id}.json`, null)
    return f && {type: f.type, data: Buffer.from(f.data, 'base64')}
  }
  const snap = await fotos().doc(id).get()
  return snap.exists ? (snap.data() as {type: string; data: Buffer}) : null
}

/** Lo que muestra el sitio. Si la base no responde, quedan los eventos del código. */
export const getProjects = cache(async (): Promise<Project[]> => {
  try {
    return (await leerEventos()).map(aProyecto)
  } catch (error) {
    console.error('No se pudieron leer los eventos', error)
    return iniciales
  }
})

export function validar(raw: unknown): Evento[] | null {
  if (!Array.isArray(raw) || !raw.length || raw.length > 100) return null
  const texto = (v: unknown, max = 300) => String(v ?? '').trim().slice(0, max)
  const seen = new Set<string>()
  const out: Evento[] = []
  for (const e of raw) {
    const slug = texto(e?.slug, 80)
    const title = texto(e?.title, 120)
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || seen.has(slug) || !title) return null
    seen.add(slug)
    const photos = (Array.isArray(e.photos) ? e.photos : []).slice(0, 60).map((f: any) => ({src: texto(f?.src), kind: texto(f?.kind)}))
    if (photos.some((f: {src: string}) => !/^\/(projects|api\/fotos)\/[A-Za-z0-9_./-]+$/.test(f.src) || f.src.includes('..'))) return null
    out.push({
      slug,
      title,
      type: texto(e.type),
      date: texto(e.date),
      place: texto(e.place),
      guests: texto(e.guests),
      lines: (Array.isArray(e.lines) ? e.lines : []).map((l: unknown) => texto(l)).filter(Boolean).slice(0, 30),
      context: texto(e.context, 3000),
      layout: ['full', 'asym', 'pair'].includes(e.layout) ? e.layout : 'full',
      photos,
    })
  }
  return out
}
