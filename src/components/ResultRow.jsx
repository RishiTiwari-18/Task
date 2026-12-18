export default function ResultRow({ label, value, emphasis = false }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3">
      <dt className="text-sm text-stone-600">{label}</dt>
      <dd
        className={
          emphasis
            ? 'text-2xl font-semibold tabular-nums text-teal-900'
            : 'text-base font-medium tabular-nums'
        }
      >
        {value}
      </dd>
    </div>
  )
}
