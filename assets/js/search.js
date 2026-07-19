export function normalize(value){return String(value??'').trim().toLowerCase()}
export function searchIdentifiers(records,query,limit=20){const q=normalize(query);if(!q)return[];return records.filter(r=>[r.ric,r.gvkey,r.isin].some(v=>normalize(v).includes(q))).slice(0,limit)}
