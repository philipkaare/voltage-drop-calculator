// A labelled input row. Renders either a numeric field or a select.
export function Field({ label, unit, hint, children }) {
  return (
    <label className="field">
      <span className="field__label">
        {label}
        {unit && <em className="field__unit">{unit}</em>}
      </span>
      {children}
      {hint && <span className="field__hint">{hint}</span>}
    </label>
  )
}

export function NumberInput({ value, onChange, min = 0, step = 'any', ...rest }) {
  return (
    <input
      className="field__input"
      type="number"
      inputMode="decimal"
      min={min}
      step={step}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      {...rest}
    />
  )
}

export function Segmented({ options, value, onChange }) {
  return (
    <div className="segmented" role="group">
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          className={'segmented__btn' + (opt.id === value ? ' is-active' : '')}
          aria-pressed={opt.id === value}
          onClick={() => onChange(opt.id)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
