export const LIMITS = Object.freeze({
  amountMax: 100_000_000, // 10 crore
  rateMax: 50,
  tenureMinMonths: 1,
  tenureMaxMonths: 480, // 40 years
})

export const TENURE_UNITS = Object.freeze({ MONTHS: 'months', YEARS: 'years' })

const NUMBER_PATTERN = /^-?(\d+\.?\d*|\.\d+)$/

// Accepts thousands separators and surrounding spaces, but rejects what
// Number() would let through ("1e3", "0x10", "Infinity").
export function parseNumber(raw) {
  if (typeof raw !== 'string') return NaN
  const cleaned = raw.replace(/[,\s]/g, '')
  if (!NUMBER_PATTERN.test(cleaned)) return NaN
  return Number(cleaned)
}

// Rounds away float noise so 2.1 years gives 25.2, not 25.200000000000003.
export function toMonths(value, unit) {
  const months = unit === TENURE_UNITS.YEARS ? value * 12 : value
  return Math.round(months * 1e6) / 1e6
}

const isBlank = (raw) => typeof raw !== 'string' || raw.trim() === ''

function validateAmount(raw) {
  if (isBlank(raw)) return 'Enter the loan amount.'
  const value = parseNumber(raw)
  if (Number.isNaN(value)) return 'Loan amount must be a number, like 500000.'
  if (value <= 0) return 'Loan amount must be greater than 0.'
  if (value > LIMITS.amountMax) {
    return 'Loan amount can be at most ₹10,00,00,000 (10 crore).'
  }
  return undefined
}

function validateRate(raw) {
  if (isBlank(raw)) return 'Enter the annual interest rate.'
  const value = parseNumber(raw)
  if (Number.isNaN(value)) return 'Interest rate must be a number, like 8.5.'
  if (value <= 0) return 'Interest rate must be greater than 0%.'
  if (value > LIMITS.rateMax) return 'Interest rate can be at most 50%.'
  return undefined
}

function validateTenure(raw, unit) {
  if (isBlank(raw)) return 'Enter the loan tenure.'
  const value = parseNumber(raw)
  if (Number.isNaN(value)) return 'Tenure must be a number, like 5.'

  const months = toMonths(value, unit)
  if (!Number.isFinite(months) || months > LIMITS.tenureMaxMonths) {
    return 'Tenure can be at most 480 months (40 years).'
  }
  if (!Number.isInteger(months)) {
    return unit === TENURE_UNITS.YEARS
      ? 'Tenure must work out to whole months, for example 2 or 2.5 years.'
      : 'Tenure must be a whole number of months.'
  }
  if (months < LIMITS.tenureMinMonths) return 'Tenure must be at least 1 month.'
  return undefined
}

// Returns only the fields with a problem, so {} means valid.
export function validateLoanInputs({ amount, rate, tenure, tenureUnit }) {
  const checks = {
    amount: validateAmount(amount),
    rate: validateRate(rate),
    tenure: validateTenure(tenure, tenureUnit),
  }
  return Object.fromEntries(
    Object.entries(checks).filter(([, message]) => message !== undefined),
  )
}
