import {cache} from 'react'
import {getFirestore} from 'firebase-admin/firestore'
import {pedidos} from '@/lib/firebase-admin'
import {esLocal, escribir, leer} from '@/lib/dev-store'
import {sobreMi as inicial, type SobreMi} from '@/content/about'

const doc = () => {
  pedidos() // asegura que la app de firebase-admin esté inicializada
  return getFirestore().collection('config').doc('sobre-mi')
}

export async function leerSobreMi(): Promise<SobreMi> {
  if (esLocal) return leer('sobre-mi.json', inicial)
  const snap = await doc().get()
  return snap.exists ? (snap.data() as SobreMi) : inicial
}

export const guardarSobreMi = (data: SobreMi) => (esLocal ? escribir('sobre-mi.json', data) : doc().set(data))

/** Lo que muestra el sitio. Si la base no responde, queda el contenido del código. */
export const getSobreMi = cache(async (): Promise<SobreMi> => {
  try {
    return await leerSobreMi()
  } catch (error) {
    console.error('No se pudo leer Sobre mí', error)
    return inicial
  }
})

const FOTO = /^\/(about\/[A-Za-z0-9_-]+\.jpg|api\/fotos\/[A-Za-z0-9]+)$/

export function validarSobreMi(raw: any): SobreMi | null {
  const texto = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max)
  const photo = texto(raw?.photo, 300)
  const paragraphs = (Array.isArray(raw?.paragraphs) ? raw.paragraphs : [])
    .map((p: unknown) => texto(p, 2000))
    .filter(Boolean)
    .slice(0, 30)
  if (!FOTO.test(photo) || !paragraphs.length) return null
  return {photo, paragraphs, phrase: texto(raw.phrase, 300), closing: texto(raw.closing, 300)}
}
