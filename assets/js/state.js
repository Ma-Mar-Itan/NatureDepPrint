export const state={data:null,profile:null,selectedService:null,pinnedService:null,explore:{view:'profile',universe:'same-year',comparison:null},route:'learn',scenario:{preset:'hydrological',selected:[],weights:{},intensity:.5},builder:null};
export function setState(patch){Object.assign(state,patch);window.dispatchEvent(new CustomEvent('natureprint:state',{detail:state}))}
