const jsonCache=new Map(),bufferCache=new Map();
export async function loadJSON(path){if(!jsonCache.has(path))jsonCache.set(path,fetch(path).then(r=>{if(!r.ok)throw new Error(`Unable to load ${path}`);return r.json()}));return jsonCache.get(path)}
export async function loadFloat32(path){if(!bufferCache.has(path))bufferCache.set(path,fetch(path).then(r=>{if(!r.ok)throw new Error(`Unable to load ${path}`);return r.arrayBuffer()}).then(b=>new Float32Array(b)));return bufferCache.get(path)}
export async function loadInitial(){const [summary,index,companies,defaults,glossary]=await Promise.all([loadJSON('./data/site/dataset-summary.json'),loadJSON('./data/site/identifier-index.json'),loadJSON('./data/site/company-index.json'),loadJSON('./data/site/defaults.json'),loadJSON('./data/content/service-glossary.json')]);return{summary,index,companies,defaults,glossary}}
export async function loadYear(year){const base=`./data/site/matrices/year-${year}`;const [matrix,meta]=await Promise.all([loadFloat32(`${base}-all-services.f32`),loadJSON(`${base}-metadata.json`)]);return{matrix,meta}}
export async function loadHistory(indexRecord){return loadJSON(`./data/site/history-buckets/bucket-${indexRecord.bucket}.json`)}
export function clearCaches(){jsonCache.clear();bufferCache.clear()}
