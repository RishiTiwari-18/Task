const ZERO_RATE_THRESHOLD = 1e-12

export function calculateEmi({ principal, annualRate, months }) {
  const isUsable = (x) => typeof x === 'number' && Number.isFinite(x)

  if (!isUsable(principal) || principal <= 0) return null
  if (!isUsable(annualRate) || annualRate < 0) return null
  if (!isUsable(months) || months <= 0) return null

  const monthlyRate = annualRate / 12 / 100

  let emi
  if (monthlyRate < ZERO_RATE_THRESHOLD) {
    emi = principal / months
  } else {
    const growth = months * Math.log1p(monthlyRate)
    emi = (principal * monthlyRate * Math.exp(growth)) / Math.expm1(growth)
  }

  const totalPayment = emi * months
  const totalInterest = Math.max(0, totalPayment - principal)

  if (![emi, totalPayment, totalInterest].every(isUsable)) return null

  return { emi, totalPayment, totalInterest }
}
