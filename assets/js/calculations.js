import {PRIMARY_FIELDS,CULTURAL_FIELDS} from './config.js';

export function educationalOverall(scores){const values=scores.filter(v=>Number.isFinite(v)&&v>=1);return values.length?values.reduce((a,b)=>a+b,0)/values.length:null}
export function educationalHigh(scores){return scores.filter(v=>Number.isFinite(v)&&v>=4).length}
export function rankServices(scores,fields=PRIMARY_FIELDS){return fields.map((field,i)=>({field,score:Number(scores[i]??0),sourceOrder:i})).sort((a,b)=>b.score-a.score||a.sourceOrder-b.sourceOrder)}
export function topThreeShare(scores){const valid=scores.map(Number).filter(Number.isFinite);const total=valid.reduce((a,b)=>a+b,0);if(!total)return 0;return 100*valid.sort((a,b)=>b-a).slice(0,3).reduce((a,b)=>a+b,0)/total}

export function calculateScenario(profile,selected,weights={},intensity=.5){
  const d=Math.max(0,Math.min(1,Number(intensity)));const fields=[...selected];
  const entries=fields.map(field=>({field,score:Number(profile[field]??0),weight:Math.max(0,Math.min(1,Number(weights[field]??1)))}));
  const totalWeight=entries.reduce((a,e)=>a+e.weight,0);if(totalWeight<=0)throw new Error('At least one positive field weight is required');
  const weighted=entries.reduce((a,e)=>a+e.score*e.weight,0);const selectedScore=weighted/totalWeight;
  const primary=entries.filter(e=>PRIMARY_FIELDS.includes(e.field));const cultural=entries.filter(e=>CULTURAL_FIELDS.includes(e.field));
  const primaryTotal=PRIMARY_FIELDS.reduce((a,f)=>a+Number(profile[f]??0),0);const primaryNumerator=primary.reduce((a,e)=>a+e.score*e.weight,0);
  const culturalWeight=cultural.reduce((a,e)=>a+e.weight,0);const culturalWeighted=cultural.reduce((a,e)=>a+e.score*e.weight,0);
  return {selectedScore,selectedPercentage:100*weighted/(6*totalWeight),interactionIndex:100*d*weighted/(6*totalWeight),primaryShareTouched:primaryTotal?100*d*primaryNumerator/primaryTotal:null,culturalInteractionScore:culturalWeight?100*d*culturalWeighted/(6*culturalWeight):null,entries:entries.map(e=>({...e,affected:e.score*e.weight*d,remaining:e.score-e.score*e.weight*d})),intensity:d};
}
export function userMetrics(values){const answered=values.filter(v=>v!==null&&Number.isFinite(Number(v))).map(Number);const active=answered.filter(v=>v>0);return {average:answered.length?answered.reduce((a,b)=>a+b,0)/answered.length:null,activeAverage:active.length?active.reduce((a,b)=>a+b,0)/active.length:null,activeDimensions:active.length,fourPlus:active.filter(v=>v>=4).length,topThreeShare:topThreeShare(answered)}}
