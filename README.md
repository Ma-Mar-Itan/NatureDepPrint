<div align="center">
  <img src="assets/images/naturedepprint-logo-transparent.png" alt="NatureDepPrint" width="420">

  <h3>See how business depends on nature.</h3>

  <p>
    An interactive, research-grounded platform that turns firm-level ecosystem-service data<br>
    into fingerprints people can explore, compare, stress-test, and understand.
  </p>

  <p>
    <strong>222,564 firm-year records</strong> · <strong>26,195 companies</strong> ·
    <strong>21 primary services</strong> · <strong>2010–2023</strong>
  </p>
</div>

---

## Nature dependence, made visible

Every company relies on nature—through water, soils, climate regulation, biological materials, flood protection, pollination, and more. Those dependencies are usually buried inside dense research and enormous datasets.

**NatureDepPrint turns them into an explorable visual language.**

At its center is the Nature Fingerprint: a fixed-order, fixed-scale profile of 21 ecosystem services. It reveals something a single average cannot—*the shape of dependence*. Two companies can have nearly identical overall scores while relying on completely different parts of nature.

> NatureDepPrint visualizes recorded dependence. It does not predict ecosystem damage, disruption, vulnerability, or financial loss.

## What you can do

| Experience | What it unlocks |
|---|---|
| **Learn** | Read a 21-bar fingerprint, understand the 0–6 scale, and follow a guided lesson through one real company-year profile. |
| **Explore** | Search actual company names, inspect exact records, view history, discover similar fingerprints, and compare companies across years. |
| **Disaster Scenario** | Overlay educational pressure patterns—drought and megafire, compound flooding, or agricultural ecosystem collapse—without pretending they are forecasts. |
| **Challenge** | Test whether averages, percentiles, and aggregate metrics really tell the whole story. |
| **Build Yours** | Create a self-assessed Nature Fingerprint across the same 21 services and identify the scenarios with the strongest mathematical overlap. |
| **Research** | Read a concise overview of the paper behind the project and download the full study. |
| **Service glossary** | Search plain-language definitions for all 21 primary and four cultural ecosystem-service fields. |

## The fingerprint

Every primary profile is a 21-dimensional vector:

```text
company-year record
        │
        ├── 21 ecosystem-service scores, always in the same order
        ├── fixed scale from 0 to 6
        ├── supplied NatureDepOverall
        └── supplied NatureDepHigh
```

The visual height or radius of a dimension is always based on its raw score. Profiles are never normalized independently, so companies and years remain visually comparable.

- **NatureDepOverall** summarizes supplied revenue-weighted average dependence across relevant services.
- **NatureDepHigh** is the supplied count of company-level service dimensions scoring 4 or above.
- **The full fingerprint** shows *which* services produce those aggregate values.

## Why it is different

- **Research becomes interactive.** The interface connects every chart back to a concrete ecosystem service and readable definition.
- **The browser handles the scale.** More than 220,000 records are preprocessed into typed matrices, compact indexes, summaries, and lazy history buckets.
- **Comparisons stay honest.** Every primary visualization uses the same 21-service order and 0–6 scale.
- **Scenarios stay transparent.** Outputs are deterministic mathematical overlaps between recorded scores and hypothetical pressure values—not predictions.
- **No black box.** There is no runtime backend, external API, authentication layer, or hidden model call.
- **Accessible by design.** Interactive bars and controls support pointer and keyboard use, while responsive layouts preserve readable data geometry.

## How it works

```text
Source CSV / workbook
        │
        ▼
Python preprocessing
        │
        ├── company and identifier indexes
        ├── dataset summaries and defaults
        ├── yearly metadata and history buckets
        └── Float32 service matrices
        │
        ▼
Static browser application
        │
        ├── hash-based navigation
        ├── shared company · year · service state
        ├── deterministic calculations
        └── interactive SVG and ECharts views
```

The source workbook and research paper are never parsed in the browser. The site loads prepared artifacts from `data/site/`, which makes a large public panel practical on static hosting.

## Run it locally

### Fastest route on Windows

Double-click:

```text
start-natureprint.bat
```

Then open [http://localhost:8000](http://localhost:8000).

### From a terminal

```bash
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000).

> Do not open `index.html` directly. ES modules and binary matrices require the site to be served over HTTP.

## Rebuild the prepared data

Install the preprocessing dependencies:

```bash
python -m pip install -r requirements-dev.txt
```

Run the complete pipeline:

```bash
make all
```

Or run each stage explicitly:

```bash
python scripts/preprocess.py
python -m pytest tests/python -q
npm test
python scripts/validate_site.py
```

## Tests and validation

```bash
npm test
```

The JavaScript suite covers calculations, service order, state integrity, similarity, Learn, Explore, scenarios, and Builder behavior.

```bash
python scripts/validate_site.py
```

The deployment validator checks required artifacts, relative paths, GitHub Pages entry points, and common secret patterns.

## Project structure

```text
NatureDepPrint/
├── assets/
│   ├── css/                  # Design system and route-specific styling
│   ├── images/               # Brand assets
│   ├── js/                   # State, calculations, charts, routing, and pages
│   └── vendor/               # Vendored ECharts runtime
├── data/
│   ├── content/              # Educational and glossary content
│   ├── raw/                  # Public source workbook
│   └── site/                 # Generated browser-ready artifacts
├── docs/                     # Calculations, data dictionary, build log, demo script
├── references/               # Source research paper
├── scripts/                  # Preprocessing and static validation
├── tests/                    # JavaScript and Python tests
├── index.html                # Static application shell
└── start-natureprint.bat     # One-click local server launcher
```

## Research foundation

NatureDepPrint is based on **“Firm-Level Nature Dependence”** by Alexandre Garel, Arthur Romec, Zacharias Sautner, and Alexander F. Wagner.

The paper develops firm-level measures of dependence on ecosystem services by combining updated ENCORE ratings with business-segment revenue data. The research sample covers **31,772 listed firms across 117 countries from 2010 to 2023**. The cleaned website dataset is a supplied subset containing **222,564 firm-year records and 26,195 unique RICs**.

The full paper is included at [`references/Firm-Level Nature Dependence.pdf`](references/Firm-Level%20Nature%20Dependence.pdf).

## Interpretation boundary

NatureDepPrint can show recorded service values, relative score size, profile shape, same-year percentiles, history, similarity, and deterministic scenario overlap.

It cannot establish:

- local ecosystem condition;
- facility or supplier location;
- disruption probability, timing, or severity;
- actual company impacts on nature;
- substitutes or company-specific adaptation capacity;
- operational, revenue, or financial consequences.

That boundary is not a footnote—it is part of the product.

## Deployment

The project is designed for static hosting. For GitHub Pages, publish the repository root from the `main` branch. Navigation is hash-based and all application paths are relative.

---

<div align="center">
  <strong>Nature is infrastructure. NatureDepPrint makes the dependency visible.</strong>
</div>
