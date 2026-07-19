# NaturePrint calculation guide

NaturePrint displays the workbook's `NatureDepOverall` and `NatureDepHigh` fields exactly for source records. It never replaces them with reconstructed values.

- Educational overall example: mean of the 21 primary service scores at or above 1.
- Raw primary 4+ count: count of primary service scores at or above 4. This validates context but is not substituted for `NatureDepHigh`.
- Selected Dependence Score: `sum(score × weight) / sum(weight)`.
- Selected Dependence Percentage: `100 × sum(score × weight) / (6 × sum(weight))`.
- Scenario Interaction Index: Selected Dependence Percentage multiplied by user intensity.
- Primary Fingerprint Share Touched: `100 × intensity × selected weighted primary score / sum(all 21 primary scores)`.
- Cultural Interaction Score: cultural-only normalized interaction, reported separately.
- Percentiles use `100 × (below + 0.5 × equal) / total`.

All scenario outputs are mathematical overlaps. They are not probability, expected loss, financial materiality, ecosystem condition, resilience, or forecasts.
