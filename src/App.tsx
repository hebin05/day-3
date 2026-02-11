import { FormEvent, useMemo, useState } from 'react'
import './App.css'

type FieldName = 'distance' | 'mileage' | 'fuelPrice' | 'people'

type FormValues = {
  distance: string
  mileage: string
  fuelPrice: string
  people: string
}

type Touched = Record<FieldName, boolean>

const initialValues: FormValues = {
  distance: '120',
  mileage: '40',
  fuelPrice: '107.4',
  people: '3',
}

function formatSummary(values: { distance: number; mileage: number; fuelPrice: number; people: number; totalCost: number; perPerson: number }) {
  return [
    'TRIP COST SPLIT',
    '---------------',
    `Total Cost: Rs ${values.totalCost.toFixed(1)}`,
    `Distance: ${values.distance} km`,
    `Mileage: ${values.mileage} km/l`,
    `Fuel Price: Rs ${values.fuelPrice.toFixed(1)}/l`,
    `People: ${values.people}`,
    '',
    'SPLIT:',
    `Each person pays: Rs ${values.perPerson}`,
    `(${values.people} people paying including owner)`,
  ].join('\n')
}

function App() {
  const [form, setForm] = useState<FormValues>(initialValues)
  const [touched, setTouched] = useState<Touched>({ distance: false, mileage: false, fuelPrice: false, people: false })
  const [copyLabel, setCopyLabel] = useState('COPY SUMMARY')

  const parsed = useMemo(() => {
    const distance = Number(form.distance)
    const mileage = Number(form.mileage)
    const fuelPrice = Number(form.fuelPrice)
    const people = Number(form.people)

    const errors: Partial<Record<FieldName, string>> = {}

    if (!Number.isFinite(distance) || distance <= 0) errors.distance = 'Distance must be greater than 0'
    if (!Number.isFinite(mileage) || mileage <= 0) errors.mileage = 'Mileage must be greater than 0'
    if (!Number.isFinite(fuelPrice) || fuelPrice <= 0) errors.fuelPrice = 'Fuel price must be greater than 0'
    if (!Number.isFinite(people) || people < 1) errors.people = 'People must be at least 1'

    const valid = Object.keys(errors).length === 0
    if (!valid) {
      return { valid, errors, distance, mileage, fuelPrice, people, fuelRequired: 0, totalCost: 0, perPerson: 0 }
    }

    const fuelRequired = distance / mileage
    const totalCost = fuelRequired * fuelPrice
    const perPerson = Math.round(totalCost / people)

    return { valid, errors, distance, mileage, fuelPrice, people, fuelRequired, totalCost, perPerson }
  }, [form])

  const summaryText = parsed.valid
    ? formatSummary({
        distance: parsed.distance,
        mileage: parsed.mileage,
        fuelPrice: parsed.fuelPrice,
        people: parsed.people,
        totalCost: parsed.totalCost,
        perPerson: parsed.perPerson,
      })
    : 'Enter valid values to generate your trip split summary.'

  const setField = (field: FieldName, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    setTouched({ distance: true, mileage: true, fuelPrice: true, people: true })
  }

  const onReset = () => {
    setForm(initialValues)
    setTouched({ distance: false, mileage: false, fuelPrice: false, people: false })
    setCopyLabel('COPY SUMMARY')
  }

  const copySummary = async () => {
    if (!parsed.valid) {
      setCopyLabel('CHECK INPUTS')
      return
    }

    try {
      await navigator.clipboard.writeText(summaryText)
      setCopyLabel('COPIED')
      window.setTimeout(() => setCopyLabel('COPY SUMMARY'), 1200)
    } catch {
      setCopyLabel('COPY FAILED')
      window.setTimeout(() => setCopyLabel('COPY SUMMARY'), 1200)
    }
  }

  return (
    <main className="page">
      <header className="brand">SPLITTER</header>
      <section className="layout">
        <aside className="intro">
          <h1>TRIP FUEL SPLIT CALCULATOR</h1>
          <p className="accent">SPLIT FUEL FAIRLY</p>
          <ol>
            <li>
              <span>01</span>
              <div>
                <strong>ENTER TRIP DETAILS</strong>
                <p>DISTANCE, MILEAGE, PRICE AND PEOPLE</p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <strong>CALCULATE SPLIT</strong>
                <p>INSTANT, FAIR, SHAREABLE BREAKDOWN</p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <strong>SHARE COST</strong>
                <p>COPY THE SUMMARY TO YOUR GROUP CHAT</p>
              </div>
            </li>
          </ol>
        </aside>

        <section className="card" aria-label="Trip details and split summary">
          <form onSubmit={onSubmit} noValidate>
            <p className="sectionLabel">TRIP DETAILS</p>
            <div className="grid">
              <label>
                DISTANCE (KM)
                <input type="number" min="0.1" step="0.1" value={form.distance} onChange={(e) => setField('distance', e.target.value)} onBlur={() => setTouched((s) => ({ ...s, distance: true }))} />
                {touched.distance && parsed.errors.distance ? <small>{parsed.errors.distance}</small> : null}
              </label>
              <label>
                MILEAGE (KM/L)
                <input type="number" min="0.1" step="0.1" value={form.mileage} onChange={(e) => setField('mileage', e.target.value)} onBlur={() => setTouched((s) => ({ ...s, mileage: true }))} />
                {touched.mileage && parsed.errors.mileage ? <small>{parsed.errors.mileage}</small> : null}
              </label>
              <label>
                FUEL PRICE (RS/L)
                <input type="number" min="0.1" step="0.1" value={form.fuelPrice} onChange={(e) => setField('fuelPrice', e.target.value)} onBlur={() => setTouched((s) => ({ ...s, fuelPrice: true }))} />
                {touched.fuelPrice && parsed.errors.fuelPrice ? <small>{parsed.errors.fuelPrice}</small> : null}
              </label>
              <label>
                PEOPLE IN VEHICLE
                <input type="number" min="1" step="1" value={form.people} onChange={(e) => setField('people', e.target.value)} onBlur={() => setTouched((s) => ({ ...s, people: true }))} />
                {touched.people && parsed.errors.people ? <small>{parsed.errors.people}</small> : null}
              </label>
            </div>
            <div className="actions">
              <button className="primary" type="submit">
                CALCULATE SPLIT
              </button>
              <button className="ghost" type="button" onClick={onReset}>
                RESET
              </button>
            </div>
          </form>

          <section className="result" aria-live="polite">
            <div className="totals">
              <div>
                <p>TOTAL FUEL COST</p>
                <strong>{parsed.valid ? `Rs ${parsed.totalCost.toFixed(1)}` : 'Rs -'}</strong>
              </div>
              <div className="perPerson">
                <p>EACH PERSON PAYS</p>
                <strong>{parsed.valid ? `Rs ${parsed.perPerson}` : 'Rs -'}</strong>
              </div>
            </div>

            <div className="facts">
              <p>Distance: {parsed.valid ? `${parsed.distance} km` : '-'}</p>
              <p>Mileage: {parsed.valid ? `${parsed.mileage} km/l` : '-'}</p>
              <p>Fuel: {parsed.valid ? `Rs ${parsed.fuelPrice.toFixed(1)}/L` : '-'}</p>
              <p>People: {parsed.valid ? parsed.people : '-'}</p>
            </div>

            <pre className="summary">{summaryText}</pre>
            <button className="copy" type="button" onClick={copySummary}>
              {copyLabel}
            </button>
          </section>
        </section>
      </section>
    </main>
  )
}

export default App