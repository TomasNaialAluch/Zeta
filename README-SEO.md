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

## Pendiente

- Texto descriptivo en cada proyecto (hoy tienen 14 a 30 palabras).
- Fotos de Burga, Perú, Mar, Pulpo y Referencias.
- Páginas de servicio: cenas privadas, asados, eventos de empresa.
- Preguntas frecuentes: precios, mínimo de personas, zonas.
- URLs en español (con redirecciones 301).
- Google Business Profile e Instagram.
