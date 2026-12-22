export type ServicePage = {
  slug: string
  nav: string
  title: string
  seoTitle: string
  description: string
  intro: string
  sections: [heading: string, text: string][]
  photos: {src: string; alt: string}[]
}

export const faq: [question: string, answer: string, link?: {label: string; href: string}][] = [
  ['¿Cuánto sale?', 'Se cotiza según la cantidad de personas, el menú, el lugar y lo que haga falta de servicio. Escribinos con esos datos y te pasamos una propuesta.'],
  ['¿Qué incluye?', 'Diseño del menú, planificación, compra de materia prima, producción, ejecución gastronómica y limpieza del espacio de trabajo. Mozos, vajilla, equipamiento, bebidas y traslado se cotizan aparte, según lo que necesite el evento.'],
  ['¿En qué zonas trabajan?', 'En CABA, Gran Buenos Aires y cualquier parte del país, con coordinación previa. El traslado se cotiza según la ubicación.'],
  ['¿Cómo reservo la fecha?', 'Respondemos dentro de las 24 horas hábiles. La fecha se confirma con una seña del 50%, según las políticas de cancelación de ZETA.', {label: 'VER TÉRMINOS Y CONDICIONES', href: '/terminos'}],
  ['¿Con cuánta anticipación hay que reservar?', 'Cuanto antes, mejor, sobre todo para fines de semana y diciembre. Si la fecha está cerca, consultanos igual.'],
  ['¿Hay un mínimo de personas?', 'Hicimos desde una cena para 5 hasta un evento para 150. Contanos cuántos son y vemos cómo encararlo.'],
  ['¿Se puede adaptar el menú?', 'El menú se conversa antes. Avisanos si hay alergias, restricciones o gente que no come algo, así te decimos qué se puede hacer.'],
  ['¿Qué hace falta tener en el lugar?', 'Depende del formato. Antes de confirmar vemos juntos la cocina o la parrilla, la vajilla, el espacio y qué habría que llevar.'],
]

export const servicePages: ServicePage[] = [
  {
    slug: 'cenas-privadas',
    nav: 'CENAS PRIVADAS',
    title: 'CENAS PRIVADAS',
    seoTitle: 'Cenas privadas con chef a domicilio en Buenos Aires — ZETA',
    description: 'Chef a domicilio para cenas privadas en Buenos Aires. Menú pensado para tu mesa, tu espacio y tu gente, por Damián Lezcano.',
    intro: 'Un chef cocinando en tu casa o en el lugar que elijas, con un menú pensado para esa mesa.',
    sections: [
      ['Cómo es', 'Partimos de la ocasión, del espacio y de quiénes se van a sentar. Con eso armamos el menú, de la entrada al postre.'],
      ['Qué cocinamos', 'Hicimos una cena peruana con aguachile, lomo saltado y suspiro limeño; una de mar con handrolls, sashimi y langostinos; otra con gilda, pasta, pulpo y pavlova. El menú cambia con cada mesa.'],
      ['Para qué ocasiones', 'Cumpleaños, aniversarios, una comida con amigos, una visita a la que querés recibir bien o ninguna excusa en particular.'],
    ],
    photos: [{src: '/projects/collaborations/zeta3010-99.jpg', alt: 'Ravioles crocantes con pepinillos y salsa'}],
  },
  {
    slug: 'asados-para-eventos',
    nav: 'ASADOS PARA EVENTOS',
    title: 'ASADOS PARA EVENTOS',
    seoTitle: 'Asados y parrillero para eventos en Buenos Aires — ZETA',
    description: 'Asados y servicio de parrillero para eventos, cumpleaños y fiestas en Buenos Aires. Brasas, achuras, carne y servicio por ZETA.',
    intro: 'Fuego, parrilla y servicio para que vos estés con tus invitados.',
    sections: [
      ['Cómo es', 'Cocinamos a la vista. Chorizos, morcillas, achuras, carne y lo que acompaña, saliendo en el momento.'],
      ['Algo que ya hicimos', 'Una parrilla para 50 invitados, con salsa criolla hecha en el día y los platos terminados frente a la gente.'],
      ['Para qué ocasiones', 'Cumpleaños, fiestas, encuentros de amigos o familia, eventos de marca y de empresa.'],
    ],
    photos: [{src: '/projects/rock-n-roll/zeta-19.jpg', alt: 'Chorizos y achuras sobre las brasas'}],
  },
  {
    slug: 'chef-para-cumpleanos',
    nav: 'CUMPLEAÑOS',
    title: 'CHEF PARA CUMPLEAÑOS',
    seoTitle: 'Chef para cumpleaños a domicilio en Buenos Aires — ZETA',
    description: 'Chef a domicilio para cumpleaños en Buenos Aires: cena sentada, asado o pizza omakase. Vos festejás, ZETA cocina.',
    intro: 'Vos te ocupás de cumplir años. De la comida nos ocupamos nosotros.',
    sections: [
      ['Si son pocos', 'Una cena sentada con un menú de varios pasos, pensado alrededor de quien cumple: lo que le gusta comer, un viaje, un plato de la infancia.'],
      ['Si son muchos', 'Un asado con la parrilla a la vista, hamburguesas o una pizza omakase, con la comida saliendo de a poco mientras la gente charla.'],
      ['Cómo lo armamos', 'Nos contás la fecha, el lugar, cuántos van a ser y qué clase de festejo te imaginás. Te devolvemos una propuesta y la ajustamos hasta que sea la tuya.'],
    ],
    photos: [{src: '/projects/pizza-omakase/zeta-2-3.jpg', alt: 'Sirviendo pizza a la mesa'}],
  },
  {
    slug: 'eventos-de-empresa',
    nav: 'EVENTOS DE EMPRESA',
    title: 'EVENTOS DE EMPRESA',
    seoTitle: 'Catering para eventos de empresa en Buenos Aires — ZETA',
    description: 'Propuestas gastronómicas para eventos de empresa y de marca en Buenos Aires: asado, hamburguesas, pizza omakase o un menú a medida.',
    intro: 'Comida que la gente va a comentar al día siguiente en la oficina.',
    sections: [
      ['Qué podemos hacer', 'Asado, hamburguesas, pizza omakase, o un menú pensado desde cero para una presentación, un lanzamiento o el cierre del año.'],
      ['A qué escala', 'Cocinamos desde cenas para 5 personas hasta un evento para 150 invitados.'],
      ['Cómo empezamos', 'Mandanos la fecha, el lugar, cuántas personas son y qué tienen en mente. Con eso armamos la propuesta.'],
    ],
    photos: [{src: '/projects/pizza-omakase/zeta-36.jpg', alt: 'Pizza recién salida del horno'}],
  },
]
