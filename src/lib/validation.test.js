import { describe, expect, it } from 'vitest'
import { parseNumber, toMonths, validateLoanInputs } from './validation.js'

const valid = { amount: '500000', rate: '8.5', tenure: '5', tenureUnit: 'years' }
const withChange = (change) => validateLoanInputs({ ...valid, ...change })

describe('validateLoanInputs', () => {
  it('returns no errors for a normal set of values', () => {
    expect(validateLoanInputs(valid)).toEqual({})
  })

  it('accepts the boundary values', () => {
    expect(
      validateLoanInputs({ amount: '100000000', rate: '50', tenure: '480', tenureUnit: 'months' }),
    ).toEqual({})
    expect(
      validateLoanInputs({ amount: '0.01', rate: '0.01', tenure: '1', tenureUnit: 'months' }),
    ).toEqual({})
    expect(withChange({ tenure: '40', tenureUnit: 'years' })).toEqual({})
  })

  it('accepts thousands separators and surrounding spaces', () => {
    expect(withChange({ amount: ' 10,00,000 ' })).toEqual({})
  })

  describe('amount', () => {
    it.each([['', /enter the loan amount/i], ['   ', /enter the loan amount/i]])(
      'requires a value (%j)',
      (amount, message) => {
        expect(withChange({ amount }).amount).toMatch(message)
      },
    )

    it.each(['abc', '12abc', '1e5', '--5', '5.5.5', '.'])('rejects non-numeric %j', (amount) => {
      expect(withChange({ amount }).amount).toMatch(/must be a number/i)
    })

    it.each(['0', '-100'])('rejects %j (not greater than 0)', (amount) => {
      expect(withChange({ amount }).amount).toMatch(/greater than 0/i)
    })

    it('rejects more than 10 crore', () => {
      expect(withChange({ amount: '100000001' }).amount).toMatch(/at most/i)
    })

    it('treats an absurdly long number as too large, not as a crash', () => {
      expect(withChange({ amount: '9'.repeat(400) }).amount).toMatch(/at most/i)
    })
  })

  describe('interest rate', () => {
    it('requires a value', () => {
      expect(withChange({ rate: '' }).rate).toMatch(/enter the annual interest rate/i)
    })

    it('rejects non-numeric input', () => {
      expect(withChange({ rate: 'eight' }).rate).toMatch(/must be a number/i)
    })

    it.each(['0', '-2'])('rejects %j (not greater than 0)', (rate) => {
      expect(withChange({ rate }).rate).toMatch(/greater than 0/i)
    })

    it('rejects more than 50%', () => {
      expect(withChange({ rate: '50.01' }).rate).toMatch(/at most 50%/i)
    })
  })

  describe('tenure', () => {
    it('requires a value', () => {
      expect(withChange({ tenure: '' }).tenure).toMatch(/enter the loan tenure/i)
    })

    it('rejects non-numeric input', () => {
      expect(withChange({ tenure: 'five' }).tenure).toMatch(/must be a number/i)
    })

    it('rejects a fractional number of months', () => {
      const errors = withChange({ tenure: '12.5', tenureUnit: 'months' })
      expect(errors.tenure).toMatch(/whole number of months/i)
    })

    it('rejects years that do not make a whole number of months', () => {
      expect(withChange({ tenure: '2.55', tenureUnit: 'years' }).tenure).toMatch(/whole months/i)
    })

    it('accepts fractional years that make whole months (2.5 and 2.25)', () => {
      expect(withChange({ tenure: '2.5', tenureUnit: 'years' })).toEqual({})
      expect(withChange({ tenure: '2.25', tenureUnit: 'years' })).toEqual({})
    })

    it.each(['0', '-6'])('rejects %j months (below the minimum)', (tenure) => {
      expect(withChange({ tenure, tenureUnit: 'months' }).tenure).toMatch(/at least 1 month/i)
    })

    it('rejects more than 480 months', () => {
      expect(withChange({ tenure: '481', tenureUnit: 'months' }).tenure).toMatch(/at most 480/i)
    })

    it('applies the same maximum when the unit is years', () => {
      expect(withChange({ tenure: '40.5', tenureUnit: 'years' }).tenure).toMatch(/at most 480/i)
    })
  })

  it('reports several problems at once, only for the fields that are wrong', () => {
    const errors = validateLoanInputs({ amount: '', rate: '0', tenure: '5', tenureUnit: 'years' })
    expect(Object.keys(errors).sort()).toEqual(['amount', 'rate'])
  })

  it('does not throw on undefined or non-string values', () => {
    expect(() => validateLoanInputs({})).not.toThrow()
    expect(Object.keys(validateLoanInputs({})).sort()).toEqual(['amount', 'rate', 'tenure'])
  })
})

describe('parseNumber', () => {
  it('parses plain, decimal and comma-separated numbers', () => {
    expect(parseNumber('42')).toBe(42)
    expect(parseNumber('.5')).toBe(0.5)
    expect(parseNumber('1,00,000')).toBe(100000)
  })

  it('returns NaN for anything else', () => {
    for (const raw of ['', 'abc', '1e3', '0x10', 'Infinity', null, undefined, 5]) {
      expect(parseNumber(raw)).toBeNaN()
    }
  })
})

describe('toMonths', () => {
  it('converts years to months and leaves months alone', () => {
    expect(toMonths(5, 'years')).toBe(60)
    expect(toMonths(18, 'months')).toBe(18)
    expect(toMonths(2.1, 'years')).toBe(25.2)
  })
})
