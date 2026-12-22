// URLs públicas en español. Las carpetas de app/ siguen en inglés: se sirven con rewrites
// y las direcciones viejas redirigen (308) a las nuevas.
const rutas = [
  ['/trabajos', '/work'],
  ['/trabajos/:slug', '/work/:slug'],
  ['/sobre-mi', '/about'],
  ['/contacto', '/contact'],
  ['/terminos', '/terms'],
]

module.exports=(phase)=>({redirects:async()=>rutas.map(([es,en])=>({source:en,destination:es,permanent:true})),rewrites:async()=>rutas.map(([es,en])=>({source:es,destination:en})),distDir:phase==='phase-development-server'?'.next-dev':'.next',images:{formats:['image/avif','image/webp']}})
