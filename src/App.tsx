import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { Card } from './Card'
import { createCardImage, downloadCard } from './lib/card-image'
import { dateErrors, formatDate, formatTyping, localToday, parseDate } from './lib/date'
import { buildShareUrl, compatibility, decodeFriend, elementKeys, elements, type ElementKey } from './lib/elements'
import { alternativeHourPillar, dayPillar, hourPillar, type CivilDate } from './lib/saju'
import { formatTimeTyping, parseTime, timeError } from './lib/time'

type Reading = { date: CivilDate; hour?: ReturnType<typeof hourPillar>; alternative?: ReturnType<typeof alternativeHourPillar> }

function PillarText({ pillar: { stem, branch } }: { pillar: ReturnType<typeof dayPillar> | ReturnType<typeof hourPillar> }) {
  return <><span className="cjk" lang="zh-Hant">{stem.hanja}{branch.hanja}</span> · <span className="cjk" lang="ko">{stem.ko}{branch.ko}</span> · {stem.roman}-{branch.roman}</>
}


const midnight = 'El día cambia a la medianoche según la hora civil. Si naciste entre las 23:00 y las 00:00, algunas escuelas usarían el día siguiente.'
const relationLabels = { same: 'En sintonía', generating: 'Generación', controlling: 'Equilibrio' }

function Wheel() {
  return (
    <div className="wheel" role="img" aria-label="Rueda de los cinco elementos: madera, fuego, tierra, metal y agua">
      <div className="wheel-orbit" aria-hidden="true" />
      <span className="wheel-center cjk" lang="zh-Hant" aria-hidden="true">五行</span>
      {elementKeys.map(key => (
        <span className={`wheel-node tone-${key} cjk`} key={key} lang="zh-Hant" aria-hidden="true">{elements[key].hanja}</span>
      ))}
    </div>
  )
}

function Home({ friend, onResult, focusInput }: { friend?: ElementKey; onResult: (reading: Reading) => void; focusInput: boolean }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState<keyof typeof dateErrors>()
  const input = useRef<HTMLInputElement>(null)
  const timeInput = useRef<HTMLInputElement>(null)
  const [time, setTime] = useState('')
  const [unknownTime, setUnknownTime] = useState(true)
  const [invalidTime, setInvalidTime] = useState(false)

  useEffect(() => {
    if (focusInput) input.current?.focus()
  }, [focusInput])

  useLayoutEffect(() => {
    if (!unknownTime) timeInput.current?.focus()
  }, [unknownTime])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = parseDate(value, localToday())
    if ('error' in result) {
      setError(result.error)
      input.current?.focus()
      return
    }
    const parsedTime = parseTime(unknownTime ? '' : time)
    if (parsedTime.kind === 'invalid') {
      setInvalidTime(true)
      timeInput.current?.focus()
      return
    }

    if (parsedTime.kind === 'valid') {
      const stemIndex = dayPillar(result.date).cycleIndex % 10
      const { hour, minute } = parsedTime
      onResult({
        date: result.date,
        hour: hourPillar(stemIndex, hour, minute),
        alternative: alternativeHourPillar(stemIndex, hour, minute),
      })
      return
    }
    onResult({ date: result.date })
  }

  return (
    <main className="home">
      <section className="hero" aria-labelledby="hero-title">
        <p className="eyebrow">Cinco elementos</p>
        <h1 id="hero-title">Mi Saju</h1>
        <p className="subtitle">Descubre el elemento de tu día de nacimiento.</p>
        <Wheel />
      </section>
      <section className="entry">
        {friend && (
          <p className={`friend-banner tone-${friend}`}>
            Te compartieron su elemento: {elements[friend].name} <span className="cjk" lang="zh-Hant">{elements[friend].hanja}</span>. Escribe tu fecha y comparen sus cartas.
          </p>
        )}
        <form className="date-form" onSubmit={submit} noValidate autoComplete="off">
          <label htmlFor="birth-date">Fecha de nacimiento</label>
          <input
            ref={input}
            id="birth-date"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            spellCheck={false}
            placeholder="DD/MM/AAAA"
            value={value}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'date-help date-error' : 'date-help'}
            onChange={event => {
              const field = event.currentTarget
              const nativeEvent = event.nativeEvent as InputEvent
              const atEnd = field.selectionStart === field.value.length
              setValue(formatTyping(field.value, atEnd && Boolean(nativeEvent.inputType?.startsWith('insert'))))
              setError(undefined)
            }}
            onBlur={() => {
              const result = parseDate(value, localToday())
              if ('date' in result) setValue(formatDate(result.date))
            }}
          />
          <p className="hint" id="date-help">Por ejemplo, 01/05/1990</p>
          {error && <p role="alert" id="date-error" className="error">{dateErrors[error]}</p>}
          <fieldset className="time-field">
            <legend>Hora de nacimiento (opcional)</legend>
            <label className="time-toggle">
              <input
                type="checkbox"
                checked={unknownTime}
                onChange={event => {
                  const checked = event.currentTarget.checked
                  setUnknownTime(checked)
                  if (checked) {
                    setTime('')
                    setInvalidTime(false)
                  }
                }}
              />
              No la sé
            </label>
            <label className="sr-only" htmlFor="birth-time">Hora (HH:MM)</label>
            <input
              ref={timeInput}
              id="birth-time"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              spellCheck={false}
              placeholder="HH:MM"
              value={time}
              disabled={unknownTime}
              aria-invalid={invalidTime}
              aria-describedby={invalidTime ? 'time-help time-error' : 'time-help'}
              onChange={event => {
                setTime(formatTimeTyping(event.currentTarget.value))
                setInvalidTime(false)
              }}
              onBlur={() => {
                const parsed = parseTime(time)
                if (parsed.kind === 'valid') setTime(parsed.formatted)
              }}
            />
            <p className="hint" id="time-help">Formato de 24 horas. Puedes escribir 730 o 0730 para las 07:30.</p>
            {invalidTime && <p className="error" role="alert" id="time-error">{timeError}</p>}
          </fieldset>
          <button className="button primary" type="submit">Descubrir mi elemento <span aria-hidden="true">→</span></button>
        </form>
        <p className="privacy">Calculamos tu elemento en tu navegador; tu fecha y tu hora no se envían ni se guardan.</p>
        <details>
          <summary>¿Qué es esto?</summary>
          <p>El saju (<span className="cjk" lang="ko">사주</span>) es una tradición coreana que interpreta cuatro pilares a partir del nacimiento. Tu carta usa el elemento del maestro del día (<span className="cjk" lang="zh-Hant">日干</span> / <span className="cjk" lang="ko">일간</span>), el primer carácter del pilar de tu día de nacimiento.</p>
          <p>El día cambia a medianoche, aunque algunas escuelas cuentan desde las 23:00. Es un juego simbólico, para entretenerte.</p>
        </details>
      </section>
    </main>
  )
}

function Result({ reading: { date, hour, alternative }, friend, onReset }: { reading: Reading; friend?: ElementKey; onReset: () => void }) {
  const pillar = dayPillar(date)
  const { elementKey } = pillar
  const element = elements[elementKey]
  const relation = friend && compatibility(elementKey, friend)
  const title = useRef<HTMLHeadingElement>(null)
  const card = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const image = useRef<Blob | null>(null)
  const pendingImage = useRef<Promise<Blob> | null>(null)
  const manualField = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [manualLink, setManualLink] = useState('')

  useEffect(() => {
    title.current?.focus()
    window.scrollTo(0, 0)
  }, [])

  const prepareImage = useCallback((node: HTMLElement) => {
    pendingImage.current ??= createCardImage(node, elementKey)
      .then(blob => {
        image.current = blob
        return blob
      })
      .finally(() => { pendingImage.current = null })
    return pendingImage.current
  }, [elementKey])

  useEffect(() => {
    function prepareWhenIdle() {
      if (card.current && !image.current) void prepareImage(card.current).catch(() => {})
    }

    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(prepareWhenIdle)
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(prepareWhenIdle, 150)
    return () => window.clearTimeout(id)
  }, [prepareImage])

  useEffect(() => {
    if (!manualLink) return
    manualField.current?.focus()
    manualField.current?.select()
  }, [manualLink])

  useEffect(() => {
    if (!preview) return
    dialog.current?.showModal()
    return () => URL.revokeObjectURL(preview)
  }, [preview])

  async function cardAction(action: 'share' | 'download' | 'preview') {
    if (!card.current || busy) return
    setBusy(true)
    setStatus('')
    try {
      const wasReady = image.current !== null
      const blob = image.current
        ?? await pendingImage.current?.catch(() => null)
        ?? await prepareImage(card.current)
      const filename = `mi-saju-${element.id}.png`
      if (action === 'preview') {
        setPreview(URL.createObjectURL(blob))
        return
      }
      if (action === 'share') {
        const files = [new File([blob], filename, { type: 'image/png' })]
        if (navigator.share && navigator.canShare?.({ files })) {
          if (!wasReady && !navigator.userActivation?.isActive) {
            setStatus('Tu carta está lista. Pulsa «Compartir mi carta» de nuevo.')
            return
          }
          try {
            await navigator.share({ files, title: 'Mi Saju', text: `Mi elemento es ${element.name} ${element.hanja}.` })
            return
          } catch (error) {
            if (error instanceof Error && error.name === 'AbortError') return
          }
        }
      }
      downloadCard(blob, filename)
    } catch {
      setStatus('No se pudo crear la imagen. Inténtalo de nuevo.')
    } finally {
      setBusy(false)
    }
  }

  async function shareComparison() {
    const url = buildShareUrl(window.location.href, elementKey)
    setStatus('')
    setManualLink('')
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Mi Saju', text: `Soy ${element.name} ${element.hanja}. ¿Y tú? Descubre tu elemento y comparemos.`, url })
        return
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setStatus('¡Enlace copiado! Pégalo donde quieras compartirlo.')
    } catch {
      setManualLink(url)
    }
  }

  return (
    <main className={`result ${friend ? 'comparison' : ''}`}>
      <header className="result-header">
        <div>
          <p className="eyebrow">Tu resultado</p>
          <h1 tabIndex={-1} ref={title}>Tu carta</h1>
        </div>
        <p className="birth-date">Nacimiento <time dateTime={`${date.year}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')}`}>{formatDate(date)}</time></p>
      </header>
      {friend && relation && (
        <section className="relation">
          <h2>{relationLabels[relation.kind]}{relation.kind !== 'same' && <> · <span className="cjk" lang="ko">{relation.kind === 'generating' ? '상생' : '상극'}</span></>}</h2>
          <dl className="comparison-summary">
            {([[elementKey, 'Tu elemento'], [friend, 'Su elemento']] as const).map(([key, label]) => (
              <div className={`tone-${key}`} key={label}>
                <dt>{label}</dt>
                <dd><span className="cjk" lang="zh-Hant">{elements[key].hanja}</span> {elements[key].name}</dd>
              </div>
            ))}
          </dl>
          {relation.kind !== 'same' && (
            <p className="relation-direction">{relation.source === elementKey ? 'Tu' : 'Su'} {elements[relation.source].name} {relation.verb} {relation.target === elementKey ? 'tu' : 'su'} {elements[relation.target].name}.</p>
          )}
          <p>{relation.text}</p>
        </section>
      )}
      <div className="cards">
        <Card element={elementKey} cardRef={card} />
        {friend && <div className="comparison-card"><Card element={friend} label="SU ELEMENTO" /></div>}
      </div>
      {hour && (
        <section className={`hour-pillar tone-${hour.elementKey}`} aria-labelledby="hour-pillar-title">
          <h2 id="hour-pillar-title">Tu pilar de la hora</h2>
          <p className="pillar-characters"><PillarText pillar={hour} /></p>
          <p>Elemento del pilar <strong>{elements[hour.elementKey].name} <span className="cjk" lang="zh-Hant">{elements[hour.elementKey].hanja}</span></strong></p>
          <p>En el saju, este pilar se asocia con tu lado más íntimo y con los años de madurez. Tómalo como un juego para imaginar esa parte de ti.</p>
          {alternative && (
            <>
              <p>Entre las 23:00 y las 23:59, muchas escuelas usan el tronco de la hora <span className="cjk" lang="zh-Hant">子</span> del día siguiente. Mi Saju usa el del día civil que ingresaste.</p>
              <p>Otras escuelas: <PillarText pillar={alternative} />.</p>
            </>
          )}
        </section>
      )}
      <details>
        <summary>Cómo se calcula</summary>
        <p>Tu pilar del día es <PillarText pillar={pillar} />. Su primer carácter determina tu elemento.</p>
        <p>{midnight}</p>
      </details>
      <div className="actions">
        <button className="button primary" disabled={busy} onClick={() => void cardAction('share')}>{busy ? 'Creando tu carta…' : 'Compartir mi carta'}</button>
        <div className="grid grid-cols-2 gap-2">
          <button className="button secondary" disabled={busy} onClick={() => void cardAction('download')}>Guardar imagen</button>
          <button className="button secondary" disabled={busy} onClick={() => void cardAction('preview')}>Ver imagen</button>
        </div>
        <button className="button secondary" onClick={() => void shareComparison()}>Compara con alguien</button>
        <p className="hint text-center">El enlace solo lleva tu elemento, nunca tu fecha ni tu hora.</p>
        <p className="status" role="status">{status}</p>
        {manualLink && (
          <label className="manual-link">Copia este enlace para compartirlo:
            <input readOnly value={manualLink} ref={manualField} />
          </label>
        )}
        <button className="reset" onClick={onReset}>Probar otra fecha</button>
      </div>
      <dialog ref={dialog} aria-labelledby="preview-title" onClose={() => setPreview('')}>
        <div className="preview-heading">
          <h2 id="preview-title">Tu carta</h2>
          <form method="dialog"><button className="button secondary" autoFocus>Cerrar</button></form>
        </div>
        {preview && <img src={preview} alt={`Carta de Mi Saju con tu elemento ${element.name}`} width="1080" height="1920" />}
        <p>Mantén pulsada la imagen y elige «Guardar imagen».</p>
      </dialog>
    </main>
  )
}

export default function App() {
  const [reading, setReading] = useState<Reading | null>(null)
  const [reset, setReset] = useState(false)
  const [friend] = useState(() => decodeFriend(window.location.search))
  return (
    <>
      <header className="brand"><span className="seal cjk" lang="zh-Hant" aria-hidden="true">四柱</span><span>MI SAJU</span></header>
      {reading
        ? <Result reading={reading} friend={friend} onReset={() => { setReset(true); setReading(null) }} />
        : <Home friend={friend} onResult={setReading} focusInput={reset} />}
    </>
  )
}
