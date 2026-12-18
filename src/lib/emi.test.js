import { describe, expect, it } from 'vitest'
import { calculateEmi } from './emi.js'

describe('calculateEmi', () => {
  it('matches a known value for a normal loan', () => {
    // ₹10,00,000 at 10% for 12 months. Reference computed independently.
    const result = calculateEmi({ principal: 1_000_000, annualRate: 10, months: 12 })

    expect(result.emi).toBeCloseTo(87915.8872, 3)
    expect(result.totalPayment).toBeCloseTo(1_054_990.6468, 3)
    expect(result.totalInterest).toBeCloseTo(54_990.6468, 3)
  })

  it('keeps total payment equal to principal plus interest', () => {
    const principal = 500_000
    const result = calculateEmi({ principal, annualRate: 8.5, months: 60 })

    expect(result.emi).toBeCloseTo(10258.2657, 3)
    expect(result.totalPayment).toBeCloseTo(principal + result.totalInterest, 6)
  })

  it('handles a zero interest rate as amount / tenure', () => {
    const result = calculateEmi({ principal: 1_000_000, annualRate: 0, months: 12 })

    expect(result.emi).toBeCloseTo(1_000_000 / 12, 6)
    expect(result.totalInterest).toBe(0)
    expect(result.totalPayment).toBeCloseTo(1_000_000, 6)
  })

  it('stays finite and sensible for an almost-zero rate', () => {
    const result = calculateEmi({ principal: 1_000_000, annualRate: 1e-9, months: 12 })

    expect(Number.isFinite(result.emi)).toBe(true)
    expect(result.emi).toBeCloseTo(1_000_000 / 12, 4)
    expect(result.totalInterest).toBeGreaterThanOrEqual(0)
  })

  it('handles the largest allowed loan (10 crore, 9%, 30 years)', () => {
    const result = calculateEmi({ principal: 100_000_000, annualRate: 9, months: 360 })

    expect(result.emi).toBeCloseTo(804_622.6169, 2)
    expect(result.totalInterest).toBeCloseTo(189_664_142.1001, 1)
  })

  it('handles the extremes of the allowed range without overflow', () => {
    const result = calculateEmi({ principal: 100_000_000, annualRate: 50, months: 480 })

    expect(Number.isFinite(result.emi)).toBe(true)
    // At 50% the monthly interest alone is about 4.17M, so EMI must exceed it.
    expect(result.emi).toBeGreaterThan(4_166_666)
  })

  it('returns null instead of NaN for unusable input', () => {
    const bad = [
      { principal: NaN, annualRate: 10, months: 12 },
      { principal: 1000, annualRate: Infinity, months: 12 },
      { principal: 1000, annualRate: 10, months: 0 },
      { principal: -5, annualRate: 10, months: 12 },
      { principal: 1000, annualRate: -1, months: 12 },
      { principal: '1000', annualRate: 10, months: 12 },
      { principal: undefined, annualRate: undefined, months: undefined },
    ]
    for (const input of bad) {
      expect(calculateEmi(input)).toBeNull()
    }
  })
})
