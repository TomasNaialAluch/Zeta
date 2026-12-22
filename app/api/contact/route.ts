import {pedidos} from '@/lib/firebase-admin'
import {esLocal, escribir, leer} from '@/lib/dev-store'

const RESEND_URL = 'https://api.resend.com/emails'
const FIELDS = ['nombre', 'contacto', 'tipo', 'lugar', 'fecha', 'personas', 'mensaje', 'restricciones'] as const

export async function POST(request: Request) {
  const raw = await request.json().catch(() => null)
  if (!raw || !String(raw.nombre ?? '').trim() || !String(raw.contacto ?? '').trim()) {
    return Response.json({ok: false, error: 'Faltan datos obligatorios'}, {status: 400})
  }
  // Solo los campos conocidos, con largo acotado.
  const data = Object.fromEntries(FIELDS.map((k) => [k, String(raw[k] ?? '').slice(0, 2000)]))
  const fechaISO = /^\d{4}-\d{2}-\d{2}$/.test(String(raw.fechaISO ?? '')) ? String(raw.fechaISO) : ''

  let saved = false
  try {
    const pedido = {...data, fechaISO, estado: 'nuevo', enCalendario: false, creado: new Date().toISOString()}
    if (esLocal) {
      const items = await leer<object[]>('pedidos.json', [])
      await escribir('pedidos.json', [{id: `Local${Date.now()}`, ...pedido}, ...items])
    } else await pedidos().add(pedido)
    saved = true
  } catch (error) {
    console.error('No se pudo guardar el pedido', error)
  }

  let mailed = false
  const apiKey = process.env.RESEND_API_KEY
  const to = process.env.CONTACT_TO
  if (apiKey && to) {
    mailed = await fetch(RESEND_URL, {
      method: 'POST',
      headers: {Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json'},
      body: JSON.stringify({
        from: 'ZETA <onboarding@resend.dev>',
        to,
        subject: `Consulta — ${data.tipo} — ${data.nombre}`,
        text: Object.entries(data)
          .map(([key, value]) => `${key}: ${value}`)
          .join('\n'),
      }),
    }).then((r) => r.ok, () => false)
  }

  if (!saved) console.log('CONSULTA', data)
  // En desarrollo no hay credenciales: la consola alcanza. En producción, si no quedó en ningún lado, se avisa.
  const ok = saved || mailed || process.env.NODE_ENV !== 'production'
  return Response.json({ok}, {status: ok ? 200 : 502})
}
