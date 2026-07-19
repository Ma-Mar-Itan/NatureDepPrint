import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PRIMARY_FIELDS} from '../../assets/js/config.js';
import {primaryFamilies, renderLearn, scoreFromRevenue} from '../../assets/js/pages/learn.js';

const defaults=JSON.parse(await readFile(new URL('../../data/site/defaults.json',import.meta.url),'utf8'));
const summary=JSON.parse(await readFile(new URL('../../data/site/dataset-summary.json',import.meta.url),'utf8'));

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
  assert.match(html,/at or above 4/);
  assert.doesNotMatch(html,/will lose money|will experience disruption|score is a probability/i);
});
