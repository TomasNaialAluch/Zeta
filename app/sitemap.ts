import {getProjects} from '@/lib/projects-store'
import {site} from '@/content/site'
import {servicePages} from '@/content/service-pages'

export const dynamic = 'force-dynamic'

export default async function sitemap() {
  const projects = await getProjects()
  const paths = [
    '',
    '/trabajos',
    '/sobre-mi',
    '/contacto',
    '/scy',
    '/terminos',
    ...servicePages.map((s) => `/servicios/${s.slug}`),
    ...projects.map((p) => `/trabajos/${p.slug}`),
  ]
  return paths.map((path) => ({url: site.url + path}))
}
