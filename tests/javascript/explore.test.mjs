import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {ALL_FIELDS,CULTURAL_FIELDS,PRIMARY_FIELDS} from '../../assets/js/config.js';
import {activePrimaryCount,primarySum,primaryTopThreeShare,profileChange,profileSimilarity,rankPrimary,tieAwarePercentile} from '../../assets/js/explore-utils.js';
import {renderExplore} from '../../assets/js/pages/explore.js';

const defaults=JSON.parse(await readFile(new URL('../../data/site/defaults.json',import.meta.url),'utf8'));
const companies=JSON.parse(await readFile(new URL('../../data/site/company-index.json',import.meta.url),'utf8'));
const summary=JSON.parse(await readFile(new URL('../../data/site/dataset-summary.json',import.meta.url),'utf8'));
const profile=defaults.profile;
const state={profile,selectedService:PRIMARY_FIELDS[0],explore:{view:'profile',universe:'same-year',comparison:null},data:{summary,companies}};

test('Explore renders a 21-axis radial workspace without replacing Learn skyline',()=>{const html=renderExplore(state);assert.match(html,/radial fingerprint/i);assert.match(html,/21 primary ecosystem-service axes/i);assert.doesNotMatch(html,/dna-bar-slot/);assert.equal(PRIMARY_FIELDS.length,21)});
test('Explore keeps primary and cultural dimensions separate with readable labels',()=>{const html=renderExplore(state);assert.equal(CULTURAL_FIELDS.length,4);assert.match(html,/Cultural extension/);for(const field of CULTURAL_FIELDS)assert.match(html,new RegExp(field.replace(/^S/,'').replaceAll('_',' ')));assert.equal(ALL_FIELDS.length,25)});
test('supplied aggregate values render directly',()=>{const html=renderExplore(state);assert.match(html,new RegExp(profile.NatureDepOverall.toFixed(2)));assert.match(html,new RegExp(String(profile.NatureDepHigh)));assert.match(html,/Supplied NatureDepOverall/);assert.match(html,/Supplied NatureDepHigh/)});
test('primary derived metrics and source-order tie breaking are deterministic',()=>{const scores=Object.fromEntries(PRIMARY_FIELDS.map((field,index)=>[field,index<3?4:0]));assert.equal(activePrimaryCount(scores),3);assert.equal(primarySum(scores),12);assert.equal(primaryTopThreeShare(scores),100);assert.deepEqual(rankPrimary(scores).slice(0,3).map(item=>item.field),PRIMARY_FIELDS.slice(0,3))});
test('tie-aware percentile, profile change, and similarity use fixed formulas',()=>{assert.equal(tieAwarePercentile([0,2,2,6],2),50);const a=Object.fromEntries(PRIMARY_FIELDS.map(field=>[field,0])),b=Object.fromEntries(PRIMARY_FIELDS.map(field=>[field,3]));assert.equal(profileChange(b,a),3);assert.equal(profileSimilarity(a,b),50)});
test('company index identifies the supplied company-name column',()=>{assert.equal(companies.companyNameColumn,'company_name');assert.ok(companies.records.every(company=>company.ric&&Array.isArray(company.years)));assert.ok(companies.records.some(company=>company.companyName))});
