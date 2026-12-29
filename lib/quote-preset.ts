/** Lo que la persona ya eligió antes de llegar al formulario de cotización. */
export type QuotePreset = {ocasion?: string; formato?: string; mensaje?: string}

const KEY = 'zeta-cotizar'

export function savePreset(preset: QuotePreset) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(preset))
  } catch {}
}

/** Lo lee y lo borra: vale solo para la próxima vez que se abre el formulario. */
export function takePreset(): QuotePreset | null {
  try {
    const saved = sessionStorage.getItem(KEY)
    sessionStorage.removeItem(KEY)
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}
