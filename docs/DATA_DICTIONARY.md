# NaturePrint data dictionary

The source workbook contains one row per anonymous firm-year. Identifiers are `ric`, `gvkey`, `year`, and optional `isin`. It includes 21 primary ecosystem-service fields, four cultural extension fields, and the supplied `NatureDepHigh` and `NatureDepOverall` research measures.

The complete field-by-field definitions, categories, cautions, and paper page references are available in `data/content/service-glossary.json` and in the Dataset page.

Generated matrices use little-endian Float32 values. Metadata row order exactly matches matrix row order. The primary matrix width is 21 and the all-services width is 25.
