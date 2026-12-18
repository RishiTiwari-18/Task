// Uses type="text" + inputMode="decimal" rather than type="number", which
// blanks out invalid text and hides the difference between empty and wrong.
export default function NumberField({
  id,
  label,
  value,
  onChange, // called with the new string value
  onBlur,
  error,
  hint,
  prefix,
  suffix,
  placeholder,
  trailing, // optional extra control shown beside the input
}) {
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-stone-800">
        {label}
      </label>

      <div className="flex items-stretch gap-2">
        <div
          className={[
            'flex flex-1 items-center rounded-md border bg-white px-3 focus-within:ring-2',
            error
              ? 'border-red-600 focus-within:ring-red-200'
              : 'border-stone-300 focus-within:border-teal-700 focus-within:ring-teal-200',
          ].join(' ')}
        >
          {prefix && (
            <span aria-hidden="true" className="mr-2 text-stone-500">
              {prefix}
            </span>
          )}
          <input
            id={id}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={value}
            placeholder={placeholder}
            onChange={(event) => onChange(event.target.value)}
            onBlur={onBlur}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={describedBy}
            className="w-full min-w-0 bg-transparent py-2 outline-none placeholder:text-stone-400"
          />
          {suffix && (
            <span aria-hidden="true" className="ml-2 text-stone-500">
              {suffix}
            </span>
          )}
        </div>
        {trailing}
      </div>

      {hint && (
        <p id={hintId} className="mt-1 text-xs text-stone-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
