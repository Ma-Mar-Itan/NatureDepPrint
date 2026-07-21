import {dictionaryDialog,bindDictionary} from '../data-dictionary.js?v=readable-fields-1';

export function renderDataset(state){
  const s=state.data.summary;
  return `<article class="page">
    <header class="page-head">
      <div><span class="route-kicker technical-label">Source, schema, downloads</span><h1>A large public panel, prepared for a static browser.</h1></div>
      <p>The browser never parses the Excel workbook or paper. Preprocessing validates the source and generates typed matrices, metadata, summaries, and lazy history buckets.</p>
    </header>
    <div class="metric-grid">
      <div class="metric"><span>Firm-year records</span><strong>${s.recordCount.toLocaleString()}</strong></div>
      <div class="metric"><span>Unique RICs</span><strong>${s.uniqueRicCount.toLocaleString()}</strong></div>
      <div class="metric"><span>Unique GVKEYs</span><strong>${s.uniqueGvkeyCount.toLocaleString()}</strong></div>
      <div class="metric"><span>Year range</span><strong>${s.yearMin}–${s.yearMax}</strong></div>
    </div>
    <section class="section">
      <div class="card"><span class="technical-label">Public files</span><h3>Source downloads</h3><div class="button-row"><a class="button" href="./data/raw/Nature Dependence Metrics_Cleaned.xlsx" download>Workbook (.xlsx)</a><a class="button" href="./references/Firm-Level Nature Dependence.pdf" download>Research paper (.pdf)</a><button class="button" type="button" data-open-dictionary>Data dictionary</button></div></div>
    </section>
    <section class="section">
      <h2>Dataset facts</h2>
      <table class="data-table"><tbody>
        <tr><th>Workbook</th><td>${s.sourceWorkbook}</td></tr><tr><th>Paper</th><td>${s.sourcePaper}</td></tr>
        <tr><th>Primary services</th><td>${s.primaryServiceCount}</td></tr><tr><th>Cultural services</th><td>${s.culturalServiceCount}</td></tr>
        <tr><th>Missing ISIN</th><td>${s.missingValues.isin}</td></tr><tr><th>Generated</th><td>${s.generatedAt}</td></tr>
        <tr><th>Schema version</th><td>${s.schemaVersion}</td></tr>
      </tbody></table>
    </section>
    ${dictionaryDialog()}
  </article>`;
}

export function bindDataset(root){bindDictionary(root)}
