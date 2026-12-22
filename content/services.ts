export type Service = {name: string; description: string; links: {label: string; href: string}[]}

/** Servicios del inicio, en el orden en que ZETA quiere venderlos. Los links van a content/service-pages.ts. */
export const services: Service[] = [
  {
    name: 'EVENTOS PRIVADOS Y CATERING',
    description: 'Catering personalizado, desde encuentros íntimos hasta servicios de gran volumen.',
    links: [
      {label: 'ASADOS', href: '/servicios/asados-para-eventos'},
      {label: 'CUMPLEAÑOS', href: '/servicios/chef-para-cumpleanos'},
    ],
  },
  {
    name: 'EXPERIENCIAS Y CHEF A DOMICILIO',
    description: 'Cenas diseñadas alrededor de una mesa, un espacio y las personas que la comparten.',
    links: [{label: 'CENAS PRIVADAS', href: '/servicios/cenas-privadas'}],
  },
  {
    name: 'EMPRESAS Y MARCAS',
    description: 'Eventos corporativos, pop ups y colaboraciones con las que tenga sentido compartir mesa.',
    links: [{label: 'EVENTOS DE EMPRESA', href: '/servicios/eventos-de-empresa'}],
  },
]

export const hiringSteps: {text: string; link?: {label: string; href: string}}[] = [
  {text: 'Nos contás la fecha, el lugar, cuántos van a ser y qué tenés en mente.'},
  {text: 'Te respondemos dentro de las 24 horas hábiles y armamos un presupuesto a medida.'},
  {text: 'La fecha se reserva con una seña del 50%, según las políticas de cancelación de ZETA.', link: {label: 'TÉRMINOS Y CONDICIONES', href: '/terminos'}},
]

/** Qué entra siempre, qué se cotiza según el evento y dónde se trabaja. */
export const conditions = [
  {title: 'SIEMPRE INCLUYE', text: 'Diseño del menú, planificación, compra de materia prima, producción, ejecución gastronómica y limpieza del espacio de trabajo.'},
  {title: 'SE COTIZA APARTE', text: 'Según lo que necesite el evento: mozos, vajilla, equipamiento, bebidas y traslado.'},
  {title: 'DÓNDE', text: 'CABA, Gran Buenos Aires y cualquier parte del país, con coordinación previa.'},
]
