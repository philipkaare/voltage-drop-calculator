import { useMemo, useState } from 'react'
import {
  voltageDrop,
  CROSS_SECTIONS,
  MATERIALS,
  CIRCUIT_TYPES,
} from './calc.js'
import { Field, NumberInput, Segmented } from './components/Field.jsx'
import { ResultCard } from './components/ResultCard.jsx'

const VOLTAGE_PRESETS = [12, 24, 230, 400]

// Parse a form string into a number; blanks/garbage become 0.
const num = (v) => {
  const n = parseFloat(v)
  return Number.isFinite(n) ? n : 0
}

const fmt = (n, digits = 2) =>
  Number.isFinite(n)
    ? n.toLocaleString('en-US', {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      })
    : '—'

export default function App() {
  const [circuit, setCircuit] = useState('ac3')
  const [material, setMaterial] = useState('copper')
  const [area, setArea] = useState(16)
  const [current, setCurrent] = useState('40')
  const [length, setLength] = useState('50')
  const [voltage, setVoltage] = useState('400')
  const [powerFactor, setPowerFactor] = useState('1')
  const [limitPercent, setLimitPercent] = useState('3')

  const [copied, setCopied] = useState(false)

  const circuitCfg = CIRCUIT_TYPES.find((c) => c.id === circuit)
  const materialLabel = MATERIALS.find((m) => m.id === material).label
  const showPf = circuitCfg.usesPowerFactor

  // Parse the string-backed form fields once; reused by the calc, the summary
  // and the read-outs.
  const inputs = useMemo(
    () => ({
      circuit,
      material,
      area: num(area),
      current: num(current),
      length: num(length),
      voltage: num(voltage),
      powerFactor: num(powerFactor),
      limitPercent: num(limitPercent),
    }),
    [circuit, material, area, current, length, voltage, powerFactor, limitPercent],
  )

  const result = useMemo(() => voltageDrop(inputs), [inputs])

  const summaryText = () => {
    const lines = [
      'VOLTAGE DROP CALCULATION',
      '------------------------',
      `Circuit:        ${circuitCfg.label}`,
      `Conductor:      ${materialLabel} ${inputs.area} mm²`,
      `Current:        ${inputs.current} A`,
      `Length:         ${inputs.length} m (one-way)`,
      `Nominal:        ${inputs.voltage} V`,
    ]
    if (showPf) lines.push(`Power factor:   ${inputs.powerFactor}`)
    lines.push(
      '',
      `Voltage drop:   ${fmt(result.vdrop)} V (${fmt(result.percent)} %)`,
      `Voltage @ load: ${fmt(result.vLoad)} V`,
      `Power loss:     ${fmt(result.powerLoss, 1)} W`,
      `Limit:          ${fmt(inputs.limitPercent, 1)} % — ${result.pass ? 'WITHIN LIMIT' : 'EXCEEDS LIMIT'}`,
    )
    return lines.join('\n')
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText())
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard API unavailable (e.g. non-secure context) — ignore silently.
    }
  }

  return (
    <div className={'page page--' + material}>
      <div className="grid" />
      <main className="shell">
        <header className="masthead">
          <div className="masthead__mark">
            <span className="masthead__bolt">⌁</span>
            <div>
              <h1>Voltage Drop</h1>
              <p>Cable run calculator</p>
            </div>
          </div>
        </header>

        <section className="panel">
          <h2 className="panel__title">Circuit</h2>
          <div className="row">
            <Field label="Circuit type">
              <Segmented options={CIRCUIT_TYPES} value={circuit} onChange={setCircuit} />
            </Field>
            <Field label="Conductor">
              <Segmented options={MATERIALS} value={material} onChange={setMaterial} />
            </Field>
          </div>

          <div className="row row--inputs">
            <Field label="Cross-section" unit="mm²">
              <select
                className="field__input"
                value={area}
                onChange={(e) => setArea(parseFloat(e.target.value))}
              >
                {CROSS_SECTIONS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Current" unit="A">
              <NumberInput value={current} onChange={setCurrent} />
            </Field>
            <Field label="Length (one-way)" unit="m">
              <NumberInput value={length} onChange={setLength} />
            </Field>
          </div>

          <div className="row row--inputs">
            <Field label="Nominal voltage" unit="V" hint={null}>
              <NumberInput value={voltage} onChange={setVoltage} />
              <div className="presets">
                {VOLTAGE_PRESETS.map((v) => (
                  <button
                    key={v}
                    type="button"
                    className={'preset' + (String(v) === String(voltage) ? ' is-active' : '')}
                    onClick={() => setVoltage(String(v))}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </Field>
            <Field
              label="Power factor"
              unit="cos φ"
              hint={showPf ? null : 'n/a for DC'}
            >
              <NumberInput
                value={powerFactor}
                onChange={setPowerFactor}
                min={0}
                max={1}
                step={0.05}
                disabled={!showPf}
              />
            </Field>
            <Field label="Drop limit" unit="%">
              <NumberInput value={limitPercent} onChange={setLimitPercent} step={0.5} />
            </Field>
          </div>
        </section>

        <section className="panel panel--out">
          <h2 className="panel__title">
            Result
            <span className="panel__actions">
              <button type="button" className="copy-btn" onClick={handleCopy}>
                {copied ? '✓ Copied' : 'Copy results'}
              </button>
              <span className={'verdict verdict--' + (result.pass ? 'ok' : 'bad')}>
                {result.pass ? 'WITHIN LIMIT' : 'EXCEEDS LIMIT'}
              </span>
            </span>
          </h2>

          <div className="readout">
            <ResultCard
              label="Voltage drop"
              value={fmt(result.vdrop)}
              unit="V"
              tone="hero"
              sub={`${fmt(result.percent)} % of nominal`}
            />
            <ResultCard
              label="% drop"
              value={fmt(result.percent)}
              unit="%"
              tone={result.pass ? 'ok' : 'bad'}
              sub={`limit ${fmt(inputs.limitPercent, 1)} %`}
            />
            <ResultCard
              label="Voltage at load"
              value={fmt(result.vLoad)}
              unit="V"
              sub={`from ${fmt(inputs.voltage, 0)} V`}
            />
            <ResultCard
              label="Power loss"
              value={fmt(result.powerLoss, 1)}
              unit="W"
              sub="I²R heat in cable"
            />
          </div>

          <p className="footnote">
            AC is fully calculated (√3 and power factor applied). Uses conductor
            resistance only (ρ at 20 °C) and ignores cable reactance, temperature
            rise and ampacity derating — verify against the cable datasheet and
            local code before installation.
          </p>
        </section>

        <footer className="colophon">
          <a
            className="colophon__link"
            href="https://github.com/philipkaare/voltage-drop-calculator"
            target="_blank"
            rel="noopener noreferrer"
          >
            View source on GitHub ↗
          </a>
          <span className="colophon__sep">·</span>
          runs entirely in your browser · no data leaves this page
        </footer>
      </main>
    </div>
  )
}
