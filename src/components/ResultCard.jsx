// A single read-out tile.
export function ResultCard({ label, value, unit, tone = 'default', sub }) {
  return (
    <div className={'result result--' + tone}>
      <span className="result__label">{label}</span>
      <span className="result__value">
        {value}
        {unit && <em className="result__unit">{unit}</em>}
      </span>
      {sub && <span className="result__sub">{sub}</span>}
    </div>
  )
}
