const summaries=[
  {
    title:'What the researchers built',
    copy:'The authors combine ENCORE ecosystem-service ratings with business-segment revenue data to create annual dependence profiles for 31,772 listed firms across 117 countries from 2010 to 2023.',
    citation:'Garel et al., 2026, Abstract; pp. 8–12'
  },
  {
    title:'What the scores show',
    copy:'Each firm receives scores across 21 ecosystem-service dimensions. NatureDepOverall summarizes average dependence across relevant services, while NatureDepHigh counts the number of dimensions scoring 4 or above.',
    citation:'Garel et al., 2026, pp. 10–12'
  },
  {
    title:'What the paper finds',
    copy:'The paper finds that high dependencies—especially on water-related services—are associated with downside risk and nature-related incidents. It also finds that corporate disclosure and action remain limited, while some investors are beginning to pay attention.',
    citation:'Garel et al., 2026, pp. 20–30'
  }
];

export function renderResearch(){
  return `<article class="page research-page" aria-labelledby="research-title">
    <div class="research-layout">
      <header class="research-intro">
        <span class="eyebrow">Research foundation</span>
        <h1 id="research-title">Firm-Level Nature Dependence</h1>
        <p class="research-authors">Alexandre Garel · Arthur Romec · Zacharias Sautner · Alexander F. Wagner</p>
        <p>NatureDepPrint is based on this paper, which develops firm-level measures of how business activities depend on ecosystem services.</p>
        <p class="research-paper-details"><span>Cite the paper</span> Firm-Level Nature Dependence — <em>Review of Finance</em>, forthcoming; ECGI Finance Working Paper No. 1050/2025.</p>
        <a class="button lime research-download" href="./references/Firm-Level Nature Dependence.pdf" download>Download the full paper</a>
      </header>
      <section class="research-summaries" aria-label="Paper summary">
        ${summaries.map((item,index)=>`<article class="research-card"><span>0${index+1}</span><div><h2>${item.title}</h2><p>${item.copy}</p><small>[${item.citation}]</small></div></article>`).join('')}
      </section>
      <aside class="research-limit" aria-labelledby="research-limit-title">
        <div><span class="technical-label">Interpretation limit</span><h2 id="research-limit-title">What the scores do not measure</h2></div>
        <div><p>The scores measure dependence, not actual ecosystem condition, disruption probability, company adaptation capacity, or expected financial loss.</p><small>[Garel et al., 2026, pp. 6, 8 and 30–31]</small></div>
      </aside>
    </div>
  </article>`;
}

export function bindResearch(){}
