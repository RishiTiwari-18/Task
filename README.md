# Loan EMI Calculator

A small React component that calculates the monthly instalment (EMI) on a loan.
Enter a loan amount, an annual interest rate and a tenure, and it shows the
monthly EMI, the total interest payable and the total payment, live as you type.

## Run it

```bash
npm install
npm run dev      # start the dev server
npm test         # run the unit tests once
npm run build    # production build
```

Stack: React 19 (function components and hooks), Vite, Tailwind CSS v4, Vitest.
No UI library and no state management library. Plain JavaScript.

## What it does

- Three controlled inputs: loan amount, annual interest rate (%), tenure.
- Tenure can be entered in years or months. Years are converted to months
  internally, so the calculation only ever sees months.
- Results (monthly EMI, total interest, total payment) appear as soon as all
  three fields are valid. Until then a short prompt is shown instead.
- Inline, plain-language error messages under each field.
- A Reset button clears the inputs, the errors and the results, and sets the
  tenure unit back to years.

## Validation rules

| Field         | Rule                                                              |
| ------------- | ----------------------------------------------------------------- |
| Loan amount   | Required, a number, greater than 0, at most 10,00,00,000 (10 crore) |
| Interest rate | Required, a number, greater than 0, at most 50                    |
| Tenure        | Required, a number, a whole number of months, 1 to 480 months (40 years) |

Notes:

- Tenure in years may be fractional (2.5 years), as long as it works out to
  whole months. 2.55 years is rejected because it is 30.6 months.
- Thousands separators are accepted ("10,00,000"). Exponent forms like `1e5`,
  hex and `Infinity` are rejected as "not a number".
- Errors only appear after the user has typed in or left a field, so the form
  does not open full of "required" messages.
- Inputs are `type="text"` with `inputMode="decimal"` instead of
  `type="number"`. Browsers return an empty string for invalid text in a
  number input, which makes "empty" and "typed something wrong" impossible to
  tell apart and rules out a helpful message.

## Calculation

```
EMI           = P * r * (1 + r)^n / ((1 + r)^n - 1)
r             = annualRate / 12 / 100
totalPayment  = EMI * n
totalInterest = totalPayment - P
```

- Everything is computed at full floating-point precision. Rounding to 2
  decimals happens only when formatting for display (`src/lib/format.js`).
- When the monthly rate is effectively zero, EMI is `P / n`. The form itself
  requires a rate above 0, but the calculator does not rely on that.
- The power terms are written with `Math.log1p` and `Math.expm1` rather than
  `Math.pow`. For a tiny rate, `(1 + r)^n - 1` loses almost all of its digits
  to floating-point cancellation, and these functions avoid that.
- `calculateEmi` returns `null` for any input that is not a finite, positive
  number, so a broken value can never produce `NaN` or throw.

## Structure

```
src/
  lib/                    Pure JavaScript, no React
    emi.js                calculateEmi()
    validation.js         validateLoanInputs(), parseNumber(), toMonths(), LIMITS
    format.js             formatMoney()  (INR, en-IN grouping, 2 decimals)
    emi.test.js
    validation.test.js
  components/
    EmiCalculator.jsx     Owns state; derives errors and results
    NumberField.jsx       Label + input + hint/error (presentational)
    ResultRow.jsx         One label/value pair (presentational)
    UnitToggle.jsx        Years / months switch (presentational)
  App.jsx, main.jsx, index.css
```

How the pieces fit:

- `EmiCalculator` keeps three things in state: the raw strings the user typed,
  the tenure unit, and which fields have been touched. Errors and results are
  derived from those with `useMemo`; they are never stored, so they cannot go
  stale.
- `validateLoanInputs(raw)` takes the raw strings and returns an errors object,
  for example `{ amount: 'Enter the loan amount.' }`. Only fields with a
  problem appear in it, so `{}` means valid.
- Calculation is only attempted when that object is empty.

## Accessibility

- Every input has a `<label>` linked with `htmlFor` / `id`.
- Inputs set `aria-invalid`, and `aria-describedby` points at the field's error
  message (and hint, if any), so screen readers read the error on focus.
- The results area is `aria-live="polite"`, so a new EMI is announced.
- The unit toggle is a button group with `aria-pressed`.
- Results are a `<dl>` of term/value pairs.

## Tests

`npm test` runs Vitest against the two pure modules.

- Calculation: a known normal case (checked against an independent reference
  value), total = principal + interest, zero interest, near-zero interest, the
  largest allowed loan (10 crore), the extreme corner (50% for 480 months), and
  `null` for unusable input.
- Validation: a valid set, boundary values, and every failure for each field
  (empty, non-numeric, too low, too high, non-whole tenure), plus very long
  digit strings and missing values.

## Decisions and limits

- Switching the tenure unit keeps the typed number as it is (5 years becomes
  5 months) rather than converting it. The label changes and validation is
  re-run, so nothing silently becomes invalid. Converting would be a small
  addition if wanted.
- Currency is fixed to INR with Indian digit grouping.
- The tests cover the logic. Component behaviour was checked by hand and with
  a throwaway interaction test; adding `jsdom` and Testing Library would be
  the next step for permanent component tests.
