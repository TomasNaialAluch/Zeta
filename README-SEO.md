# Upgrade SEO

## Qué incluye esta rama

| Cambio | Dónde |
|---|---|
| Imagen para compartir (Open Graph / Twitter) | `public/og.jpg` |
| Favicon e ícono para iOS | `app/favicon.ico`, `app/icon.png`, `app/apple-icon.png` |
| Título, descripción, canónica y OG por página | `lib/seo.ts` y cada `page.tsx` |
| H1 en Contacto (oculto a la vista) | `app/contact/page.tsx` |
| Datos estructurados (schema.org `FoodService`) | `lib/seo.ts`, `app/layout.tsx` |
| Sin precarga del video de transición en celular o con ahorro de datos | `components/layout/PageTransition.tsx` |

## Cómo editar los textos

- Páginas fijas: la llamada a `pageMeta(...)` al principio de cada `page.tsx`.
- Proyectos: el objeto `projectSeo` en `lib/seo.ts`, por slug. Un proyecto que no esté ahí usa un texto automático.
- Dominio de las canónicas: `site.url` en `content/site.ts`.

## Después del deploy

1. Confirmar que `https://zetalezcano.com.ar` resuelve (las canónicas y la imagen OG apuntan ahí).
2. Probar la tarjeta al compartir: https://developers.facebook.com/tools/debug/
3. Probar los datos estructurados: https://validator.schema.org/
4. Dar de alta el dominio en Search Console y enviar `/sitemap.xml`.

## Segunda tanda: contenido y URLs

| Cambio | Dónde |
|---|---|
| Texto descriptivo en los 8 proyectos | `content/project-texts.ts` |
| Páginas de servicio: cenas privadas, asados para eventos, eventos de empresa | `content/service-pages.ts`, `app/servicios/[slug]/` |
| Links a los servicios en el footer | `components/layout/Footer.tsx` |
| URLs en español con redirección 308 desde las viejas | `next.config.js` |
| Sitemap con las URLs nuevas | `app/sitemap.ts` |

### URLs

| Antes | Ahora |
|---|---|
| `/work` | `/trabajos` |
| `/work/:slug` | `/trabajos/:slug` |
| `/about` | `/sobre-mi` |
| `/contact` | `/contacto` |

Las carpetas dentro de `app/` siguen en inglés. Los links nuevos tienen que usar la URL en español.

### Editar contenido

- **Texto de un proyecto:** `content/project-texts.ts`. Si el evento tiene "contexto" cargado desde el admin, se muestra ese.
- **Página de servicio:** `content/service-pages.ts`. Agregar un objeto nuevo crea la página, el link en el footer y la entrada en el sitemap.

## Pendiente

- Revisar los textos de proyectos y servicios: son un borrador armado con los datos que ya estaban en el sitio.
- Fotos de Burga, Perú, Mar, Pulpo y Referencias, y foto en Sobre mí.
- Preguntas frecuentes (faltan precios, mínimo de personas, zonas, vajilla).
- Testimonios, cuando haya reseñas reales de clientes.
- Google Business Profile, Search Console e Instagram.
