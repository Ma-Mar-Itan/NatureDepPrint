import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PRIMARY_FIELDS} from '../../assets/js/config.js';
import {primaryFamilies, renderLearn, scoreFromRevenue} from '../../assets/js/pages/learn.js';
import {buildEcosystemServiceMetadata, CULTURAL_SERVICE_METADATA, PRIMARY_SERVICE_METADATA, SCORE_SCALE, SERVICE_GROUPS} from '../../assets/js/learn-metadata.js';

const defaults=JSON.parse(await readFile(new URL('../../data/site/defaults.json',import.meta.url),'utf8'));
const summary=JSON.parse(await readFile(new URL('../../data/site/dataset-summary.json',import.meta.url),'utf8'));
const glossary=JSON.parse(await readFile(new URL('../../data/content/service-glossary.json',import.meta.url),'utf8'));

test('Learn route hero renders the generated default company profile',()=>{
  const html=renderLearn({profile:defaults.profile,data:{summary}});
  assert.match(html,new RegExp(defaults.profile.ric.replace('.', '\\.')));
  assert.equal((html.match(/data-dna=/g)||[]).length,21);
  assert.equal((html.match(/accessible-fingerprint/g)||[]).length,1);
});
test('Nature DNA preserves the canonical 21-service order and meaningful families',()=>{
  assert.equal(primaryFamilies.length,21);
  assert.deepEqual(primaryFamilies.map(x=>x.field),PRIMARY_FIELDS);
  assert.equal(new Set(primaryFamilies.map(x=>x.family)).size,5);
});
test('Nature DNA values use the fixed 0-6 scale',()=>{
  assert.ok(PRIMARY_FIELDS.every(field=>defaults.profile.scores[field]>=0&&defaults.profile.scores[field]<=6));
});
test('zero scores retain selectable baseline slots without becoming positive bars',()=>{
  const html=renderLearn({profile:defaults.profile,data:{summary}});
  assert.match(html,/class="dna-bar-slot"/);
  assert.match(html,/--bar-height:0%/);
  assert.doesNotMatch(html,/Math\.max\(3/);
});
test('revenue weighting demonstration is deterministic',()=>{
  assert.equal(scoreFromRevenue(30),3.2);
  assert.equal(scoreFromRevenue(100),6);
  assert.equal(scoreFromRevenue(0),2);
});
test('Learn copy retains aggregate definitions and avoids forecast claims',()=>{
  const html=renderLearn({profile:defaults.profile,data:{summary}});
  assert.match(html,/at or above 1/);
  assert.match(html,/equal to or greater than 4|at or above 4/);
  assert.doesNotMatch(html,/will lose money|will experience disruption|score is a probability/i);
});
test('Learn metadata preserves primary and cultural service integrity',()=>{
  assert.equal(PRIMARY_SERVICE_METADATA.length,21);
  assert.equal(new Set(PRIMARY_SERVICE_METADATA.map(x=>x.sourceField)).size,21);
  assert.deepEqual(PRIMARY_SERVICE_METADATA.map(x=>x.sourceField),PRIMARY_FIELDS);
  assert.ok(PRIMARY_SERVICE_METADATA.every(x=>x.displayName&&x.learningGroup&&x.learningGroupLabel));
  assert.equal(SERVICE_GROUPS.flatMap(x=>x.fields).length,21);
  assert.equal(CULTURAL_SERVICE_METADATA.length,4);
  assert.ok(CULTURAL_SERVICE_METADATA.some(x=>x.sourceField==='SSpritiuality_Art_Symbolic'&&x.displayName==='Spirituality, Art and Symbolic'));
  const complete=buildEcosystemServiceMetadata(glossary);
  assert.ok(complete.every(x=>x.category&&x.definition&&x.learningGroup));
});
test('Learn sections render in required order with exact score anchors',()=>{
  const html=renderLearn({profile:defaults.profile,data:{summary}});
  const positions=['id="meaning"','id="scores"','id="services"','id="method"'].map(x=>html.indexOf(x));
  assert.ok(positions.every(x=>x>=0));
  assert.deepEqual([...positions].sort((a,b)=>a-b),positions);
  assert.deepEqual(SCORE_SCALE.map(x=>x.score),[0,2,3,4,5,6]);
  assert.doesNotMatch(html,/data-score-anchor="1"/);
  assert.match(html,/\(0\.70 × 6\) \+ \(0\.30 × 2\) = 4\.80/);
  assert.match(html,/Services scoring 4\.0 or higher/);
  assert.match(html,/threshold is applied after activity and segment values/);
});
