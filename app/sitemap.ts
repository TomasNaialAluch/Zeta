import {projects} from '@/content/projects'
import {site} from '@/content/site'
import {servicePages} from '@/content/service-pages'

export default function sitemap() {
  const paths = [
    '',
    '/trabajos',
    '/sobre-mi',
    '/contacto',
    ...servicePages.map((s) => `/servicios/${s.slug}`),
    ...projects.map((p) => `/trabajos/${p.slug}`),
  ]
  return paths.map((path) => ({url: site.url + path}))
}
