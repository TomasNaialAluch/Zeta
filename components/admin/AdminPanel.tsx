'use client'
import {useCallback, useEffect, useRef, useState} from 'react'
import {
  GoogleAuthProvider,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
  type UserCredential,
} from 'firebase/auth'
import {auth, entraEnLaMismaPestana} from '@/lib/firebase-client'
import EventosAdmin from '@/components/admin/EventosAdmin'
import VideosAdmin from '@/components/admin/VideosAdmin'
import SobreMiAdmin from '@/components/admin/SobreMiAdmin'
import CalendarioAdmin from '@/components/admin/CalendarioAdmin'
import {partesContacto} from '@/lib/contact-fields'
import {codigoReserva, linkReserva} from '@/lib/reserva'

type Estado = 'nuevo' | 'aceptado' | 'rechazado'
type Pedido = {
  id: string
  nombre: string
  contacto: string
  tipo: string
  lugar?: string // los pedidos viejos no lo tienen
  fecha: string
  fechaISO: string
  personas: string
  mensaje: string
  restricciones: string
  estado: Estado
  enCalendario: boolean
  creado: string
}

/** WhatsApp y mail por separado. Un contacto que no se reconoce se muestra tal cual. */
const contactoAdmin = (contacto: string): [string, string][] => {
  const {whatsapp, mail} = partesContacto(contacto)
  const filas: [string, string][] = [['WHATSAPP', whatsapp], ['MAIL', mail]]
  return whatsapp || mail ? filas.filter(([, v]) => v) : [['CONTACTO', contacto]]
}

const recibido = (iso: string) =>
  iso
    ? new Date(iso).toLocaleString('es-AR', {dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Argentina/Buenos_Aires'})
    : ''

const ADMIN_EMAIL = 'zetalezcano@gmail.com'
const VUELVE_DE_CALENDARIO = 'zeta-conectando-calendario'
const TABS: {id: Estado; label: string}[] = [
  {id: 'nuevo', label: 'NUEVOS'},
  {id: 'aceptado', label: 'ACEPTADOS'},
  {id: 'rechazado', label: 'RECHAZADOS'},
]
const EVENTS_URL = 'https://www.googleapis.com/calendar/v3/calendars/primary/events'

// Id fijo por pedido (Calendar admite a–v y 0–9): tocar dos veces no duplica el evento.
const eventId = (id: string) => Array.from(id, (c) => c.charCodeAt(0).toString(16)).join('')

function eventBody(p: Pedido) {
  const end = new Date(`${p.fechaISO}T00:00:00Z`)
  end.setUTCDate(end.getUTCDate() + 1)
  return {
    id: eventId(p.id),
    status: 'confirmed',
    summary: `${p.nombre}: ${p.tipo}`,
    location: p.lugar || undefined,
    description: [`Contacto: ${p.contacto}`, `Personas: ${p.personas}`, `Restricciones: ${p.restricciones}`, p.mensaje, `\nComprobante ${codigoReserva(p.id)}: ${linkReserva(p.id)}`]
      .filter(Boolean)
      .join('\n'),
    start: {date: p.fechaISO},
    end: {date: end.toISOString().slice(0, 10)},
  }
}

export default function AdminPanel() {
  const [user, setUser] = useState<User | null | undefined>(undefined)
  const [items, setItems] = useState<Pedido[] | null>(null)
  const [tab, setTab] = useState<Estado>('nuevo')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [calToken, setCalToken] = useState('')
  const loading = useRef(false)
  const [section, setSection] = useState<'pedidos' | 'calendario' | 'eventos' | 'videos' | 'sobre mí'>('pedidos')

  useEffect(() => onAuthStateChanged(auth(), setUser), [])

  // En celulares Google vuelve a esta misma página: acá se recibe el resultado.
  useEffect(() => {
    getRedirectResult(auth())
      .then((result) => {
        const eraCalendario = sessionStorage.getItem(VUELVE_DE_CALENDARIO) === '1'
        sessionStorage.removeItem(VUELVE_DE_CALENDARIO)
        if (result && eraCalendario) guardarCalendario(result)
      })
      .catch(() => {
        const eraCalendario = sessionStorage.getItem(VUELVE_DE_CALENDARIO) === '1'
        sessionStorage.removeItem(VUELVE_DE_CALENDARIO)
        setMsg(eraCalendario ? 'No se pudo conectar el calendario. Probá de nuevo.' : 'No se pudo entrar. Probá de nuevo.')
      })
  }, [])

  const api = useCallback(
    async (method: 'GET' | 'PATCH', body?: object) => {
      const res = await fetch('/api/admin/pedidos', {
        method,
        headers: {Authorization: `Bearer ${await user!.getIdToken()}`, 'Content-Type': 'application/json'},
        body: body ? JSON.stringify(body) : undefined,
        cache: 'no-store',
      })
      if (!res.ok) throw new Error(`El servidor respondió ${res.status}`)
      return res.json()
    },
    [user],
  )

  const load = useCallback(async () => {
    if (loading.current) return
    loading.current = true
    try {
      setItems(await api('GET'))
    } catch (e) {
      setMsg(`No se pudieron cargar los pedidos. ${(e as Error).message}`)
    }
    loading.current = false
  }, [api])

  const allowed = user?.email === ADMIN_EMAIL
  useEffect(() => {
    if (allowed) load()
  }, [allowed, load])

  function guardarCalendario(result: UserCredential) {
    if (result.user.email !== ADMIN_EMAIL) return setMsg(`Conectá con ${ADMIN_EMAIL}.`)
    setCalToken(GoogleAuthProvider.credentialFromResult(result)?.accessToken ?? '')
  }

  async function login() {
    setMsg('')
    const provider = new GoogleAuthProvider()
    provider.setCustomParameters({prompt: 'select_account', login_hint: ADMIN_EMAIL})
    try {
      if (entraEnLaMismaPestana()) await signInWithRedirect(auth(), provider)
      else await signInWithPopup(auth(), provider)
    } catch {
      setMsg('No se pudo entrar. Probá de nuevo.')
    }
  }

  async function connectCalendar() {
    setMsg('')
    const provider = new GoogleAuthProvider()
    provider.addScope('https://www.googleapis.com/auth/calendar.events')
    provider.setCustomParameters({login_hint: ADMIN_EMAIL})
    try {
      if (entraEnLaMismaPestana()) {
        // Salir de la página borra lo que no se guardó en Eventos, Videos o Sobre mí, y el iPhone no avisa.
        const sinCambios = window.dispatchEvent(new Event('beforeunload', {cancelable: true}))
        if (!sinCambios) return setMsg('Tenés cambios sin guardar. Guardalos antes de conectar el calendario.')
        sessionStorage.setItem(VUELVE_DE_CALENDARIO, '1')
        await signInWithRedirect(auth(), provider)
      } else guardarCalendario(await signInWithPopup(auth(), provider))
    } catch {
      setMsg('No se pudo conectar el calendario. Probá de nuevo.')
    }
  }

  async function calendar(p: Pedido, add: boolean) {
    const headers = {Authorization: `Bearer ${calToken}`, 'Content-Type': 'application/json'}
    const one = `${EVENTS_URL}/${eventId(p.id)}`
    let res: Response
    if (add) {
      res = await fetch(EVENTS_URL, {method: 'POST', headers, body: JSON.stringify(eventBody(p))})
      // Ya existía (o se había borrado): se reescribe.
      if (res.status === 409) res = await fetch(one, {method: 'PUT', headers, body: JSON.stringify(eventBody(p))})
    } else {
      res = await fetch(one, {method: 'DELETE', headers})
      if (res.status === 404 || res.status === 410) return
    }
    if (res.status === 401) {
      setCalToken('')
      throw new Error('Se venció la conexión con el calendario. Tocá "Conectar mi calendario" y repetí.')
    }
    if (!res.ok) throw new Error(`Google Calendar respondió ${res.status}.`)
    await api('PATCH', {id: p.id, enCalendario: add})
  }

  async function run(job: () => Promise<void>) {
    setBusy(true)
    setMsg('')
    try {
      await job()
    } catch (e) {
      setMsg((e as Error).message)
    }
    await load()
    setBusy(false)
  }

  const move = (p: Pedido, estado: Estado) =>
    run(async () => {
      if (estado !== 'aceptado' && p.enCalendario) {
        if (!calToken) throw new Error('Este pedido está en tu calendario. Conectá el calendario primero, así lo saco.')
        await calendar(p, false)
      }
      await api('PATCH', {id: p.id, estado})
      if (estado === 'aceptado' && p.fechaISO && calToken) await calendar(p, true)
    })

  const pending = (items ?? []).filter((p) => p.estado === 'aceptado' && p.fechaISO && !p.enCalendario)
  const syncAll = () =>
    run(async () => {
      for (const p of pending) await calendar(p, true)
    })

  const btn = 'meta px-5 py-3 border border-ink rounded-full transition-colors disabled:opacity-40'
  const solid = `${btn} bg-ink text-paper hover:opacity-80`
  const ghost = `${btn} hover:bg-g2/70`

  if (user === undefined) return <p className="meta text-g1">CARGANDO…</p>

  if (!allowed)
    return (
      <div className="max-w-xl">
        <h1 className="font-serif text-5xl md:text-7xl leading-none mb-6">Admin</h1>
        <p className="font-serif text-2xl mb-8">
          {user ? `Entraste como ${user.email}. Esta página es solo para ${ADMIN_EMAIL}.` : 'Esta página es solo para ZETA.'}
        </p>
        <button className={solid} onClick={login}>
          {user ? 'ENTRAR CON OTRA CUENTA' : 'ENTRAR CON GOOGLE'}
        </button>
        {msg && <p role="alert" className="meta mt-4">{msg}</p>}
      </div>
    )

  const shown = (items ?? []).filter((p) => p.estado === tab)

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          {(['pedidos', 'calendario', 'eventos', 'videos', 'sobre mí'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSection(s)}
              className={`font-serif text-4xl md:text-6xl leading-none first-letter:uppercase ${section === s ? '' : 'text-g2 hover:text-g1'}`}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          {section !== 'pedidos' && section !== 'calendario' ? null : !calToken ? (
            <button className={solid} onClick={connectCalendar}>CONECTAR MI CALENDARIO</button>
          ) : (
            <button className={solid} disabled={busy || !pending.length} onClick={syncAll}>
              {pending.length ? `PASAR ${pending.length} AL CALENDARIO` : 'CALENDARIO AL DÍA'}
            </button>
          )}
          <button className={ghost} onClick={() => signOut(auth())}>SALIR</button>
        </div>
      </div>

      {/* Queda montado para no perder cambios sin guardar al pasar a Pedidos */}
      <div hidden={section !== 'eventos'}>
        <EventosAdmin user={user!} />
      </div>
      <div hidden={section !== 'videos'}>
        <VideosAdmin user={user!} />
      </div>
      <div hidden={section !== 'sobre mí'}>
        <SobreMiAdmin user={user!} />
      </div>
      {section === 'calendario' && <CalendarioAdmin items={items ?? []} />}
      <div hidden={section !== 'pedidos'}>
      {msg && <p role="alert" className="meta mb-6 text-[#E2573B]">{msg}</p>}

      <div className="flex gap-6 border-b border-g2 pb-3 mb-6">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`meta ${tab === t.id ? 'underline underline-offset-4' : 'text-g1 hover:text-ink'}`}
          >
            {t.label} ({(items ?? []).filter((p) => p.estado === t.id).length})
          </button>
        ))}
        <button className="meta text-g1 hover:text-ink ml-auto" disabled={busy} onClick={load}>ACTUALIZAR</button>
      </div>

      {items === null ? (
        <p className="meta text-g1">CARGANDO…</p>
      ) : !shown.length ? (
        <p className="font-serif text-2xl text-g1">No hay pedidos acá.</p>
      ) : (
        <ul className="space-y-5">
          {shown.map((p) => (
            <li key={p.id} className="border border-g2 p-5 md:p-6">
              {p.enCalendario && <p className="meta text-g1 mb-2">EN TU CALENDARIO</p>}
              <h2 className="font-serif text-3xl mb-3">{p.nombre}</h2>
              <p className="meta -mt-2 mb-3">COMPROBANTE {codigoReserva(p.id)}</p>
              <dl className="divide-y divide-g2 border-y border-g2">
                {(
                  [
                    ...contactoAdmin(p.contacto),
                    ['EVENTO', p.tipo],
                    ['LUGAR', p.lugar],
                    ['FECHA', p.fecha],
                    ['PERSONAS', p.personas],
                    ['MENSAJE', p.mensaje],
                    ['RESTRICCIONES', p.restricciones],
                    ['RECIBIDO', recibido(p.creado)],
                  ] as const
                ).map(([label, value]) => (
                  <div key={label} className="flex flex-col md:flex-row md:items-baseline gap-1 md:gap-4 py-3">
                    <dt className="meta text-g1 md:w-36 shrink-0">{label}</dt>
                    <dd
                      className={`min-w-0 whitespace-pre-wrap break-words ${
                        label === 'RESTRICCIONES' && value && value !== 'Ninguna' ? 'text-[#E2573B]' : ''
                      }`}
                    >
                      {value || <span className="text-g1">—</span>}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-wrap gap-3 mt-4">
                {p.estado !== 'aceptado' && (
                  <button className={solid} disabled={busy} onClick={() => move(p, 'aceptado')}>ACEPTAR</button>
                )}
                {p.estado !== 'rechazado' && (
                  <button className={ghost} disabled={busy} onClick={() => move(p, 'rechazado')}>RECHAZAR</button>
                )}
                {p.estado !== 'nuevo' && (
                  <button className={ghost} disabled={busy} onClick={() => move(p, 'nuevo')}>VOLVER A NUEVOS</button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      </div>
    </div>
  )
}
