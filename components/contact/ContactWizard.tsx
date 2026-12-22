'use client'
import {useEffect, useRef, useState} from 'react'
import DatePicker, {formatLongDate} from '@/components/contact/DatePicker'
import PeopleTables from '@/components/contact/PeopleTables'
import ThankYou from '@/components/contact/ThankYou'
import {site} from '@/content/site'
import {scrollToSection} from '@/lib/scrollToTop'

type Answers = {
  nombre: string
  email: string
  telefono: string // arranca con PHONE_PREFIX, que solo no cuenta como número
  tipo: string
  lugar: string
  fecha: string // ISO yyyy-mm-dd o ''
  personas: number // 0 = sin definir
  mensaje: string
  restricciones: string[] // opciones rápidas elegidas
  restrNota: string // texto libre: alergias, detalles
}

type StepId = 'nombre' | 'contacto' | 'tipo' | 'lugar' | 'fecha' | 'personas' | 'mensaje' | 'revisar'

const STEPS: {id: StepId; label: string; question: string; optional?: boolean}[] = [
  {id: 'nombre', label: 'NOMBRE', question: '¿Cómo te llamás?'},
  {id: 'contacto', label: 'CONTACTO', question: '¿Cómo te contactamos?'},
  {id: 'tipo', label: 'EVENTO', question: '¿Qué tenés en mente?'},
  {id: 'lugar', label: 'LUGAR', question: '¿Dónde va a ser?', optional: true},
  {id: 'fecha', label: 'FECHA', question: '¿Para cuándo?', optional: true},
  {id: 'personas', label: 'PERSONAS', question: '¿Cuántos van a ser?', optional: true},
  {id: 'mensaje', label: 'MENSAJE', question: 'Contanos un poco más.', optional: true},
  {id: 'revisar', label: 'REVISAR', question: 'Revisá y mandá.'},
]
const LAST = STEPS.length - 1
const RESTRICTIONS = ['Vegetariano', 'Vegano', 'Sin TACC', 'Sin lácteos', 'Frutos secos', 'Mariscos', 'Sin alcohol']
const EVENT_TYPES = ['Evento privado', 'Chef a domicilio', 'Empresa o marca', 'Otro']
const PHONE_PREFIX = '+54 9 11 '
const EMPTY: Answers = {nombre: '', email: '', telefono: PHONE_PREFIX, tipo: '', lugar: '', fecha: '', personas: 0, mensaje: '', restricciones: [], restrNota: ''}
const DRAFT_KEY = 'zeta-contacto'
const PICK_MS = 450 // pausa para ver lo elegido antes de avanzar solo
const TYPED_MS = 1500 // sin escribir por este tiempo, con el dato completo, se avanza solo

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
const digits = (v: string) => v.replace(/\D/g, '')
/** Un celular argentino (549…) tiene 13 dígitos; para el resto alcanza con un largo razonable. */
const isPhone = (v: string) => {
  const d = digits(v)
  return /^[+()\-\s\d]+$/.test(v) && (d.startsWith('549') ? d.length === 13 : d.length >= 8 && d.length <= 15)
}
/** El teléfono escrito, o '' si quedó solo el prefijo (o parte de él). */
const phoneOf = (a: Answers) => (digits(PHONE_PREFIX).startsWith(digits(a.telefono)) ? '' : a.telefono.trim())
/** Lo que recibe ZETA: el email, el teléfono o los dos. */
const contactText = (a: Answers) => [a.email.trim(), phoneOf(a)].filter(Boolean).join(' / ')

/** Devuelve el mensaje de error del paso, o '' si está bien. */
function validate(id: StepId, a: Answers): string {
  if (id === 'nombre' && !a.nombre.trim()) return 'Necesitamos tu nombre.'
  if (id === 'contacto') {
    const email = a.email.trim()
    const phone = phoneOf(a)
    if (!email && !phone) return 'Dejanos un email o un teléfono.'
    if (email && !isEmail(email)) return 'Revisá el email.'
    if (phone && !isPhone(phone)) return 'Revisá el teléfono: parece que faltan o sobran números.'
  }
  if (id === 'tipo' && !a.tipo) return 'Elegí una opción.'
  return ''
}

/** true si el paso parece terminado. Un espacio al final es señal de que falta otra palabra. */
function looksComplete(id: 'nombre' | 'contacto' | 'lugar', a: Answers): boolean {
  if (id === 'contacto') return !validate('contacto', a)
  return !/\s$/.test(a[id]) && a[id].trim().length >= 2
}

const restrictionsText = (a: Answers) => [...a.restricciones, a.restrNota.trim()].filter(Boolean).join(', ')

/**
 * Formulario de contacto como una tira horizontal: en el centro la pregunta actual, a la izquierda
 * lo ya respondido y a la derecha lo que viene, con su contenido real a media opacidad. Al completar, la tira se desliza.
 * Todo avanza solo: las opciones y la fecha al elegir, y lo escrito tras una pausa si está completo. Volver
 * atrás no empuja hacia adelante hasta que se cambia algo. El mensaje es libre: ese se pasa a mano.
 */
export default function ContactWizard() {
  const [step, setStep] = useState(0)
  const [maxStep, setMaxStep] = useState(0)
  const [a, setA] = useState<Answers>(EMPTY)
  const [error, setError] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle')
  const form = useRef<HTMLFormElement>(null)
  const started = useRef(false)
  const pickTimer = useRef(0)
  const crumbs = useRef<HTMLOListElement>(null)
  const restored = useRef(false)
  const typeGroup = useRef<HTMLDivElement>(null)

  // Las flechas recorren las opciones; Enter elige la que está marcada.
  const onTypeKeys = (e: React.KeyboardEvent) => {
    const delta = ({ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1} as Record<string, number>)[e.key]
    if (!delta) return
    e.preventDefault()
    const options = Array.from(typeGroup.current!.querySelectorAll('button'))
    const i = options.indexOf(document.activeElement as HTMLButtonElement)
    options[(i + delta + options.length) % options.length].focus()
  }

  const current = STEPS[step]
  const set = <K extends keyof Answers>(key: K, value: Answers[K]) => {
    setA((prev) => ({...prev, [key]: value}))
    setError('')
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

  // Cada paso nuevo lleva el foco a su campo y, si quedó más arriba, vuelve a mostrar la pregunta.
  useEffect(() => {
    if (started.current && form.current!.getBoundingClientRect().top < 0) scrollToSection('pasos', 500)
    started.current = true
    // En celular los nombres de los pasos no entran todos: se corre la lista hasta el actual.
    const crumb = crumbs.current!.children[step] as HTMLElement
    crumbs.current!.scrollTo({left: crumb.offsetLeft - 40, behavior: 'smooth'})
    const t = setTimeout(() => {
      form.current?.querySelector<HTMLElement>('[data-active] [data-autofocus]')?.focus({preventScroll: true})
    }, 80)
    return () => clearTimeout(t)
  }, [step])

  useEffect(() => () => clearTimeout(pickTimer.current), [])

  const go = (to: number) => {
    if (to < 0 || to > LAST) return
    clearTimeout(pickTimer.current)
    setStep(to)
    setMaxStep((m) => Math.max(m, to))
    setError('')
  }

  /** Va a otro paso; para avanzar, el actual tiene que estar bien. */
  const attempt = (to: number) => {
    const problem = to > step ? validate(current.id, a) : ''
    if (problem) return setError(problem)
    go(to)
  }

  /** Al elegir una opción avanza solo, con una pausa corta para que se vea lo elegido. */
  const advanceAfterPick = () => {
    clearTimeout(pickTimer.current)
    pickTimer.current = window.setTimeout(() => go(step + 1), PICK_MS)
  }

  /** Al escribir: espera una pausa y avanza si el dato está completo. Cada tecla vuelve a empezar la cuenta. */
  const advanceAfterTyping = (complete: boolean) => {
    clearTimeout(pickTimer.current)
    if (complete) pickTimer.current = window.setTimeout(() => go(step + 1), TYPED_MS)
  }
  const type = (key: 'nombre' | 'email' | 'telefono' | 'lugar', value: string) => {
    set(key, value)
    advanceAfterTyping(looksComplete(key === 'nombre' || key === 'lugar' ? key : 'contacto', {...a, [key]: value}))
  }

  const skip = () => {
    if (current.id === 'lugar') set('lugar', '')
    if (current.id === 'fecha') set('fecha', '')
    if (current.id === 'personas') set('personas', 0)
    go(step + 1)
  }

  async function send() {
    setStatus('sending')
    try {
      const body = {
        nombre: a.nombre.trim(),
        contacto: contactText(a),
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
    if (current.id !== 'revisar') return attempt(step + 1)
    if (status === 'sending') return
    // Si se volvió atrás y se borró algo obligatorio, lleva a ese paso.
    const missing = STEPS.findIndex((s) => validate(s.id, a))
    if (missing < 0) return void send()
    go(missing)
    setError(validate(STEPS[missing].id, a))
  }

  if (status === 'ok') return <ThankYou name={a.nombre.trim().split(' ')[0]} date={a.fecha} type={a.tipo} />

  const progress = (step / LAST) * 100

  const fields = (id: StepId) => (
    <>
      {id === 'nombre' && (
        <input
          data-autofocus
          value={a.nombre}
          onChange={(e) => type('nombre', e.target.value)}
          autoComplete="name"
          placeholder="Tu nombre"
          aria-label="Nombre"
          className="wiz-input max-w-3xl md:!text-4xl"
        />
      )}

      {id === 'contacto' && (
        // Pasar de un campo al otro frena el avance: la persona puede querer dejar los dos.
        <div className="max-w-3xl" onFocus={() => clearTimeout(pickTimer.current)}>
          <input
            data-autofocus
            type="email"
            value={a.email}
            onChange={(e) => type('email', e.target.value)}
            autoComplete="email"
            placeholder="Tu email"
            aria-label="Email"
            className="wiz-input w-full md:!text-4xl"
          />
          <div className="flex items-center gap-4 my-6">
            <span className="h-px flex-1 bg-g2" />
            <span className="font-serif italic text-2xl">o</span>
            <span className="h-px flex-1 bg-g2" />
          </div>
          <input
            type="tel"
            value={a.telefono}
            // Si se pega un número completo después del prefijo, queda solo el pegado.
            onChange={(e) => type('telefono', e.target.value.slice(Math.max(0, e.target.value.lastIndexOf('+'))))}
            // Con Tab el navegador selecciona todo: se deja el cursor después del prefijo para no borrarlo al escribir.
            onFocus={(e) => {
              const el = e.currentTarget
              if (el.value === PHONE_PREFIX) requestAnimationFrame(() => el.setSelectionRange(el.value.length, el.value.length))
            }}
            autoComplete="tel"
            placeholder="Tu teléfono"
            aria-label="Teléfono o WhatsApp"
            className="wiz-input w-full md:!text-4xl"
          />
          <p className="meta text-g1 mt-3">Con uno de los dos alcanza.</p>
        </div>
      )}

      {id === 'tipo' && (
        <div className="flex flex-wrap gap-3 max-w-3xl" role="radiogroup" aria-label="Tipo de evento" ref={typeGroup} onKeyDown={onTypeKeys}>
          {EVENT_TYPES.map((t, i) => (
            <button
              key={t}
              type="button"
              role="radio"
              data-autofocus={(a.tipo ? a.tipo === t : i === 0) || undefined}
              aria-checked={a.tipo === t}
              onClick={() => {
                set('tipo', t)
                advanceAfterPick()
              }}
              className={`font-serif text-2xl md:text-3xl px-6 py-3 border border-ink rounded-full transition-colors duration-200 outline-none focus:ring-2 focus:ring-ink focus:ring-offset-2 focus:ring-offset-paper ${
                a.tipo === t ? 'bg-ink text-paper' : 'hover:bg-g2/70'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      {id === 'lugar' && (
        <>
          <input
            data-autofocus
            value={a.lugar}
            onChange={(e) => type('lugar', e.target.value)}
            placeholder="Barrio o localidad"
            aria-label="Lugar del evento"
            className="wiz-input max-w-3xl md:!text-4xl"
          />
          <p className="meta text-g1 mt-3">Contanos también si es una casa, un salón, una oficina…</p>
        </>
      )}

      {id === 'fecha' && (
        <div>
          <DatePicker value={a.fecha} onChange={(iso) => {
              set('fecha', iso)
              advanceAfterPick()
            }} />
          <p className="font-serif text-3xl mt-6 min-h-[2.5em] leading-tight">
            {a.fecha ? <em>{formatLongDate(a.fecha)}</em> : <span className="text-g2">Elegí un día.</span>}
          </p>
        </div>
      )}

      {id === 'personas' && (
        <PeopleTables
          value={a.personas}
          onChange={(n) => {
            set('personas', n)
            advanceAfterTyping(n > 0)
          }}
        />
      )}

      {id === 'mensaje' && (
        <textarea
          data-autofocus
          value={a.mensaje}
          onChange={(e) => set('mensaje', e.target.value)}
          rows={5}
          placeholder="Menú, ocasión, ideas… lo que quieras."
          aria-label="Mensaje"
          className="wiz-input max-w-3xl resize-none !text-2xl md:!text-3xl"
        />
      )}

      {id === 'mensaje' && (
        <div className="mt-8 max-w-3xl">
          <p className="meta text-g1 mb-1">RESTRICCIONES O ALERGIAS — OPCIONAL</p>
          <p className="meta mb-3 text-[#E2573B]">Marcalas y las dejamos afuera del menú.</p>
          <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="Restricciones alimentarias">
            {RESTRICTIONS.map((r) => {
              const on = a.restricciones.includes(r)
              return (
                <button
                  key={r}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    set('restricciones', on ? a.restricciones.filter((x) => x !== r) : [...a.restricciones, r])
                  }
                  className={`meta px-4 py-2 border rounded-full transition-colors duration-200 ${
                    on
                      ? 'bg-[#E2573B] border-[#E2573B] text-paper'
                      : 'border-ink hover:border-[#E2573B] hover:text-[#E2573B]'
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
      )}

      {id === 'revisar' && (
        <dl className="max-w-3xl divide-y divide-g2 border-y border-g2">
          {(
            [
              ['nombre', 'NOMBRE', a.nombre],
              ['contacto', 'CONTACTO', contactText(a)],
              ['tipo', 'EVENTO', a.tipo],
              ['lugar', 'LUGAR', a.lugar],
              ['fecha', 'FECHA', a.fecha ? formatLongDate(a.fecha) : ''],
              ['personas', 'PERSONAS', a.personas ? String(a.personas) : ''],
              ['mensaje', 'MENSAJE', a.mensaje],
              ['restricciones', 'RESTRICCIONES', restrictionsText(a)],
            ] as const
          ).map(([id, label, value]) => (
            <div key={id} className="flex items-baseline gap-4 py-4">
              <dt className="meta text-g1 w-24 shrink-0">{label}</dt>
              <dd className="font-serif text-xl md:text-2xl flex-1 break-words">{value || <span className="text-g1">—</span>}</dd>
              <button
                type="button"
                onClick={() => go(STEPS.findIndex((s) => s.id === (id === 'restricciones' ? 'mensaje' : id)))}
                className="meta underline underline-offset-4 hover:opacity-60"
              >
                EDITAR
              </button>
            </div>
          ))}
        </dl>
      )}
    </>
  )

  return (
    <form ref={form} id="pasos" onSubmit={onSubmit} className="flex-1 flex flex-col" noValidate>
      {/* Botón que usa el navegador al apretar Enter en cualquier campo. */}
      <button type="submit" tabIndex={-1} aria-hidden className="sr-only" />

      {/* Progreso + breadcrumb */}
      <div className="mb-10">
        <div
          className="h-px bg-g2 relative"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
          aria-label="Progreso del formulario"
        >
          <div
            className="absolute inset-y-0 left-0 h-[2px] -top-[0.5px] bg-ink transition-[width] duration-700 ease-[cubic-bezier(.2,.8,.2,1)]"
            style={{width: `${progress}%`}}
          />
        </div>
        <ol ref={crumbs} className="relative flex gap-x-5 md:gap-x-8 mt-4 overflow-x-auto whitespace-nowrap pb-1">
          {STEPS.map((s, i) => {
            const reachable = i <= maxStep
            return (
              <li key={s.id}>
                <button
                  type="button"
                  disabled={!reachable}
                  onClick={() => attempt(i)}
                  aria-current={i === step ? 'step' : undefined}
                  className={`meta transition-opacity ${
                    i === step ? 'underline underline-offset-4' : i < step ? 'opacity-100' : 'opacity-30'
                  } ${reachable && i !== step ? 'hover:opacity-60' : ''}`}
                >
                  {i < step ? '✓ ' : ''}
                  {s.label}
                </button>
              </li>
            )
          })}
        </ol>
      </div>

      {/* Tira de preguntas: --w es el ancho de cada una; lo que sobra a los costados deja ver las vecinas. */}
      <div className="-mx-5 md:-mx-10 overflow-x-clip [--w:80vw] md:[--w:clamp(26rem,36vw,40rem)]">
        <div
          className="flex items-start min-h-[36rem] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none"
          style={{transform: `translateX(calc(50% - var(--w) * ${step + 0.5}))`}}
        >
          {STEPS.map((s, i) => {
            const active = i === step
            return (
              <section
                key={s.id}
                aria-label={s.label}
                data-active={active || undefined}
                className={`relative shrink-0 w-[var(--w)] px-2.5 md:px-6 transition-[opacity,transform] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none ${
                  active ? '' : `h-0 opacity-30 scale-[.94] ${i < step ? 'origin-top-right' : 'origin-top-left'}`
                }`}
              >
                {/* Solo se dibujan las cercanas. Las de los costados se ven, pero no se pueden tocar por dentro. */}
                {Math.abs(i - step) <= 2 && (
                  <div {...(active ? {} : ({inert: ''} as object))}>
                    <p className="meta text-g1 mb-3">
                      {String(i + 1).padStart(2, '0')} / {String(STEPS.length).padStart(2, '0')}
                      {s.optional ? ' — OPCIONAL' : ''}
                    </p>
                    <h2 className="font-serif text-4xl md:text-5xl xl:text-6xl leading-[0.95] tracking-tight mb-8 md:mb-10">{s.question}</h2>

                    {fields(s.id)}

                    {active && error && <p role="alert" className="meta mt-4 text-[#E2573B]">{error}</p>}
                    {active && status === 'err' && (
                      <p role="alert" className="meta mt-4">
                        Algo falló. Probá por Instagram: @{site.ig}
                      </p>
                    )}

                    <div className={`mt-10 flex flex-wrap items-center gap-x-6 gap-y-4 transition-opacity duration-700 ${active ? '' : 'opacity-0'}`}>
                      {i > 0 && (
                        <button type="button" onClick={() => go(i - 1)} className="meta py-3 hover:opacity-60 transition-opacity">
                          ← VOLVER
                        </button>
                      )}
                      {s.optional && (
                        <button type="button" onClick={skip} className="meta py-3 text-g1 hover:text-ink transition-colors">
                          {s.id === 'mensaje' ? 'SALTEAR' : 'TODAVÍA NO SÉ'}
                        </button>
                      )}
                      {/* En tipo y fecha no hace falta: avanzan solos al elegir. Aparece si se vuelve a un paso ya respondido. */}
                      {((s.id !== 'tipo' && s.id !== 'fecha') || (s.id === 'tipo' ? a.tipo : a.fecha)) && (
                        <button
                          type="submit"
                          disabled={status === 'sending'}
                          className="ml-auto h-14 px-8 bg-ink text-paper meta hover:opacity-80 transition-opacity disabled:opacity-50"
                        >
                          {s.id === 'revisar' ? (status === 'sending' ? 'ENVIANDO…' : 'ENVIAR CONSULTA') : 'SIGUIENTE →'}
                        </button>
                      )}
                    </div>
                  </div>
                )}
                {/* Tocar una pregunta vecina lleva a ella. Con teclado se usan los pasos de arriba. */}
                {!active && (
                  <button type="button" tabIndex={-1} aria-hidden onClick={() => attempt(i)} className="absolute inset-x-0 top-0 h-[60vh] cursor-pointer" />
                )}
              </section>
            )
          })}
        </div>
      </div>
    </form>
  )
}
