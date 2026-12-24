import type {QuotePreset} from '@/lib/quote-preset'

/** Las ocasiones que se pueden marcar en el formulario de cotización. */
export const occasions = ['Evento', 'Cena en casa', 'Empresa'] as const
export type Occasion = (typeof occasions)[number]

type Photo = {src: string; alt: string; position: string}
type Color = 'text-rojo' | 'text-oro' | 'text-verde'

/** Qué se puede contratar, según la ocasión y en el orden en que ZETA quiere venderlo. */
export const services: {name: string; text: string; cta: string; preset: QuotePreset & {ocasion: Occasion}; color: Color; photo: Photo}[] = [
  {
    name: 'Eventos privados y catering',
    text: 'Cumpleaños, asados y festejos. Ya cocinamos para 5 y para 150 personas.',
    cta: 'Cotizar mi evento',
    preset: {ocasion: 'Evento'},
    color: 'text-rojo',
    photo: {src: '/projects/rock-n-roll/zeta-26.jpg', alt: 'El cocinero atendiendo la parrilla', position: '50% 70%'},
  },
  {
    name: 'Chef en tu casa',
    text: 'Una cena pensada alrededor de tu mesa, tu espacio y tu gente.',
    cta: 'Cotizar una cena',
    preset: {ocasion: 'Cena en casa'},
    color: 'text-oro',
    photo: {src: '/home/chef-en-tu-casa.jpg', alt: 'El cocinero terminando una fuente en la cocina', position: '22% 30%'},
  },
  {
    name: 'Empresas y marcas',
    text: 'Eventos corporativos, pop ups y colaboraciones, con una propuesta a medida.',
    cta: 'Cotizar para mi empresa',
    preset: {ocasion: 'Empresa'},
    color: 'text-verde',
    photo: {src: '/projects/pizza-omakase/zeta-44.jpg', alt: 'El cocinero en plena producción', position: '50% 30%'},
  },
]

/** Los formatos, con un ejemplo ya hecho. El nombre es también la opción del formulario de cotización. */
export const formats: {name: string; text: string; example: {title: string; text: string}; cta: string; color: Color; bar: string; photo: Photo}[] = [
  {
    name: 'Menú por pasos',
    text: 'Una cena servida plato a plato, con servicio de mesa.',
    example: {title: 'UCHI × ZETA', text: 'Una experiencia de menú por pasos, junto a UCHI.'},
    cta: 'Cotizar un menú por pasos',
    color: 'text-oro',
    bar: 'border-oro',
    // Provisoria: es de otra cena de ZETA. Cambiarla cuando lleguen las fotos de UCHI.
    photo: {src: '/home/menu-por-pasos.jpg', alt: 'Mesa servida en una cena de ZETA', position: '50% 62%'},
  },
  {
    name: 'Descontracturado',
    text: 'Comida de autor para comer con la mano y buena música.',
    example: {title: 'PP y Burga', text: 'En PP hubo panchos de autor, papas fritas, birra y un bingo musical.'},
    cta: 'Cotizar algo descontracturado',
    color: 'text-rojo',
    bar: 'border-rojo',
    photo: {src: '/home/descontracturado.jpg', alt: 'Mordiendo una hamburguesa de Burga', position: '50% 62%'},
  },
  {
    name: 'Para muchos',
    text: 'La misma cocina, con producción para gran cantidad de invitados.',
    example: {title: '150 personas', text: 'Ya cocinamos para esa cantidad en un solo evento.'},
    cta: 'Cotizar para muchos',
    color: 'text-verde',
    bar: 'border-verde',
    photo: {src: '/home/para-muchos.jpg', alt: 'Un evento de ZETA lleno de gente', position: '50% 50%'},
  },
]

export const hiringSteps: {title: string; text: string; color: Color; link?: {label: string; href: string}}[] = [
  {title: 'Nos contás', text: 'La fecha, el lugar, cuántos van a ser y qué tenés en mente.', color: 'text-rojo'},
  {title: 'Te cotizamos', text: 'Respondemos dentro de las 24 horas hábiles, con un presupuesto a medida.', color: 'text-oro'},
  {
    title: 'Reservás la fecha',
    text: 'Con una seña del 50%, según las',
    color: 'text-verde',
    link: {label: 'políticas de cancelación de ZETA', href: '/terminos'},
  },
]

/** Qué entra siempre, qué se cotiza según el evento y dónde se trabaja. */
export const included = ['Diseño del menú', 'Planificación', 'Compra de materia prima', 'Producción', 'Cocina en el evento', 'Limpieza del espacio de trabajo']
export const extras = ['Mozos', 'Vajilla', 'Equipamiento', 'Bebidas', 'Traslado']
export const zones = 'Vamos a CABA, Gran Buenos Aires y todo el país, con coordinación previa.'
