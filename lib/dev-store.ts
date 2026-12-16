/** Base de prueba para `npm run dev`: guarda en .dev-data/ y nunca toca Firestore. */
import {mkdir, readFile, writeFile} from 'fs/promises'
import path from 'path'

export const esLocal = process.env.NODE_ENV === 'development'
const dir = path.join(process.cwd(), '.dev-data')

export async function leer<T>(nombre: string, inicial: T): Promise<T> {
  try {
    return JSON.parse(await readFile(path.join(dir, nombre), 'utf8')) as T
  } catch {
    return inicial
  }
}

export async function escribir(nombre: string, valor: unknown) {
  await mkdir(dir, {recursive: true})
  await writeFile(path.join(dir, nombre), JSON.stringify(valor))
}
