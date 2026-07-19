# NatureDepPrint

NatureDepPrint is a static educational web application that makes firm-level ecosystem-service dependence profiles understandable without producing forecasts. It uses the public workbook and paper committed in this repository, performs deterministic calculations in the browser, and requires no API, backend, authentication, or build step at runtime.

## Local use

```bash
make all
make serve
```

Open `http://localhost:8000/`. Do not open `index.html` directly because browser modules and binary matrices require HTTP.

## GitHub Pages

Push the generated repository to `main`, then in repository Settings → Pages choose **Deploy from a branch**, branch **main**, folder **/root**. All application paths are relative and navigation is hash-based.

## Sources

- `Nature_Dependence_Main.csv` (current source, including supplied `company_name` values)
- `data/raw/Nature Dependence Metrics_Cleaned.xlsx` (original public workbook)
- `references/Firm-Level Nature Dependence.pdf`

The browser loads prepared JSON and Float32 files from `data/site/`; it never parses the workbook or paper.

## State and calculations

The hash router keeps one committed dataset record or one user-created profile in application state. Search text is separate from that committed selection. User-created profiles use the non-year identity `USER-PROFILE`, have `year: null`, and use the maximum year derived from dataset metadata only for recorded-profile comparisons.

Both Builder modes normalize to the same 21-value primary vector. User Profile Average divides the sum by 21; User Active Average includes only values above zero; User 4+ Count counts values at or above 4. Scenario results use one resolved pressure vector: preset controls derive it in preset mode, while editing a pressure copies that vector and switches to mutually exclusive custom mode.

Run `npm test` for the JavaScript unit and integration checks. Run `python scripts/validate_site.py` for static deployment validation. Serve the repository over HTTP for local use or deploy the repository root through GitHub Pages.
