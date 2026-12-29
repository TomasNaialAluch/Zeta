// URLs públicas en español. Las carpetas de app/ siguen en inglés: se sirven con rewrites
// y las direcciones viejas redirigen (308) a las nuevas.
const rutas = [
  ['/trabajos', '/work'],
  ['/trabajos/:slug', '/work/:slug'],
  ['/sobre-mi', '/about'],
  ['/contacto', '/contact'],
  ['/terminos', '/terms'],
]

// Ingreso del admin: la ayuda de Firebase se sirve desde nuestro dominio (ver lib/firebase-client.ts).
const FIREBASE = 'https://zeta-web-41868.firebaseapp.com'
const ingreso = ['/__/auth/:path*', '/__/firebase/:path*'].map((source) => ({source, destination: FIREBASE + source}))
// El admin se usa siempre sin www: es la dirección autorizada en Google.
const adminSinWww = {source: '/admin', has: [{type: 'host', value: 'www.zetalezcano.com.ar'}], destination: 'https://zetalezcano.com.ar/admin', permanent: false}

module.exports=(phase)=>({redirects:async()=>[adminSinWww,...rutas.map(([es,en])=>({source:en,destination:es,permanent:true}))],rewrites:async()=>[...ingreso,...rutas.map(([es,en])=>({source:es,destination:en}))],distDir:phase==='phase-development-server'?'.next-dev':'.next',experimental:{outputFileTracingIncludes:Object.fromEntries(['/reserva/[id]/tarjeta','/reserva/[id]/calendario','/api/contact'].map((r)=>[r,['./assets-src/tarjeta/**']]))},images:{formats:['image/avif','image/webp']}})
