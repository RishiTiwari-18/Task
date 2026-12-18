const OPTIONS = [
  { value: 'years', label: 'Years' },
  { value: 'months', label: 'Months' },
]

export default function UnitToggle({ value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="flex overflow-hidden rounded-md border border-stone-300 bg-white">
      {OPTIONS.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={[
              'px-3 text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-700',
              selected ? 'bg-teal-800 font-medium text-white' : 'text-stone-700 hover:bg-stone-100',
            ].join(' ')}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
