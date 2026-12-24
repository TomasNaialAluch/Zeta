import {quoteForm} from '@/content/site'

export type NavItem = {label: string; note: string; href: string; dot: string}

/** Menú. `note` y `dot` (el color de la bolita) se ven en el menú del celular. */
export const navLinks: NavItem[] = [
  {label: 'Servicios', note: 'Eventos, cenas en casa, empresas', href: '/#servicios', dot: 'text-rojo'},
  {label: 'Trabajos', note: 'Lo que ya cocinamos', href: '/#work', dot: 'text-oro'},
  {label: 'SCY', note: 'Viandas, menú de la semana', href: '/scy', dot: 'text-verde'},
  {label: 'Sobre mí', note: 'Damián Lezcano', href: '/sobre-mi', dot: 'text-canela'},
]

/** Orden de las páginas, como en un índice de revista: define hacia qué lado gira la hoja. */
export const pageOrder = ['/', '/trabajos', '/scy', '/sobre-mi', '/contacto']

/** Todo el sitio es oscuro, menos el admin y la cotización en tira (apagada). */
export const isDarkPage = (path: string) => !path.startsWith('/admin') && (path !== '/contacto' || quoteForm === 'pantalla')
