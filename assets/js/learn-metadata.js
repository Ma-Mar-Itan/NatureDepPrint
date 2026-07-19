import {CULTURAL_FIELDS, NAMES, PRIMARY_FIELDS} from './config.js';

export const SCORE_SCALE=[
  {score:0,label:'Not relevant in the source mapping',explanation:'No relevant dependence was identified for that economic activity and ecosystem service in the source classification. A zero does not prove that the company has no relationship with nature or with that service.'},
  {score:2,label:'Very low',explanation:'The underlying economic activity has a very low assessed dependence on the ecosystem service.'},
  {score:3,label:'Low',explanation:'The underlying economic activity has a low assessed dependence on the ecosystem service.'},
  {score:4,label:'Medium',explanation:'The underlying economic activity has a medium assessed dependence on the ecosystem service.'},
  {score:5,label:'High',explanation:'The underlying economic activity has a high assessed dependence on the ecosystem service.'},
  {score:6,label:'Very high',explanation:'The underlying economic activity has a very high assessed dependence on the ecosystem service.'}
];

export const SERVICE_GROUPS=[
  {id:'resources',label:'Resources and biological inputs',fields:['SOther_Provisioning_Services','SBiomass_Provisioning','SGenetic_Material','SWater_Supply']},
  {id:'water',label:'Water and physical protection',fields:['SWater_Purification','SWater_Flow_Regulation','SFlood_Control','SStorm_Mitigation','SRain_Fall_Pattern_Regulation']},
  {id:'land',label:'Land and living systems',fields:['SSoil_and_Sediment_Retention','SSoil_Quality_Regulation','SPollination','SBiological_Control','SPop_Habitat_Maintenance']},
  {id:'climate-local',label:'Climate, air, waste, and local conditions',fields:['SSolid_Waste_Remediation','SDilution','SAir_Filtration','SGlobal_Climate_Regulation','SLocal_Climate_Regulation','SNoise_Attenuation','SMediation_Sensory_Impact']}
];

const groupByField=Object.fromEntries(SERVICE_GROUPS.flatMap(group=>group.fields.map(field=>[field,group])));
export const PRIMARY_SERVICE_METADATA=PRIMARY_FIELDS.map((sourceField,order)=>({sourceField,displayName:NAMES[sourceField],order,primary:true,learningGroup:groupByField[sourceField].id,learningGroupLabel:groupByField[sourceField].label}));
export const CULTURAL_SERVICE_METADATA=CULTURAL_FIELDS.map((sourceField,order)=>({sourceField,displayName:NAMES[sourceField],order,primary:false,learningGroup:'cultural',learningGroupLabel:'Cultural'}));
export const LEARN_ANCHORS=[['fingerprint','Fingerprint'],['meaning','Meaning'],['scores','Scores'],['shape','Shape'],['services','Services'],['method','Method'],['risk','Limits'],['quiz','Check']];

export function buildEcosystemServiceMetadata(glossary){
  const glossaryByField=Object.fromEntries(glossary.map(item=>[item.sourceField,item]));
  return [...PRIMARY_SERVICE_METADATA,...CULTURAL_SERVICE_METADATA].map(meta=>{
    const item=glossaryByField[meta.sourceField];
    return {...meta,category:item.category,definition:item.conciseDefinition,searchTerms:[item.whyItMayMatterToEconomicActivity,item.caution].filter(Boolean)};
  });
}
