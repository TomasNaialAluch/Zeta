import type {Project} from '@/content/projects'
import type {QuotePreset} from '@/lib/quote-preset'

const sentence = (s: string) => {
  const t = s.trim().toLocaleLowerCase('es')
  return t.charAt(0).toLocaleUpperCase('es') + t.slice(1)
}
const words = (s: string) => s.trim().toLocaleLowerCase('es').replace(/(^|\s)\S/g, (c) => c.toLocaleUpperCase('es'))
/** "EVENTO — PARRILLA" o "EVENTO - PARRILLA" → ["EVENTO", "PARRILLA"] */
const parts = (type: string) => type.split(/\s+[—–-]\s+/).filter(Boolean)

/** Desde /admin los invitados a veces se cargan como número solo: "15" → "15 invitados". */
const guestsText = (guests = '') => {
  const g = guests.trim().toLocaleLowerCase('es')
  return /^\d+(\s*[–-]\s*\d+)?$/.test(g) ? `${g} invitados` : g
}

/** Renglón corto debajo del nombre: "Evento, parrilla, 50 invitados". */
export function projectSummary(p: Project) {
  const kind = p.type.trim().toLowerCase() === p.title.trim().toLowerCase() ? p.lines[0]?.replace(/\.$/, '') ?? '' : parts(p.type).join(', ')
  // UCHI × ZETA y otros nombres propios quedan como están.
  const label = /×/.test(kind) ? kind.split(', ').map((k) => (/×/.test(k) ? k : sentence(k))).join(', ') : sentence(kind)
  return [label, guestsText(p.guests)].filter(Boolean).join(', ')
}

/** Los datos de la ficha de un trabajo; los que faltan no se muestran. */
export function projectFacts(p: Project) {
  const format = parts(p.type).pop() ?? ''
  return [
    {label: 'Formato', value: /×/.test(format) ? format : sentence(format)},
    {label: 'Invitados', value: guestsText(p.guests).replace(/\s*invitados?$/, '')},
    {label: 'Lugar', value: words(p.place)},
    {label: 'Fecha', value: sentence(p.date)},
  ].filter((f) => f.value && f.value.toLowerCase() !== p.title.trim().toLowerCase())
}

/** Los trabajos que el inicio pone como ejemplo de un formato (content/services.ts). */
const RELAXED = ['burga', 'uchi-pp']

/** Lo que queda marcado en el formulario al tocar "Cotizar algo así" en un trabajo. Lo que no se sabe queda sin marcar. */
export function projectPreset(p: Project): QuotePreset {
  const type = p.type.toLocaleUpperCase('es')
  return {
    mensaje: `Me gustaría algo como ${p.title}.`,
    ocasion: type.includes('CENA PRIVADA') ? 'Cena en casa' : type.includes('EVENTO') ? 'Evento' : undefined,
    formato: RELAXED.includes(p.slug) ? 'Descontracturado' : type.includes('PASOS') ? 'Menú por pasos' : undefined,
  }
}
