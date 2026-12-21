export type Service = {name: string; description: string; links: {label: string; href: string}[]}

/** Servicios del inicio. Los que tienen página propia (content/service-pages.ts) enlazan ahí. */
export const services: Service[] = [
  {
    name: 'CENAS PRIVADAS',
    description: 'Cenas diseñadas alrededor de una mesa, un espacio y las personas que la comparten.',
    links: [{label: 'VER CENAS PRIVADAS', href: '/servicios/cenas-privadas'}],
  },
  {
    name: 'EVENTOS',
    description: 'Desde encuentros íntimos hasta servicios de gran volumen.',
    links: [
      {label: 'ASADOS', href: '/servicios/asados-para-eventos'},
      {label: 'CUMPLEAÑOS', href: '/servicios/chef-para-cumpleanos'},
      {label: 'EMPRESAS', href: '/servicios/eventos-de-empresa'},
    ],
  },
  {
    name: 'POP UPS',
    description: 'ZETA ocupando temporalmente otros espacios.',
    links: [{label: 'CONSULTAR', href: '/contacto'}],
  },
  {
    name: 'COLABORACIONES',
    description: 'Cocina, marcas, artistas y proyectos con los que tenga sentido compartir mesa.',
    links: [{label: 'CONSULTAR', href: '/contacto'}],
  },
]

export const hiringSteps = [
  'Nos contás la fecha, el lugar, cuántos van a ser y qué tenés en mente.',
  'Te devolvemos una propuesta.',
  'La ajustamos hasta que sea la tuya.',
]
