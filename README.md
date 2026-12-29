# ZETA — Web de Damián Lezcano

Sitio y panel de administración de **ZETA** (chef Damián Lezcano, Instagram [@zeta.lezcano](https://www.instagram.com/zeta.lezcano/)): cenas privadas, asados, eventos y pop ups a domicilio en Buenos Aires. No tiene local.

Este README está pensado para que alguien (una persona o un asistente de IA) pueda seguir el proyecto **desde cero, sin conversaciones previas**. Estado al 21/12/2026.

---

## 1. Links

| Qué | Link |
| --- | --- |
| Página | https://zetalezcano.com.ar |
| Panel de administración | https://zetalezcano.com.ar/admin |
| Instagram del chef | https://www.instagram.com/zeta.lezcano/ (@zeta.lezcano) |
| URL de respaldo (Firebase) | https://zeta--zeta-web-41868.us-central1.hosted.app |
| Repositorio (**es público**) | https://github.com/TomasNaialAluch/Zeta |
| Consola de Firebase | https://console.firebase.google.com/project/zeta-web-41868/overview |

## 2. Dónde está cada cosa

| Servicio | Para qué | Detalle |
| --- | --- | --- |
| **GitHub** | Código | Rama `main`. **Subir a GitHub no publica la página**: el deploy es manual. |
| **Firebase App Hosting** | La página | Proyecto `zeta-web-41868`, backend `zeta`, región `us-central1`, plan Blaze (pago por uso). |
| **Firestore** | Datos | Pedidos, fotos subidas, eventos y lista de videos. Reglas cerradas: solo accede el servidor. |
| **Firebase Storage** | Videos subidos desde el admin | Bucket `zeta-web-41868.firebasestorage.app`, reglas en [`storage.rules`](storage.rules). |
| **Firebase Authentication** | Login del admin | Proveedor Google. |
| **Google Calendar API** | Pasar pedidos al calendario | Habilitada en el mismo proyecto. |
| **nic.ar** | Registro del dominio `zetalezcano.com.ar` | **Vence el 16/12/2027.** |
| **Cloudflare** (plan gratis) | DNS del dominio | Nameservers `craig` y `dahlia.ns.cloudflare.com`. |

Firebase, Google Cloud y Cloudflare están en la cuenta personal de quien administra el proyecto (no en la del chef). Las contraseñas no están en el repo.

La cuenta del negocio es **zetalezcano@gmail.com** (con **z**): es la única que puede entrar a `/admin`.

### DNS (en Cloudflare, sin proxy: nube gris)

- `A` de `zetalezcano.com.ar` y `www` → `35.219.200.1`
- `TXT` `fah-claim` en la raíz y en `www` (verificación de Firebase)
- `CNAME` `_acme-challenge` (certificado SSL)

En Firebase App Hosting → Settings → Domains están la raíz y `www` (redirige a la raíz). Si se cambia el dominio hay que agregarlo también en Authentication → Settings → Authorized domains.

---

## 3. Trabajar en local

Requisitos: Node 18.17+ (recomendado LTS), Git y [Firebase CLI](https://firebase.google.com/docs/cli) (para deployar).

```powershell
git clone https://github.com/TomasNaialAluch/Zeta.git
```

```powershell
cd Zeta
```

```powershell
npm install
```

```powershell
npm run dev
```

Abre en http://localhost:3000 (el panel en http://localhost:3000/admin).

**En local no se toca la base real.** Los pedidos, eventos, fotos y videos de prueba se guardan en la carpeta `.dev-data/` (no se sube a Git). El login del admin sí es el real de Google.

`npm run dev` compila en `.next-dev/` y `npm run build` en `.next/`, así no se pisan.

### Antes de subir cambios

```powershell
npx tsc --noEmit
```

```powershell
npm run build
```

---

## 4. Deploy

Publicar es manual, desde la carpeta del proyecto (sube lo que hay **en la carpeta**, esté o no commiteado):

```powershell
firebase login
```

```powershell
firebase deploy --only apphosting --project zeta-web-41868
```

Tarda unos minutos. Las reglas de Storage se publican aparte, y solo si cambian:

```powershell
firebase deploy --only storage --project zeta-web-41868
```

Guardar y commitear:

```powershell
git add -A
```

```powershell
git commit -m "Descripción del cambio"
```

```powershell
git push
```

**Regla del dueño del proyecto:** no deployar por cada ajuste. Probar en local, juntar los cambios y deployar una sola vez cuando lo pida.

---

## 5. Qué hace el sitio

### Parte pública

| URL | Carpeta | Contenido |
| --- | --- | --- |
| `/` | `app/page.tsx` | Video de presentación al entrar (una vez por sesión, con botón Omitir), portada con las especias, servicios, formatos, cómo contratar, trabajos (con la rueda del costado), SCY |
| `/trabajos` y `/trabajos/<slug>` | `app/work/` | Eventos realizados |
| `/sobre-mi` | `app/about/` | Sobre el chef |
| `/contacto` | `app/contact/` | Formulario en una sola pantalla: cada dato completado enciende una especia. Obligatorios: nombre y un WhatsApp o un mail (o los dos). Si hay mail, sale el mail de la reserva. La versión anterior, en tira, está guardada y apagada: [cómo prenderla](components/contact/tira/README.md) |
| `/scy` | `app/scy/` | SCY, las viandas: unidad aparte, con WhatsApp para el menú semanal |
| `/terminos` | `app/terms/` | Términos y condiciones de contratación |
| `/servicios/<slug>` | `app/servicios/` | Cenas privadas, asados, eventos de empresa, cumpleaños |

Las carpetas de `app/` están en inglés y las URLs en español: lo resuelven los `redirects` y `rewrites` de [`next.config.js`](next.config.js). Los links internos van siempre en español.

Al terminar el formulario, quien pidió puede agregar la fecha a su Google Calendar (tenga o no sesión).

### Panel `/admin`

Se entra con **zetalezcano@gmail.com**.

El ingreso con Google pasa por `zetalezcano.com.ar/__/auth/` (reenviado a Firebase en `next.config.js`); en celulares se hace en la misma pestaña. Para que funcione, el cliente web de las [credenciales de Google Cloud](https://console.cloud.google.com/apis/credentials?project=zeta-web-41868) tiene que tener `https://zetalezcano.com.ar/__/auth/handler` en "URI de redireccionamiento autorizados". **Agregarla antes de publicar.**

- **Pedidos:** Nuevos, Aceptados y Rechazados, con todos los datos. "Conectar mi calendario" permite que los aceptados con fecha se pasen a Google Calendar.
- **Calendario:** vista mensual. Naranja = falta aceptar, verde = aceptado.
- **Eventos:** crear, editar, ordenar, subir varias fotos y elegir la principal. Publicar con "Guardar y publicar".
- **Videos:** los de pizza y asado se ven en la página de su trabajo (`videoProject` en `content/experience.ts`). Los que se agreguen no se muestran por ahora. MP4 hasta 200 MB, portada automática que se puede cambiar.
- **Sobre mí:** foto y textos de la página Sobre mí. Publicar con "Guardar y publicar".

---

## 6. Datos

| Dónde | Qué |
| --- | --- |
| Firestore `pedidos` | Un documento por pedido |
| Firestore `fotos` | Fotos subidas desde el admin (se achican en el navegador, menos de 1 MB) |
| Firestore `config/eventos` | Lista de eventos publicada |
| Firestore `config/videos` | Lista de videos publicada |
| Firestore `config/sobre-mi` | Foto y textos de Sobre mí |
| Storage `videos/` | Archivos de video |

**Importante:** [`content/projects.ts`](content/projects.ts), [`content/experience.ts`](content/experience.ts) y [`content/about.ts`](content/about.ts) son solo el contenido inicial. Una vez que se guarda algo desde el admin, manda Firestore y editar esos archivos no cambia la página.

---

## 7. Estructura y dónde editar

```text
app/            Páginas y rutas de API (app/api/...)
components/     admin/  contact/  home/  layout/  projects/  ui/
content/        Textos y datos fijos
lib/            firebase-admin, firebase-client, projects-store, videos-store, about-store, dev-store, seo
public/         Fotos, videos originales, animaciones, og.jpg
assets-src/     Material de trabajo (no se publica)
```

| Para cambiar | Archivo |
| --- | --- |
| Dominio, Instagram, WhatsApp, mail que se muestra, título | `content/site.ts` |
| Menú | `content/navigation.ts` |
| Términos y condiciones (texto aprobado por ZETA) | `content/terms.ts` |
| SCY | `content/scy.ts` |
| Servicios y formatos del inicio, pasos para contratar, qué incluye y zonas | `content/services.ts` |
| Páginas de servicio y preguntas frecuentes | `content/service-pages.ts` |
| Textos largos de cada trabajo | `content/project-texts.ts` |
| SEO (títulos, descripciones, datos estructurados) | `lib/seo.ts` y `metadata` de cada página |
| Mail que puede entrar al admin | `lib/firebase-admin.ts`, `components/admin/AdminPanel.tsx` y `storage.rules` (los tres) |
| Colores y tipografías | `tailwind.config.ts`, `app/layout.tsx`, `app/globals.css` |

Tecnologías: Next.js 14 (App Router), React 18, TypeScript, Tailwind, GSAP, Lenis, Firebase y firebase-admin.

---

## 8. Pendientes

### Mails de las reservas

El código ya está (`lib/mails.ts`, lo llama `app/api/contact/route.ts`). Cada pedido del formulario manda, por [Resend](https://resend.com) (gratis: 100 mails por día):

- **Al administrador** (`CONTACT_TO`): todos los datos. Responder ese mail le escribe directo a la persona.
- **A quien reservó**, si dejó un mail (si dejó un WhatsApp, no hay a dónde mandarlo): un comprobante de que el pedido llegó, con número, datos y la fecha "a confirmar". No incluye el mensaje, y el nombre y la zona solo si parecen eso, para que nadie use el formulario para mandar publicidad a terceros. Tope: 3 por casilla y 40 en total por día.

Si eligió fecha, los dos llevan un botón de Google Calendar y un archivo `reserva-zeta.ics` para iPhone, Outlook y demás. Si un mail falla, el pedido igual queda en el admin.

**El comprobante** (`lib/reserva.ts`, `lib/tarjeta.tsx`) es una comanda de cocina y vive en `/reserva/<id>`, con un id al azar, sin indexar, y no muestra el contacto ni el mensaje. Al aceptar el pedido en el admin pasa a "Fecha confirmada"; al rechazarlo o borrarlo, deja de existir. La tarjeta va como imagen adentro del `.ics`; Google Calendar no acepta imágenes desde un link, así que ahí el evento lleva el enlace al comprobante. Las imágenes están en `public/mails` y se arman con `python3 assets-src/mails.py`: si se borran, los mails ya enviados se quedan sin fotos.

**Cómo está armado** (29/12/2026):

- Cuenta de Resend de **zetalezcano@gmail.com** (entra con Google), con el dominio `zetalezcano.com.ar` verificado.
- En Cloudflare, para Resend: `TXT resend._domainkey`, `CNAME send`, `CNAME rsend` y `TXT _dmarc`. Si se borran, los mails dejan de salir.
- La clave está en Secret Manager como `RESEND_API_KEY` y `apphosting.yaml` la toma de ahí junto con `CONTACT_TO` y `MAIL_FROM`. Para cambiarla: crear otra en Resend (permiso "Sending access"), agregarla como versión nueva del secreto y volver a deployar.
- El sitio necesita permiso para leerla, una sola vez:

  ```powershell
  firebase apphosting:secrets:grantaccess RESEND_API_KEY --backend zeta --project zeta-web-41868
  ```

Para probar en local, las mismas tres variables van en `.env.local` (no se sube a Git). La clave nunca va al repo ni a un chat.

### Otros

- [ ] Probar "Conectar mi calendario" de punta a punta (aceptar un pedido con fecha y verlo en Google Calendar). No está verificado; Google puede mostrar un aviso de app no verificada.
- [ ] Borrar el "PEDIDO DE PRUEBA" que quedó en el admin online.
- [ ] Que el chef lea los textos de SEO (trabajos, servicios y preguntas frecuentes): no los escribió él.
- [ ] Teléfono de recuperación en zetalezcano@gmail.com (si se pierde la cuenta, se pierde el admin).
- [ ] Revisar la facturación de Google Cloud (hubo un aviso de que ya estaba generando cargos).
- [ ] Alta en Google Search Console y enviar `/sitemap.xml`.
- [ ] El link en Instagram lo pone el chef.
- [ ] Opcional: perfil de Google Business como negocio a domicilio, sin dirección.
- [ ] Fotos que faltan en algunos trabajos.

---

## 9. Problemas comunes

| Problema | Solución |
| --- | --- |
| El dominio no abre en una computadora pero sí en el celular | Caché de DNS: `ipconfig /flushdns` |
| En local la página no responde o el formulario no avanza | Cortar `npm run dev`, volver a correrlo y usar la URL que muestra (normalmente `localhost:3000`) |
| Hice `git push` y la página no cambió | Falta el deploy |
| El admin no deja entrar | Tiene que ser zetalezcano@gmail.com |
| Cambié `content/projects.ts` y no se ve | Ya hay datos en Firestore: editar desde el admin |
| No sube un video | MP4 (H.264), menos de 200 MB, con sesión de admin |

---

## 10. Cómo trabajar con el dueño del proyecto

- Español rioplatense, respuestas cortas y sin tecnicismos, paso a paso.
- Los clics y comandos, hacerlos uno mismo cuando se pueda. Contraseñas, claves y pagos los carga él.
- No deployar sin que lo pida.
- No regenerar videos con Adobe Firefly sin preguntar (gasta créditos).

## Otros documentos

- [`README-ANIMACIONES.md`](README-ANIMACIONES.md): plan de las animaciones de especias.
- [`README-CONTACTO.md`](README-CONTACTO.md): diseño del formulario en tira (hoy apagado).
- [`README-SEO.md`](README-SEO.md): detalle de los cambios de SEO. Las instrucciones de merge de ese archivo ya se hicieron.
- [`.claude/skills/`](.claude/skills): skills de diseño para Claude Code, copiadas sin cambios (licencia MIT):
  - 23 de animación e interfaz de [Emil Kowalski](https://github.com/emilkowalski/skills) (versión `82d613b`). Para saber cuál usar: `/ask-emil`.
  - `design-taste-frontend`, la [Taste Skill de Leonxlnx](https://github.com/Leonxlnx/taste-skill) 2.6.0 (`bada7b7`), en su paquete compacto. Sus scripts necesitan Node 22 o más.
