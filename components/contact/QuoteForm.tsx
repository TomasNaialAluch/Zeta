'use client'
import {useEffect, useRef, useState} from 'react'
import DatePicker, {formatLongDate} from '@/components/contact/DatePicker'
import ThankYou from '@/components/contact/ThankYou'
import {formats, occasions} from '@/content/services'
import {site} from '@/content/site'
import {isEmail, isPhone} from '@/lib/contact-fields'
import {takePreset} from '@/lib/quote-preset'

const FORMATS = [...formats.map((f) => f.name), 'Todavía no sé']
const EMPTY = {ocasion: '', formato: '', nombre: '', zona: '', whatsapp: '', mail: '', fecha: '', personas: '', mensaje: ''}
type Answers = typeof EMPTY
type Field = keyof Answers

/** Una especia por dato, en el orden de los campos: se enciende al completarlo. */
const SPICE: Record<Field, string> = {
  ocasion: 'aji-rojo-abundancia',
  formato: 'aji-rojo-fresco',
  nombre: 'paprika-polvo',
  zona: 'pimientas-mixtas',
  whatsapp: 'curcuma-polvo',
  mail: 'aji-seco-rojo',
  fecha: 'morron-amarillo-apilado',
  personas: 'morron-verde',
  mensaje: 'canela-en-rama',
}
const DRAFT_KEY = 'zeta-cotizacion'
/** El mensaje que escribió un botón de cotizar, para no confundirlo con uno de la persona. */
const AUTO_KEY = 'zeta-cotizacion-auto'
const MAX_PEOPLE = 9999

const isDone = (k: Field, a: Answers) => (k === 'whatsapp' ? isPhone(a.whatsapp.trim()) : k === 'mail' ? isEmail(a.mail.trim()) : a[k].trim() !== '')

function validate(a: Answers): Partial<Record<Field, string>> {
  const errors: Partial<Record<Field, string>> = {}
  if (!a.nombre.trim()) errors.nombre = 'Necesitamos tu nombre.'
  const whatsapp = a.whatsapp.trim()
  const mail = a.mail.trim()
  if (!whatsapp && !mail) errors.whatsapp = 'Dejanos un WhatsApp o un mail.'
  if (whatsapp && !isPhone(whatsapp)) errors.whatsapp = 'Revisá el número: parece que faltan o sobran dígitos.'
  if (mail && !isEmail(mail)) errors.mail = 'Revisá el mail.'
  return errors
}

/** Cotización con todos los campos en una pantalla. Obligatorios: nombre y un WhatsApp o un mail (o los dos). */
export default function QuoteForm() {
  const [a, setA] = useState<Answers>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle')
  const [calendar, setCalendar] = useState(false)
  const [pedidoId, setPedidoId] = useState<string>()
  const restored = useRef(false)
  const form = useRef<HTMLFormElement>(null)
  const dateBox = useRef<HTMLDivElement>(null)

  const set = (key: Field, value: string) => {
    setA((prev) => ({...prev, [key]: value}))
    // Con uno de los dos contactos alcanza: al escribir el mail se va el aviso de que faltaba alguno.
    setErrors((prev) => ({...prev, [key]: undefined, ...(key === 'mail' && !a.whatsapp.trim() ? {whatsapp: undefined} : {})}))
  }

  // Borrador (si se recarga no se pierde lo escrito) y lo que ya se eligió en el botón de cotizar.
  useEffect(() => {
    if (restored.current) return
    let next = EMPTY
    try {
      next = {...EMPTY, ...JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? '{}')}
    } catch {}
    const preset = takePreset()
    if (preset) {
      if (preset.ocasion) next = {...next, ocasion: preset.ocasion}
      if (preset.formato) next = {...next, formato: preset.formato}
      // Vale el último botón que se tocó; lo que escribió la persona no se pisa.
      try {
        if (!next.mensaje.trim() || next.mensaje === sessionStorage.getItem(AUTO_KEY)) {
          next = {...next, mensaje: preset.mensaje ?? ''}
          sessionStorage.setItem(AUTO_KEY, next.mensaje)
        }
      } catch {}
    }
    setA(next)
    restored.current = true
  }, [])
  useEffect(() => {
    if (!restored.current || a === EMPTY) return
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(a))
    } catch {}
  }, [a])

  // El calendario se cierra tocando afuera o con Escape.
  useEffect(() => {
    if (!calendar) return
    const onDown = (e: PointerEvent) => {
      if (!dateBox.current?.contains(e.target as Node)) setCalendar(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCalendar(false)
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [calendar])

  const people = Number(a.personas) || 0
  const setPeople = (n: number) => set('personas', n > 0 ? String(Math.min(MAX_PEOPLE, n)) : '')

  const tipo = [a.ocasion, a.formato].filter(Boolean).join(' · ')

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (status === 'sending') return
    const problems = validate(a)
    setErrors(problems)
    const first = Object.keys(problems)[0]
    if (first) return form.current?.querySelector<HTMLElement>(`[name=${first}]`)?.focus()

    setStatus('sending')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        body: JSON.stringify({
          nombre: a.nombre.trim(),
          contacto: [a.whatsapp.trim(), a.mail.trim()].filter(Boolean).join(' / '),
          tipo: tipo || 'Sin indicar',
          lugar: a.zona.trim() || 'Sin indicar',
          fecha: a.fecha ? formatLongDate(a.fecha) : 'Sin definir',
          fechaISO: a.fecha,
          personas: a.personas || 'Sin definir',
          mensaje: a.mensaje.trim(),
          restricciones: 'Sin indicar', // no hay un campo aparte: si las hay, vienen en el mensaje
        }),
      })
      if (response.ok) {
        setPedidoId((await response.json().catch(() => null))?.id)
        try {
          sessionStorage.removeItem(DRAFT_KEY)
        } catch {}
      }
      setStatus(response.ok ? 'ok' : 'err')
    } catch {
      setStatus('err')
    }
  }

  if (status === 'ok') return <ThankYou name={a.nombre.trim().split(' ')[0]} date={a.fecha} type={tipo} id={pedidoId} people={a.personas} porMail={isEmail(a.mail.trim())} />

  const label = 'mb-0 block text-base font-semibold md:mb-1 md:text-[17px]'
  const hint = <span className="font-normal text-soft">(opcional)</span>
  const problem = (key: Field) =>
    errors[key] && (
      <p id={`error-${key}`} role="alert" className="mt-1.5 text-base text-rojo">
        {errors[key]}
      </p>
    )
  const text = (key: 'nombre' | 'whatsapp' | 'mail' | 'zona', title: React.ReactNode, extra: React.InputHTMLAttributes<HTMLInputElement>, help?: string) => (
    <div className="col-span-2 md:col-span-1">
      <label htmlFor={`q-${key}`} className={label}>
        {title}
      </label>
      <input
        id={`q-${key}`}
        name={key}
        value={a[key]}
        onChange={(e) => set(key, e.target.value)}
        aria-invalid={!!errors[key]}
        aria-describedby={errors[key] ? `error-${key}` : help ? `ayuda-${key}` : undefined}
        className="q-in scroll-mt-36"
        {...extra}
      />
      {problem(key)}
      {help && !errors[key] && (
        <p id={`ayuda-${key}`} className="mt-1.5 text-[15px] text-soft">
          {help}
        </p>
      )}
    </div>
  )

  const choices = (key: 'ocasion' | 'formato', title: string, options: readonly string[]) => (
    // En compu la pregunta va al lado de las opciones, para que el formulario entre en una pantalla.
    <div role="group" aria-labelledby={`q-${key}`} className="col-span-2 md:flex md:items-center">
      <span id={`q-${key}`} className={`${label} md:!mb-0 md:w-[190px] md:shrink-0`}>
        {title}
      </span>
      <div className="mt-1.5 flex flex-wrap gap-2 md:mt-0">
        {options.map((option) => {
          const on = a[key] === option
          return (
            <button
              key={option}
              type="button"
              aria-pressed={on}
              onClick={() => set(key, on ? '' : option)}
              className={`flex h-11 items-center gap-2.5 border-[1.5px] px-[13px] text-base font-medium transition-colors md:px-3.5 md:text-[17px] ${on ? 'border-oro text-oro' : 'border-white/50 hover:border-paper'}`}
            >
              {on && <span aria-hidden className="h-[11px] w-[11px] rounded-full bg-current shadow-[0_0_24px_2px_currentColor]" />}
              {option}
            </button>
          )
        })}
      </div>
    </div>
  )

  return (
    <main className="on-dark min-h-[100svh] bg-ink text-paper md:grid md:grid-cols-[minmax(220px,29.9vw)_1fr]">
      <div className="relative h-24 overflow-hidden md:h-auto">
        <div aria-hidden className="absolute inset-0 flex origin-[40%_50%] rotate-[-7deg] scale-[1.28] gap-1.5">
          {(Object.keys(SPICE) as Field[]).map((k) => (
            <div key={k} className="flex-1 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/especias/lomos/${SPICE[k]}.webp`} alt="" className={`q-spice h-full w-full object-cover ${isDone(k, a) ? 'is-lit' : ''}`} />
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-ink/60 to-transparent md:bg-[linear-gradient(#0E0E0E99,#0E0E0E00_30%,#0E0E0E00_60%,#0E0E0Eee)]" />
        <p className="absolute bottom-10 left-14 right-8 hidden text-lg md:block">Cada dato que completás enciende una especia.</p>
      </div>

      <form ref={form} onSubmit={onSubmit} noValidate className="px-5 pb-6 pt-[18px] md:px-14 md:pb-10 md:pl-12 md:pt-[92px]">
        <h1 className="t-serif mb-3.5 text-[46px] uppercase md:mb-[22px] md:text-[clamp(56px,5.55vw,80px)]">Hagamos algo.</h1>
        <div className="grid max-w-[1000px] grid-cols-2 gap-x-[18px] gap-y-[15px] md:gap-x-[34px] md:gap-y-4">
          {choices('ocasion', '¿Qué ocasión es?', occasions)}
          {choices('formato', '¿Cómo te lo imaginás?', FORMATS)}

          {text('nombre', 'Tu nombre', {autoComplete: 'name', placeholder: 'Nombre'})}
          {text('zona', 'Zona', {placeholder: 'Barrio o localidad'})}
          {text(
            'whatsapp',
            <>
              WhatsApp <span className="font-normal text-soft">(o mail, o los dos)</span>
            </>,
            {type: 'tel', autoComplete: 'tel', placeholder: '11 0000 0000'},
          )}
          {text('mail', 'Mail', {type: 'email', autoComplete: 'email', placeholder: 'nombre@mail.com'}, 'Dejanos tu mail y te mandamos el comprobante.')}

          <div ref={dateBox} className="relative">
            <span id="q-fecha" className={label}>
              Fecha <span className="font-normal text-soft">(si la sabés)</span>
            </span>
            <button
              type="button"
              aria-labelledby="q-fecha q-fecha-valor"
              aria-expanded={calendar}
              onClick={() => setCalendar(!calendar)}
              className={`q-in block w-full truncate text-left ${a.fecha ? '' : '!text-[#A9A49B]'}`}
            >
              <span id="q-fecha-valor">
                {a.fecha ? new Date(`${a.fecha}T12:00`).toLocaleDateString('es-AR', {day: 'numeric', month: 'short', year: 'numeric'}) : 'Elegir día'}
              </span>
            </button>
            {calendar && (
              <div className="absolute left-0 top-full z-30 mt-2 w-[min(22rem,calc(100vw-40px))] bg-paper p-4 text-ink shadow-[0_16px_50px_rgba(0,0,0,.6)]">
                <DatePicker
                  value={a.fecha}
                  onChange={(iso) => {
                    set('fecha', iso)
                    setCalendar(false)
                  }}
                />
                {a.fecha && (
                  <button
                    type="button"
                    className="mt-3 underline underline-offset-4"
                    onClick={() => {
                      set('fecha', '')
                      setCalendar(false)
                    }}
                  >
                    Todavía no sé la fecha
                  </button>
                )}
              </div>
            )}
          </div>

          <div>
            <label htmlFor="q-personas" className={label}>
              Invitados
            </label>
            <div className="relative">
              <input id="q-personas" inputMode="numeric" value={a.personas} onChange={(e) => setPeople(Number(e.target.value.replace(/\D/g, '')))} placeholder="Cuántos" className="q-in !pr-20" />
              <div className="absolute inset-y-0 right-0 flex items-center font-serif text-[28px] leading-none">
                <button type="button" aria-label="Uno menos" onClick={() => setPeople(people - 1)} className="h-10 w-10 hover:text-oro">
                  −
                </button>
                <button type="button" aria-label="Uno más" onClick={() => setPeople(people + 1)} className="h-10 w-10 hover:text-oro">
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="col-span-2">
            <label htmlFor="q-mensaje" className={label}>
              Contanos lo que quieras {hint}
            </label>
            <textarea id="q-mensaje" rows={1} value={a.mensaje} onChange={(e) => set('mensaje', e.target.value)} placeholder="Ocasión, alergias, ideas" className="q-in block resize-none [field-sizing:content]" />
          </div>
        </div>

        <div className="mt-[18px] flex flex-wrap items-center gap-x-5 gap-y-2.5 md:mt-7">
          <button type="submit" disabled={status === 'sending'} className="btn btn-p w-full disabled:opacity-50 md:w-auto">
            {status === 'sending' ? 'Enviando…' : 'Pedir cotización'}
          </button>
          <p className="text-[15px] text-soft">
            Te respondemos dentro de las 24 horas hábiles. También por{' '}
            <a href={`mailto:${site.email}`} className="underline underline-offset-4 hover:text-paper">
              {site.email}
            </a>
            .
          </p>
        </div>
        {status === 'err' && (
          <p role="alert" className="mt-4 text-rojo">
            No se pudo enviar. Probá de nuevo o escribinos por WhatsApp.
          </p>
        )}
      </form>
    </main>
  )
}
