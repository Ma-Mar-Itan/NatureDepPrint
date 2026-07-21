import {NAMES,PRIMARY_FIELDS} from './config.js';

export const RELEVANCE={
  relevant:'The organization directly or indirectly relies on this service to obtain inputs, maintain operations, protect assets, support production, transport goods, or deliver products and services.',
  notRelevant:'No meaningful reliance has been identified within the scope of this assessment.',
  unsure:'More information is required before the dependency can be assessed.'
};

export const FUNCTIONALITY=[
  {value:1,label:'Limited',copy:'The activity could continue as currently designed or with only minor modifications.'},
  {value:2,label:'Moderate',copy:'The activity could continue only with important modifications, reduced output, delays, slower activity, or the use of substitutes.'},
  {value:3,label:'Severe',copy:'The disruption would prevent the activity from continuing in its current form.'}
];

export const ADAPTATION=[
  {value:1,label:'Low',copy:'Adaptation would require minor expenditure or operational change and would not significantly affect the activity\u2019s long-term financial position.'},
  {value:2,label:'Moderate',copy:'Adaptation would require significant expenditure or operational change, but the activity would remain financially viable.'},
  {value:3,label:'Severe',copy:'Adaptation would require major expenditure or change and could significantly affect the financial viability of the activity.'}
];

const SHORT=['Other Provisioning','Biomass','Waste Remediation','Soil Retention','Water Purification','Soil Quality','Dilution','Biological Control','Air Filtration','Flood Control','Genetic Material','Global Climate','Water Supply','Habitat Maintenance','Noise Attenuation','Sensory Mediation','Local Climate','Pollination','Storm Mitigation','Water Flow','Rainfall Regulation'];

export const BUILDER_SERVICES=PRIMARY_FIELDS.map((id,index)=>({
  id,index,name:NAMES[id],shortLabel:SHORT[index],
  relevanceQuestion:`Does your organization or its supply chain meaningfully rely on ${NAMES[id].toLowerCase()}?`,
  functionalityQuestion:`If ${NAMES[id].toLowerCase()} became unavailable, unreliable, or substantially weakened, how much functionality would the organization lose?`,
  adaptationQuestion:`How difficult and costly would it be to replace, substitute, or adapt to the loss of ${NAMES[id].toLowerCase()}?`
}));

export function dimensionScore(answer={}){
  if(answer.relevance==='notRelevant')return 0;
  if(answer.relevance!=='relevant')return null;
  const functionality=Number(answer.functionality),adaptation=Number(answer.adaptation);
  if(![1,2,3].includes(functionality)||![1,2,3].includes(adaptation))return null;
  return functionality+adaptation;
}

export function assessmentStatus(answers={}){
  const rows=BUILDER_SERVICES.map(service=>({service,answer:answers[service.id]||{},score:dimensionScore(answers[service.id])}));
  const unresolved=rows.filter(row=>row.answer.relevance==='unsure');
  const incomplete=rows.filter(row=>row.score===null&&row.answer.relevance!=='unsure');
  return {rows,unresolved,incomplete,complete:!unresolved.length&&!incomplete.length,completed:rows.filter(row=>row.score!==null).length};
}

export function resultMetrics(answers={}){
  const status=assessmentStatus(answers);
  if(!status.complete)return null;
  const vector=status.rows.map(row=>row.score),relevant=vector.filter(score=>score>0),ranked=status.rows.filter(row=>row.score>0).sort((a,b)=>b.score-a.score||a.service.index-b.service.index);
  const distribution=Object.fromEntries([0,2,3,4,5,6].map(score=>[score,vector.filter(value=>value===score).length]));
  return {vector,overall:relevant.length?relevant.reduce((sum,value)=>sum+value,0)/relevant.length:0,highCount:vector.filter(score=>score>=4).length,relevantCount:relevant.length,highest:ranked[0]||null,ranked,distribution};
}

export function scoreLabel(score){return ({0:'Not relevant',2:'Very low',3:'Low',4:'Medium',5:'High',6:'Very high'})[score]||'Unresolved'}

export const BUILDER_SCENARIOS=[
  {name:'Prolonged drought and megafire',summary:'water scarcity, heat, fire, smoke, and land degradation',fields:['SWater_Supply','SRain_Fall_Pattern_Regulation','SWater_Flow_Regulation','SLocal_Climate_Regulation','SAir_Filtration','SSoil_and_Sediment_Retention','SSoil_Quality_Regulation','SPop_Habitat_Maintenance','SBiomass_Provisioning','SGlobal_Climate_Regulation']},
  {name:'Coastal cyclone and compound flooding',summary:'storm protection, flooding, erosion, contaminated water, and waste pressure',fields:['SStorm_Mitigation','SFlood_Control','SWater_Flow_Regulation','SSoil_and_Sediment_Retention','SWater_Purification','SDilution','SSolid_Waste_Remediation','SSoil_Quality_Regulation','SPop_Habitat_Maintenance','SLocal_Climate_Regulation']},
  {name:'Agricultural ecosystem collapse',summary:'pollinator decline, pest outbreaks, habitat loss, soil degradation, and reduced biomass',fields:['SPollination','SBiological_Control','SPop_Habitat_Maintenance','SBiomass_Provisioning','SSoil_Quality_Regulation','SGenetic_Material','SOther_Provisioning_Services','SWater_Purification','SSoil_and_Sediment_Retention','SWater_Supply']},
  {name:'Freshwater scarcity and contamination',summary:'reduced water availability, flow, purification, and dilution capacity',fields:['SWater_Supply','SWater_Flow_Regulation','SWater_Purification','SDilution','SRain_Fall_Pattern_Regulation','SSoil_and_Sediment_Retention']},
  {name:'Habitat and biodiversity breakdown',summary:'habitat decline, genetic loss, weaker biological control, and pollination failure',fields:['SPop_Habitat_Maintenance','SGenetic_Material','SBiological_Control','SPollination','SBiomass_Provisioning','SSoil_Quality_Regulation']},
  {name:'Extreme heat and air-quality deterioration',summary:'local and global climate pressure, reduced air filtration, smoke, noise, and sensory stress',fields:['SLocal_Climate_Regulation','SGlobal_Climate_Regulation','SAir_Filtration','SNoise_Attenuation','SMediation_Sensory_Impact','SWater_Supply']},
  {name:'Soil erosion and land degradation',summary:'declining soil quality, sediment retention, habitat, biomass, and water regulation',fields:['SSoil_Quality_Regulation','SSoil_and_Sediment_Retention','SPop_Habitat_Maintenance','SBiomass_Provisioning','SWater_Flow_Regulation','SWater_Purification']},
  {name:'Waste-treatment and pollution overload',summary:'overloaded remediation, dilution, purification, air filtration, and sensory buffering',fields:['SSolid_Waste_Remediation','SDilution','SWater_Purification','SAir_Filtration','SMediation_Sensory_Impact','SNoise_Attenuation']}
];

export function scenarioOverlaps(vector){return BUILDER_SCENARIOS.map(scenario=>{const values=scenario.fields.map(field=>Number(vector[PRIMARY_FIELDS.indexOf(field)])||0),score=values.reduce((sum,value)=>sum+value,0)/(6*values.length)*100;return {...scenario,score}}).sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name))}
