import { useState } from 'react'
import { calculateEmi } from '../lib/emi.js'
import { formatMoney } from '../lib/format.js'
import { parseNumber, TENURE_UNITS, toMonths, validateLoanInputs } from '../lib/validation.js'
import NumberField from './NumberField.jsx'
import ResultRow from './ResultRow.jsx'
import UnitToggle from './UnitToggle.jsx'

const EMPTY_VALUES = { amount: '', rate: '', tenure: '' }
const DEFAULT_UNIT = TENURE_UNITS.YEARS

export default function EmiCalculator() {
  const [values, setValues] = useState(EMPTY_VALUES)
  const [tenureUnit, setTenureUnit] = useState(DEFAULT_UNIT)
  const [touched, setTouched] = useState({})

  const errors = validateLoanInputs({ ...values, tenureUnit })
  const isValid = Object.keys(errors).length === 0

  const result = isValid
    ? calculateEmi({
        principal: parseNumber(values.amount),
        annualRate: parseNumber(values.rate),
        months: toMonths(parseNumber(values.tenure), tenureUnit),
      })
    : null

  const markTouched = (name) => setTouched((prev) => ({ ...prev, [name]: true }))

  const handleChange = (name) => (nextValue) => {
    setValues((prev) => ({ ...prev, [name]: nextValue }))
    markTouched(name)
  }

  const errorFor = (name) => (touched[name] ? errors[name] : undefined)

  const handleReset = () => {
    setValues(EMPTY_VALUES)
    setTenureUnit(DEFAULT_UNIT)
    setTouched({})
  }

  const fieldProps = (name) => ({
    value: values[name],
    onChange: handleChange(name),
    onBlur: () => markTouched(name),
    error: errorFor(name),
  })

  return (
    <section
      aria-labelledby="emi-title"
      className="mx-auto w-full max-w-md rounded-xl border border-stone-200 bg-white p-6 shadow-sm"
    >
      <h1 id="emi-title" className="text-xl font-semibold">
        Loan EMI calculator
      </h1>
      <p className="mt-1 text-sm text-stone-600">
        Enter the loan details to see your monthly instalment.
      </p>

      <form
        noValidate
        onSubmit={(event) => event.preventDefault()}
        className="mt-6 space-y-5"
      >
        <NumberField
          id="loan-amount"
          label="Loan amount"
          prefix="₹"
          placeholder="e.g. 500000"
          {...fieldProps('amount')}
        />

        <NumberField
          id="interest-rate"
          label="Annual interest rate"
          suffix="%"
          placeholder="e.g. 8.5"
          {...fieldProps('rate')}
        />

        <NumberField
          id="loan-tenure"
          label={`Loan tenure (in ${tenureUnit})`}
          placeholder={tenureUnit === TENURE_UNITS.YEARS ? 'e.g. 5' : 'e.g. 60'}
          trailing={
            <UnitToggle label="Tenure unit" value={tenureUnit} onChange={setTenureUnit} />
          }
          {...fieldProps('tenure')}
        />

        <button
          type="button"
          onClick={handleReset}
          className="rounded-md border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          Reset
        </button>
      </form>

      <div aria-live="polite" className="mt-6 border-t border-stone-200 pt-4">
        {result ? (
          <dl className="divide-y divide-stone-100">
            <ResultRow label="Monthly EMI" value={formatMoney(result.emi)} emphasis />
            <ResultRow label="Total interest payable" value={formatMoney(result.totalInterest)} />
            <ResultRow label="Total payment" value={formatMoney(result.totalPayment)} />
          </dl>
        ) : (
          <p className="py-3 text-sm text-stone-500">
            Fill in the loan amount, interest rate and tenure to see your EMI.
          </p>
        )}
      </div>
    </section>
  )
}
