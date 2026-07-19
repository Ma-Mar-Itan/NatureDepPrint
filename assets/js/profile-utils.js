import {PRIMARY_FIELDS} from './config.js';

export const QUICK_FIELDS=['SWater_Purification','SWater_Supply','SFlood_Control','SStorm_Mitigation','SPollination','SSoil_Quality_Regulation'];

export function normalizeUserVector(values,mode='full'){
  const fields=mode==='quick'?QUICK_FIELDS:PRIMARY_FIELDS;
  const answered=Object.fromEntries(fields.map(field=>[field,values[field]!==null&&values[field]!==undefined&&values[field]!==''&&Number.isFinite(Number(values[field]))]));
  const complete=fields.every(field=>answered[field]);
  const vector=Object.fromEntries(PRIMARY_FIELDS.map(field=>[field,mode==='quick'&&!fields.includes(field)?0:answered[field]?Number(values[field]):null]));
  return{fields,answered,complete,remaining:fields.filter(field=>!answered[field]),vector};
}

export function userProfileMetrics(vector){
  const values=PRIMARY_FIELDS.map(field=>Number(vector[field]));
  if(values.some(value=>!Number.isFinite(value)))return null;
  const active=values.filter(value=>value>0);
  return{profileAverage:values.reduce((sum,value)=>sum+value,0)/21,activeAverage:active.length?active.reduce((sum,value)=>sum+value,0)/active.length:0,fourPlus:values.filter(value=>value>=4).length,activeCount:active.length};
}

export function createUserProfile(vector,buildMode,maxDatasetYear){
  return{id:'USER-PROFILE',stableId:'USER-PROFILE',ric:'USER-PROFILE',gvkey:null,isin:null,companyName:'Custom profile',displayLabel:'Custom profile',source:'user',year:null,comparisonYear:Number(maxDatasetYear),buildMode,NatureDepHigh:null,NatureDepOverall:null,scores:{...vector}};
}

export function supportedYears(summary){const years=(summary?.years||[]).map(Number).filter(Number.isFinite);return{min:years.length?Math.min(...years):Number(summary?.yearMin),max:years.length?Math.max(...years):Number(summary?.yearMax)}}
export function comparisonYearFor(profile,summary){const range=supportedYears(summary),candidate=Number(profile?.comparisonYear??profile?.year);return Number.isFinite(candidate)&&candidate>=range.min&&candidate<=range.max?candidate:range.max}
export function sanitizeError(){return 'This information is temporarily unavailable. Please keep the current selection and try again.'}
export function exportUserProfile(profile){const metrics=userProfileMetrics(profile.scores);return{record_type:'user_entered',id:'USER-PROFILE',build_mode:profile.buildMode,comparison_year:profile.comparisonYear,primary_scores:Object.fromEntries(PRIMARY_FIELDS.map(field=>[field,profile.scores[field]])),metrics:{user_profile_average:metrics.profileAverage,user_active_average:metrics.activeAverage,user_4_plus_count:metrics.fourPlus}}}
