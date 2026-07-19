import {calculateScenario} from './calculations.js';
import {PRESETS} from './config.js';
export function runPreset(profile,preset='hydrological',intensity=.5,weights={}){const config=PRESETS[preset];if(!config)throw new Error(`Unknown preset: ${preset}`);return calculateScenario(profile,config.fields,weights,intensity)}
export function explainScenario(result){const level=result.interactionIndex<20?'limited':result.interactionIndex<50?'moderate':'large';return `The selected services create a ${level} normalized mathematical overlap at this intensity. This describes the recorded profile only; it is not a probability, loss, or forecast.`}
