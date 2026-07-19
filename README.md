# NaturePrint

NaturePrint is a static educational web application that makes firm-level ecosystem-service dependence profiles understandable without producing forecasts. It uses the public workbook and paper committed in this repository, performs deterministic calculations in the browser, and requires no API, backend, authentication, or build step at runtime.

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
