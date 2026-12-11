# Kistly

A loan EMI calculator built with Vite, React and TypeScript. Enter an amount, rate and tenure and it shows the monthly EMI, total interest and total payable. Amounts are in rupees. Everything is worked out in the browser, so nothing leaves your device.

Live: https://harsh774.github.io/emi-calculator/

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

Pushing to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`, which runs the tests and the build first.

## Architecture

It's a single-page React app with no backend. The code is split into layers, and each layer only depends on the ones below it:

```
 components/  (UI, plain CSS)        pdf/  (report, loaded on demand)
        \                              /
         state/useLoanCalculator  (one hook owns the form)
                       |
         lib/  (pure TypeScript: maths, validation, formatting)
```

### Data flow

1. The user types into `LoanForm`. Each keystroke goes through a cleaner in `lib/input.ts` (strips stray characters, keeps the value as a string) and into the hook's state.
2. `useLoanCalculator` runs `validateLoan` on the raw strings. If they pass, `deriveResult` calls `simulateLoan`, which builds the EMI, totals, yearly rows and chart points in one pass. The result is memoised, so it only recalculates when the inputs or the part-payment mode change.
3. Components read from the same `CalculatorModel`: the result panel, the chart, the schedule, the phone bar and sheet, and the PDF. Every figure comes from one simulation, so they can't drift apart.
4. Errors only show once a field has been touched, and the error summary links each one back to its field.

### Folders

```
src/
  lib/          pure functions, no React
    loan.ts         annuity, balanceAfter, simulateLoan (incl. part-payment)
    validation.ts   validateLoan: limits and error copy
    input.ts        cleanAmount, cleanRate, cleanTenure, cleanCount
    format.ts       inr, groupIn, amountInWords, shortInr (en-IN)
    chart.ts        chartModel: scales, ticks and paths for the SVG chart
  state/
    useLoanCalculator.ts   form state, validation, derived result, setters
  components/   UI pieces
    LoanForm, ErrorSummary          inputs, sliders, chips, part-payment
    ResultPanel, ResultSummary      EMI card and principal/interest split
    ProgressChart                   SVG balance-vs-paid chart with a scrubber
    Schedule                        yearly table (cards on phones)
    MobileEmiBar, BreakdownSheet    sticky phone bar and bottom sheet
    EmiAnnouncer                    one quiet live region for screen readers
    Header, Footer, Logo, OfflineBanner, OtherCalculators
    AppErrorBoundary                fallback screen if rendering fails
  hooks/
    useOnline.ts           tracks navigator.onLine
    useReportDownload.ts   busy/error state around the PDF download
  pdf/
    reportData.ts      turns the result into plain report data
    EmiReport.tsx      2-page A4 layout with @react-pdf/renderer
    downloadReport.ts  renders to a blob and triggers the download
  styles/       app.css (tokens and layout), chart, schedule, mobile, shell
  App.tsx       puts the page together
  main.tsx      mounts App inside the error boundary
```

### Decisions

- **No state library.** One hook holds everything the page needs. Context or Redux would add moving parts without solving a real problem here.
- **Maths kept out of React.** `lib/` is plain functions, which makes it easy to unit test and reuse (the PDF uses the same simulation as the screen).
- **Values stay strings until validation.** That keeps the inputs honest. Half-typed values like `8.` or an empty field don't get coerced to numbers behind the user's back.
- **The PDF is lazy-loaded.** `@react-pdf/renderer` is about 1.3 MB, so it sits in its own chunk and is only fetched when someone clicks Download. The first load stays around 180 kB of JS.
- **Offline first by nature.** Nothing is fetched at runtime, so the calculator works without a connection. Only the PDF download, which needs its chunk, is disabled while offline.
- **Accessibility.** Real labels and fieldsets, errors tied to inputs with `aria-describedby`, focus trapped in the phone sheet, 44px touch targets, and reduced-motion support.

### Testing

Vitest with Testing Library in jsdom. The tests cover:
- the maths and validation;
- the hook;
- each component's behaviour (keyboard, focus, error states, offline);
- PDF rendering, which checks the real output is a 2-page PDF for small and very large loans.

## Disclaimer

The figures are estimates. Real lenders may round differently, charge fees, or use a different interest calculation, so check with your lender before relying on them.
