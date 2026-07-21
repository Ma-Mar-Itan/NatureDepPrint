export const PRIMARY_FIELDS = [
  'SOther_Provisioning_Services','SBiomass_Provisioning','SSolid_Waste_Remediation','SSoil_and_Sediment_Retention','SWater_Purification','SSoil_Quality_Regulation','SDilution','SBiological_Control','SAir_Filtration','SFlood_Control','SGenetic_Material','SGlobal_Climate_Regulation','SWater_Supply','SPop_Habitat_Maintenance','SNoise_Attenuation','SMediation_Sensory_Impact','SLocal_Climate_Regulation','SPollination','SStorm_Mitigation','SWater_Flow_Regulation','SRain_Fall_Pattern_Regulation'
];
export const CULTURAL_FIELDS = ['SRecreation','SVisual_Amenity','SEduc_Science_Research','SSpritiuality_Art_Symbolic'];
export const ALL_FIELDS = [...PRIMARY_FIELDS,...CULTURAL_FIELDS];
export const NAMES = {
  SOther_Provisioning_Services:'Other Provisioning Services',SBiomass_Provisioning:'Biomass Provisioning',SSolid_Waste_Remediation:'Solid Waste Remediation',SSoil_and_Sediment_Retention:'Soil and Sediment Retention',SWater_Purification:'Water Purification',SSoil_Quality_Regulation:'Soil Quality Regulation',SDilution:'Dilution',SBiological_Control:'Biological Control',SAir_Filtration:'Air Filtration',SFlood_Control:'Flood Control',SGenetic_Material:'Genetic Material',SGlobal_Climate_Regulation:'Global Climate Regulation',SWater_Supply:'Water Supply',SPop_Habitat_Maintenance:'Population and Habitat Maintenance',SNoise_Attenuation:'Noise Attenuation',SMediation_Sensory_Impact:'Mediation of Sensory Impact',SLocal_Climate_Regulation:'Local Climate Regulation',SPollination:'Pollination',SStorm_Mitigation:'Storm Mitigation',SWater_Flow_Regulation:'Water Flow Regulation',SRain_Fall_Pattern_Regulation:'Rainfall Pattern Regulation',SRecreation:'Recreation',SVisual_Amenity:'Visual Amenity',SEduc_Science_Research:'Education, Science and Research',SSpritiuality_Art_Symbolic:'Spirituality, Art and Symbolic'
};
export const PRESETS = {
  'single-water':{name:'Single Service: Water Purification',fields:['SWater_Purification']},
  hydrological:{name:'Hydrological Dependence',fields:['SWater_Purification','SFlood_Control','SWater_Supply','SStorm_Mitigation','SWater_Flow_Regulation']},
  terrestrial:{name:'Terrestrial and Biodiversity Dependence',fields:['SBiomass_Provisioning','SSoil_Quality_Regulation','SPop_Habitat_Maintenance','SPollination','SGenetic_Material']},
  'noise-sensory':{name:'Noise and Sensory Regulation',fields:['SNoise_Attenuation','SMediation_Sensory_Impact','SAir_Filtration','SLocal_Climate_Regulation']},
  'climate-rainfall':{name:'Climate and Rainfall Regulation',fields:['SGlobal_Climate_Regulation','SRain_Fall_Pattern_Regulation','SSoil_and_Sediment_Retention']},
  'paper-water':{name:'Paper finding: main water-related drivers in the downside-risk tests',fields:['SWater_Purification','SFlood_Control','SStorm_Mitigation','SWater_Flow_Regulation']},
  cultural:{name:'Cultural Extension',fields:CULTURAL_FIELDS}
};
export const ROUTES = [{id:'learn',label:'Learn'},{id:'explore',label:'Explore'},{id:'scenarios',label:'Disaster Scenario'},{id:'challenge',label:'Challenge'},{id:'builder',label:'Build Yours'},{id:'research',label:'Research'},{id:'glossary',label:'Service glossary'}];
export const DISCLAIMER='NatureDepPrint visualizes recorded dependence and illustrative scenario overlap. It does not estimate the probability, location, timing, or financial consequences of ecosystem disruption.';
