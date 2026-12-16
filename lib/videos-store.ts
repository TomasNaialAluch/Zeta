import {cache} from 'react'
import {getFirestore} from 'firebase-admin/firestore'
import {pedidos} from '@/lib/firebase-admin'
import {esLocal, escribir, leer} from '@/lib/dev-store'
import {experienceVideos as iniciales, type ExperienceVideo} from '@/content/experience'

const doc = () => {
  pedidos() // asegura que la app de firebase-admin esté inicializada
  return getFirestore().collection('config').doc('videos')
}

export async function leerVideos(): Promise<ExperienceVideo[]> {
  if (esLocal) return leer('videos.json', iniciales)
  const snap = await doc().get()
  return snap.exists ? (snap.data()!.items as ExperienceVideo[]) : iniciales
}

export const guardarVideos = (items: ExperienceVideo[]) => (esLocal ? escribir('videos.json', items) : doc().set({items}))

/** Lo que muestra el sitio. Si la base no responde, quedan los videos del código. */
export const getVideos = cache(async (): Promise<ExperienceVideo[]> => {
  try {
    return await leerVideos()
  } catch (error) {
    console.error('No se pudieron leer los videos', error)
    return iniciales
  }
})

const SRC = [
  /^\/experience\/[A-Za-z0-9_-]+\.mp4$/,
  /^\/api\/videos\/[A-Za-z0-9]+$/,
  /^https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/zeta-web-41868\.firebasestorage\.app\/o\/videos%2F[A-Za-z0-9.?=&_-]+$/,
]
const POSTER = /^\/(experience\/[A-Za-z0-9_-]+\.jpg|api\/fotos\/[A-Za-z0-9]+)$/

export function validarVideos(raw: unknown): ExperienceVideo[] | null {
  if (!Array.isArray(raw) || raw.length > 30) return null
  const texto = (v: unknown) => String(v ?? '').trim().slice(0, 300)
  const out: ExperienceVideo[] = []
  for (const v of raw) {
    const video = {src: texto(v?.src), poster: texto(v?.poster), title: texto(v?.title), type: texto(v?.type), note: texto(v?.note)}
    if (!video.title || !SRC.some((r) => r.test(video.src)) || !POSTER.test(video.poster)) return null
    out.push(video)
  }
  return out
}
