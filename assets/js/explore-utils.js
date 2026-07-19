import {PRIMARY_FIELDS} from './config.js';

export function rankPrimary(scores){return PRIMARY_FIELDS.map((field,index)=>({field,index,score:Number(scores[field])})).sort((a,b)=>b.score-a.score||a.index-b.index)}
export function activePrimaryCount(scores){return PRIMARY_FIELDS.filter(field=>Number(scores[field])>0).length}
export function primarySum(scores){return PRIMARY_FIELDS.reduce((sum,field)=>sum+Number(scores[field]||0),0)}
export function primaryTopThreeShare(scores){const total=primarySum(scores);if(!total)return null;return 100*rankPrimary(scores).slice(0,3).reduce((sum,item)=>sum+item.score,0)/total}
export function rmsDistance(a,b){return Math.sqrt(PRIMARY_FIELDS.reduce((sum,field)=>sum+(Number(a[field])-Number(b[field]))**2,0)/PRIMARY_FIELDS.length)}
export function profileSimilarity(a,b){return Math.max(0,100*(1-rmsDistance(a,b)/6))}
export function tieAwarePercentile(values,selected){const valid=values.map(Number).filter(Number.isFinite);if(!valid.length)return null;const below=valid.filter(value=>value<selected).length,equal=valid.filter(value=>value===selected).length;return 100*(below+.5*equal)/valid.length}
export function ordinal(value){if(value===null||!Number.isFinite(value))return 'Not available';const rounded=Math.round(value),suffix=rounded%100>=11&&rounded%100<=13?'th':({1:'st',2:'nd',3:'rd'}[rounded%10]||'th');return `${rounded}${suffix}`}
export function profileChange(current,previous){return previous?rmsDistance(current,previous):null}
export function valuesFromMatrix(matrix,row,fields,indexes){return Object.fromEntries(fields.map(field=>[field,Number(matrix[row*25+indexes[field]])]))}
export function queryState(){const params=new URLSearchParams(location.hash.split('?')[1]||'');return{companyKey:params.get('company'),year:Number(params.get('year'))||null,service:params.get('service')}}
export function writeExploreState({companyKey,year,service},replace=true){const params=new URLSearchParams({company:companyKey,year:String(year),service});const hash=`#explore?${params}`;if(replace)history.replaceState(null,'',hash);else location.hash=hash}
