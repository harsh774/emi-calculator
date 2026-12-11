# Kistly

A loan EMI calculator built with Vite, React and TypeScript. Enter an amount, rate and tenure and it shows the monthly EMI, total interest and total payable. Amounts are in rupees. Everything is worked out in the browser, so nothing leaves your device.

## What it does

- Amount, interest rate and tenure inputs (in years or months), with inline validation.
- EMI, total interest and total payable.
- Optional part-payment on an existing loan: say how many EMIs you have paid and how much you are paying off now.
- A progress chart of the balance over the life of the loan.
- A yearly schedule of principal, interest and closing balance.
- A downloadable PDF report.
- An offline banner. The calculator keeps working without a connection; the PDF download is unavailable until you reconnect.
- On phones, a bottom bar with the EMI and a sheet with the full breakdown.

## How it is calculated

The EMI is the standard annuity formula, with `r` as the monthly rate (annual rate / 12 / 100) and `n` as the number of months:

```
EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
```

At 0% the EMI is just `P / n`. The schedule is simulated month by month.

For a part-payment, the loan runs for the EMIs you have already paid, then the payment is taken off the balance. After that you pick one of two modes:

- Finish sooner: the EMI stays the same and the loan ends earlier.
- Lower EMI: the tenure stays the same and the EMI is recalculated on the smaller balance.

## Validation limits

- Amount: more than 0 and at most 100 crore (1,000,000,000).
- Rate: a number like `8.5`, at most 50%. Anything above 20% shows a warning.
- Tenure: 1 to 40 years, or 1 to 480 months.
- EMIs paid: fewer than the total number of EMIs.
- Part-payment: less than the remaining balance.

## Running it

```
git clone https://github.com/harsh774/emi-calculator.git
cd emi-calculator
npm install
npm run dev
```

Other scripts:

- `npm test` runs the Vitest suite once.
- `npm run lint` runs ESLint.
- `npm run build` type-checks and builds to `dist/`.
- `npm run preview` serves the production build locally.

## Layout

- `src/lib` has the loan maths, validation, input cleaning, formatting and chart data. No React in here.
- `src/state` has the hook that ties the form, validation and simulation together.
- `src/components` has the UI: form, results, chart, schedule, breakdown sheet, header and footer.
- `src/hooks` has the online/offline hook and `useReportDownload`.
- `src/pdf` builds the PDF report with `@react-pdf/renderer`.
- `src/styles` has the CSS.

## Disclaimer

The figures are estimates. Real lenders may round differently, charge fees, or use a different interest calculation, so check with your lender before relying on them.
