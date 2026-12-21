import type {Metadata} from 'next'
import type {Project} from '@/content/projects'
import {site} from '@/content/site'

/** Título, descripción, canónica y tarjeta para compartir de una página. */
export function pageMeta({
  title,
  description,
  path,
  image = '/og.jpg',
}: {
  title: string
  description: string
  path: string
  image?: string
}): Metadata {
  return {
    title: {absolute: title},
    description,
    alternates: {canonical: path},
    openGraph: {
      title,
      description,
      url: path,
      siteName: 'ZETA',
      type: 'website',
      locale: 'es_AR',
      images: [image],
    },
    twitter: {card: 'summary_large_image', title, description, images: [image]},
  }
}

// Textos para buscadores de los eventos conocidos. Uno nuevo cargado desde /admin usa el texto automático.
const projectSeo: Record<string, [title: string, description: string]> = {
  uchi: ['UCHI × ZETA, menú por pasos — ZETA', 'Una experiencia gastronómica de menú por pasos, con servicio de mesa. Colaboración entre UCHI y ZETA.'],
  'uchi-pp': ['PP, panchos de autor por UCHI × ZETA — ZETA', 'Panchos de autor, papas fritas, birra, buena música y un bingo musical: el encuentro descontracturado de UCHI × ZETA.'],
  sanguches: ['Sanguches para un evento de 150 personas — ZETA', 'Sanguches de carne desmechada, papines bravos y curry para un evento de 150 personas, por ZETA.'],
  burga: ['Hamburguesas para eventos en Buenos Aires — ZETA', 'Hamburguesas para un evento en Buenos Aires: fuego, producción y servicio por ZETA, Damián Lezcano.'],
  'rock-n-roll': ['Asado para eventos en Buenos Aires — ZETA', 'Parrilla para un evento de 50 invitados en Buenos Aires: chorizos, achuras, brasas y servicio. Mirá cómo trabaja ZETA.'],
  peru: ['Cena peruana a domicilio en Buenos Aires — ZETA', 'Cena privada de cocina peruana para 5 personas: aguachile, lomo saltado y suspiro limeño. Un menú de ZETA en Buenos Aires.'],
  mar: ['Cena privada de pescados y mariscos en Buenos Aires — ZETA', 'Handrolls, sashimi, trucha, lisa y langostinos. Una cena privada de mar por el chef Damián Lezcano en Buenos Aires.'],
  pulpo: ['Cena privada con pulpo en Buenos Aires — ZETA', 'Gilda, pasta, pulpo y pavlova: un menú de cena privada por el chef Damián Lezcano en Buenos Aires.'],
  'pizza-omakase': ['Pizza omakase para eventos en Buenos Aires — ZETA', 'Pizza omakase para eventos de 20 a 30 invitados en Buenos Aires, con horno a leña y servicio a la mesa por ZETA.'],
  collaborations: ['Colaboraciones gastronómicas en Buenos Aires — ZETA', 'Proyectos gastronómicos y colaboraciones de ZETA con marcas, espacios y cocineros en Buenos Aires.'],
  referencias: ['Referencias gastronómicas de Japón — ZETA', 'Fotografía, producto y cultura de Japón: referencias detrás de la cocina de ZETA y Damián Lezcano.'],
}

export function projectMeta(p: Project): Metadata {
  const custom = projectSeo[p.slug]
  const description =
    custom?.[1] ?? ([p.guests, ...p.lines, p.context].filter(Boolean).join(' — ').slice(0, 160) || `${p.type} en ${p.place}, por ZETA.`)
  return pageMeta({
    title: custom?.[0] ?? `${p.title} — ${p.type} — ZETA`,
    description,
    path: `/trabajos/${p.slug}`,
    image: p.images?.find((i) => i.src)?.src,
  })
}

export const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FoodService',
  '@id': `${site.url}/#zeta`,
  name: 'ZETA — Damián Lezcano',
  description: 'Chef privado en Buenos Aires: cenas privadas, eventos, pop ups y colaboraciones.',
  url: site.url,
  image: `${site.url}/og.jpg`,
  areaServed: ['Ciudad Autónoma de Buenos Aires', 'Gran Buenos Aires', 'Argentina'],
  provider: {'@type': 'Person', name: 'Damián Lezcano', jobTitle: 'Chef', url: `${site.url}/sobre-mi`},
  sameAs: [`https://instagram.com/${site.ig}`],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Servicios',
    itemListElement: ['Eventos privados y catering personalizado', 'Experiencias gastronómicas y chef a domicilio', 'Eventos corporativos y colaboraciones con marcas'].map((name) => ({
      '@type': 'Offer',
      itemOffered: {'@type': 'Service', name},
    })),
  },
}
