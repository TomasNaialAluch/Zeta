'use client'
import {useEffect, useRef, useState} from 'react'
import DatePicker, {formatLongDate} from '@/components/contact/DatePicker'
import PeopleTables from '@/components/contact/PeopleTables'
import ThankYou from '@/components/contact/ThankYou'
import {site} from '@/content/site'

type Answers = {
  nombre: string
  contacto: string
  tipo: string
  lugar: string
  fecha: string // ISO yyyy-mm-dd o ''
  personas: number // 0 = sin definir
  mensaje: string
  restricciones: string[] // opciones rápidas elegidas
  restrNota: string // texto libre: alergias, detalles
}
type Required = 'nombre' | 'contacto' | 'tipo'
type Errors = Partial<Record<Required, string>>

const RESTRICTIONS = ['Vegetariano', 'Vegano', 'Sin TACC', 'Sin lácteos', 'Frutos secos', 'Mariscos', 'Sin alcohol']
const EVENT_TYPES = ['Cena privada', 'Evento', 'Pop Up', 'Colaboración', 'Otro']
const EMPTY: Answers = {nombre: '', contacto: '', tipo: '', lugar: '', fecha: '', personas: 0, mensaje: '', restricciones: [], restrNota: ''}
const DRAFT_KEY = 'zeta-contacto'

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
const isPhone = (v: string) => /^[+()\-\s\d]+$/.test(v) && v.replace(/\D/g, '').length >= 8

/** Errores de los tres datos obligatorios; vacío si está todo bien. */
function validate(a: Answers): Errors {
  const errors: Errors = {}
  if (!a.nombre.trim()) errors.nombre = 'Necesitamos tu nombre.'
  const contacto = a.contacto.trim()
  if (!contacto) errors.contacto = 'Dejanos un email o un WhatsApp.'
  else if (!isEmail(contacto) && !isPhone(contacto)) errors.contacto = 'Revisá que sea un email o un número válido.'
  if (!a.tipo) errors.tipo = 'Elegí una opción.'
  return errors
}

const restrictionsText = (a: Answers) => [...a.restricciones, a.restrNota.trim()].filter(Boolean).join(', ')

const INPUT = 'wiz-input !text-2xl md:!text-3xl'

function ErrorText({id, text}: {id: string; text?: string}) {
  return text ? <p id={id} role="alert" className="meta mt-2 text-[#E2573B]">{text}</p> : null
}

/** Formulario de contacto: todos los datos en una sola pantalla. */
export default function ContactForm() {
  const [a, setA] = useState<Answers>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle')
  const restored = useRef(false)
  const form = useRef<HTMLFormElement>(null)
  const typeGroup = useRef<HTMLDivElement>(null)

  const set = <K extends keyof Answers>(key: K, value: Answers[K]) => {
    setA((prev) => ({...prev, [key]: value}))
    setErrors((prev) => ({...prev, [key]: undefined}))
  }

  // Las flechas recorren las opciones; Enter elige la que está marcada.
  const onTypeKeys = (e: React.KeyboardEvent) => {
    const delta = ({ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1} as Record<string, number>)[e.key]
    if (!delta) return
    e.preventDefault()
    const options = Array.from(typeGroup.current!.querySelectorAll('button'))
    const i = options.indexOf(document.activeElement as HTMLButtonElement)
    options[(i + delta + options.length) % options.length].focus()
  }

  /* Borrador: si recargás la página no perdés lo escrito. */
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(DRAFT_KEY)
      if (saved) setA({...EMPTY, ...JSON.parse(saved)})
    } catch {}
    restored.current = true
  }, [])
  useEffect(() => {
    if (!restored.current) return
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(a))
    } catch {}
  }, [a])

  async function send() {
    setStatus('sending')
    try {
      const body = {
        nombre: a.nombre.trim(),
        contacto: a.contacto.trim(),
        tipo: a.tipo,
        lugar: a.lugar.trim(),
        fecha: a.fecha ? formatLongDate(a.fecha) : 'Sin definir',
        fechaISO: a.fecha,
        personas: a.personas ? String(a.personas) : 'Sin definir',
        mensaje: a.mensaje.trim(),
        restricciones: restrictionsText(a) || 'Ninguna',
      }
      const response = await fetch('/api/contact', {method: 'POST', body: JSON.stringify(body)})
      if (response.ok) {
        try {
          sessionStorage.removeItem(DRAFT_KEY)
        } catch {}
      }
      setStatus(response.ok ? 'ok' : 'err')
    } catch {
      setStatus('err')
    }
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (status === 'sending') return
    const found = validate(a)
    setErrors(found)
    const first = (['nombre', 'contacto', 'tipo'] as const).find((k) => found[k])
    // Si falta algo, lleva directo al primer dato con error.
    if (first) form.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus()
    else send()
  }

  if (status === 'ok') return <ThankYou name={a.nombre.trim().split(' ')[0]} date={a.fecha} type={a.tipo} />

  return (
    <form ref={form} onSubmit={onSubmit} className="max-w-6xl space-y-12" noValidate>
      <div>
        <h2 className="font-serif text-4xl md:text-6xl leading-[0.95] tracking-tight">Contanos qué tenés en mente.</h2>
        <p className="meta text-g1 mt-4">Solo tu nombre, un contacto y el tipo de evento son obligatorios.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-x-12 gap-y-8">
        <label className="block">
          <span className="meta">NOMBRE *</span>
          <input
            data-field="nombre"
            value={a.nombre}
            onChange={(e) => set('nombre', e.target.value)}
            autoComplete="name"
            placeholder="Tu nombre"
            aria-required
            aria-invalid={!!errors.nombre}
            aria-describedby="error-nombre"
            className={INPUT}
          />
          <ErrorText id="error-nombre" text={errors.nombre} />
        </label>
        <label className="block">
          <span className="meta">EMAIL O WHATSAPP *</span>
          <input
            data-field="contacto"
            value={a.contacto}
            onChange={(e) => set('contacto', e.target.value)}
            autoComplete="email"
            placeholder="El que te quede más cómodo"
            aria-required
            aria-invalid={!!errors.contacto}
            aria-describedby="error-contacto"
            className={INPUT}
          />
          <ErrorText id="error-contacto" text={errors.contacto} />
        </label>
      </div>

      <div>
        <p id="label-tipo" className="meta mb-3">TIPO DE EVENTO *</p>
        <div className="flex flex-wrap gap-3" role="radiogroup" aria-labelledby="label-tipo" aria-describedby="error-tipo" ref={typeGroup} onKeyDown={onTypeKeys}>
          {EVENT_TYPES.map((t, i) => (
            <button
              key={t}
              type="button"
              role="radio"
              data-field={i === 0 ? 'tipo' : undefined}
              aria-checked={a.tipo === t}
              onClick={() => set('tipo', t)}
              className={`font-serif text-xl md:text-2xl px-5 py-2 border border-ink rounded-full transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${
                a.tipo === t ? 'bg-ink text-paper' : 'hover:bg-g2/70'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <ErrorText id="error-tipo" text={errors.tipo} />
      </div>

      <label className="block">
        <span className="meta">LUGAR DEL EVENTO</span>
        <input
          value={a.lugar}
          onChange={(e) => set('lugar', e.target.value)}
          placeholder="Barrio o localidad, y si es casa, salón, oficina…"
          className={INPUT}
        />
      </label>

      <div className="grid md:grid-cols-2 gap-12">
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-4 max-w-sm">
            <p className="meta">FECHA</p>
            {a.fecha ? (
              <button type="button" onClick={() => set('fecha', '')} className="meta text-g1 underline underline-offset-4 hover:text-ink">
                TODAVÍA NO SÉ
              </button>
            ) : (
              <span className="meta text-g1">SI TODAVÍA NO SABÉS, DEJALA VACÍA</span>
            )}
          </div>
          <DatePicker value={a.fecha} onChange={(iso) => set('fecha', iso)} />
          <p className="font-serif italic text-2xl mt-4 min-h-[1.5em]" aria-live="polite">{a.fecha && formatLongDate(a.fecha)}</p>
        </div>
        <div className="min-w-0">
          <p className="meta mb-4">CANTIDAD DE PERSONAS</p>
          <PeopleTables value={a.personas} onChange={(n) => set('personas', n)} />
        </div>
      </div>

      <label className="block">
        <span className="meta">MENSAJE</span>
        <textarea
          value={a.mensaje}
          onChange={(e) => set('mensaje', e.target.value)}
          rows={3}
          placeholder="Menú, ocasión, ideas… lo que quieras."
          className={`${INPUT} resize-none`}
        />
      </label>

      <div>
        <p className="meta mb-1">RESTRICCIONES O ALERGIAS</p>
        <p className="meta mb-3 text-[#E2573B]">Marcalas y las dejamos afuera del menú.</p>
        <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="Restricciones alimentarias">
          {RESTRICTIONS.map((r) => {
            const on = a.restricciones.includes(r)
            return (
              <button
                key={r}
                type="button"
                aria-pressed={on}
                onClick={() => set('restricciones', on ? a.restricciones.filter((x) => x !== r) : [...a.restricciones, r])}
                className={`meta px-4 py-2 border rounded-full transition-colors duration-200 ${
                  on ? 'bg-[#E2573B] border-[#E2573B] text-paper' : 'border-ink hover:border-[#E2573B] hover:text-[#E2573B]'
                }`}
              >
                {on ? '✕ ' : ''}
                {r}
              </button>
            )
          })}
        </div>
        <input
          value={a.restrNota}
          onChange={(e) => set('restrNota', e.target.value)}
          placeholder="Alergias, intolerancias, algo que debamos saber…"
          aria-label="Alergias y otras restricciones"
          className="wiz-input !text-xl md:!text-2xl"
        />
      </div>

      <div>
        <button
          type="submit"
          disabled={status === 'sending'}
          className="w-full md:w-auto h-14 px-10 bg-ink text-paper meta hover:opacity-80 transition-opacity disabled:opacity-50"
        >
          {status === 'sending' ? 'ENVIANDO…' : 'ENVIAR CONSULTA'}
        </button>
        {Object.values(errors).some(Boolean) && <p className="meta mt-4 text-[#E2573B]">Falta completar algo más arriba.</p>}
        {status === 'err' && (
          <p role="alert" className="meta mt-4">
            Algo falló. Probá por Instagram: @{site.ig}
          </p>
        )}
      </div>
    </form>
  )
}
