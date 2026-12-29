'use client'
import {usePathname} from 'next/navigation'

/** Las carpetas de app/ y su dirección pública, igual que en next.config. */
const PUBLIC: Record<string, string> = {work: 'trabajos', about: 'sobre-mi', contact: 'contacto', terms: 'terminos'}

/**
 * La dirección pública de la página. Al compilar, Next da la de la carpeta ("/contact") y en el navegador
 * la pública ("/contacto"): sin esto, el encabezado sale distinto en cada lado y React tira error.
 */
export function usePublicPath() {
  return usePathname().replace(/^\/([^/]+)/, (all, first) => (PUBLIC[first] ? `/${PUBLIC[first]}` : all))
}
