# Upgrade SEO

## Cómo mergear esta rama

### Situación (16/12/2026)

- `upgrade-seo` sale de `main` en `89fbeee` y tiene todo el trabajo de SEO.
- En la carpeta local, `main` tiene **cambios sin commitear**: admin, eventos en Firestore, contacto, etc. **Esos cambios no están en esta rama.**
- Los cambios de SEO **también están aplicados en la carpeta local**, sin commitear, porque se trabajaron ahí.
- Por eso un merge común da conflicto en 5 archivos: `app/page.tsx`, `app/sitemap.ts`, `app/work/page.tsx`, `app/work/[slug]/page.tsx`, `next.config.js`. En los cinco, la versión local ya incluye el SEO **más** los cambios nuevos, así que gana la local: se mergea con `-X ours`.

Esto se probó simulando el merge contra la carpeta local: con `-X ours` el resultado es idéntico a la carpeta más este README.

### Pasos

**No mergear el PR desde GitHub ni hacer `git pull` de esta rama antes de commitear lo local.**

1. Commitear todo lo local en una rama propia:
   ```sh
   git switch -c ajustes
   git add -A
   git status        # revisar que no entre ningún .env, clave ni log
   git commit -m "Admin, eventos y ajustes"
   ```
2. Traer el SEO, dándole prioridad a lo local en los conflictos:
   ```sh
   git fetch origin
   git merge -X ours origin/upgrade-seo
   ```
3. Frenar `npm run dev` y compilar:
   ```sh
   npm run build
   ```
4. Probar la lista de abajo.
5. Pasar a `main` y subir:
   ```sh
   git switch main
   git merge ajustes
   git push origin main
   ```
6. Deployar como siempre.

### Qué probar antes del push

- [ ] `/trabajos`, `/sobre-mi` y `/contacto` abren
- [ ] `/work`, `/about` y `/contact` redirigen a las de arriba
- [ ] `/servicios/chef-para-cumpleanos` abre
- [ ] `/trabajos/peru` muestra texto arriba y abajo de las fotos
- [ ] `/admin` entra y se pueden editar eventos
- [ ] El formulario de contacto envía
- [ ] `/sitemap.xml` lista las URLs en español

### Si se siguen haciendo ajustes antes de mergear

`-X ours` se queda con la versión local en cada conflicto, así que **si se borra o reescribe algo del SEO en local, eso se pierde sin avisar.** Mantener:

- Los links internos en español: `/trabajos`, `/sobre-mi`, `/contacto` (las carpetas en `app/` siguen en inglés).
- `redirects` y `rewrites` en `next.config.js` (conviven con el `distDir` de desarrollo).
- Los `metadata` / `generateMetadata` que usan `pageMeta` y `projectMeta` de `lib/seo.ts`.
- En `app/work/[slug]/page.tsx`, el render de `projectTexts` y `projectMore`.
- Los links a servicios en el footer y las rutas de servicios en `app/sitemap.ts`.

---

# Detalle de los cambios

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

## Tercera tanda

| Cambio | Dónde |
|---|---|
| Textos de proyectos llevados a ~250 palabras (la segunda parte va debajo de las fotos) | `content/project-texts.ts` (`projectMore`) |
| Página "Chef para cumpleaños" | `content/service-pages.ts` |
| Preguntas frecuentes en todas las páginas de servicio | `faq` en `content/service-pages.ts` |
| "Chef privado en Buenos Aires" en el H1 de la home, oculto a la vista | `components/home/Hero.tsx` |
| La intro en video no se muestra con ahorro de datos o conexión 2G/3G (en navegadores que lo informan) | `components/home/IntroVideo.tsx` |

### Sobre los textos

La segunda parte de cada proyecto habla del plato o del formato en general: no agrega datos del evento, porque no los tenemos. Las preguntas frecuentes no dan precios ni prometen nada. **Conviene que el cliente los lea antes de publicar.** Si un evento tiene "contexto" cargado desde el admin, se muestra ese y se oculta todo este texto.

## Pendiente

- Aprobación de los textos por parte del cliente.
- Fotos de Burga, Perú, Mar, Pulpo y Referencias, y foto en Sobre mí.
- Testimonios, cuando haya reseñas reales de clientes.
- Google Business Profile, Search Console e Instagram.
