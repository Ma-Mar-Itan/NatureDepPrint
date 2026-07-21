import test from 'node:test';
import assert from 'node:assert/strict';
import {BUILDER_SCENARIOS,BUILDER_SERVICES,assessmentStatus,dimensionScore,resultMetrics,scenarioOverlaps} from '../../assets/js/builder-assessment.js';

test('builder keeps all 21 primary services in fixed source order',()=>{
  assert.equal(BUILDER_SERVICES.length,21);
  assert.equal(BUILDER_SERVICES[0].id,'SOther_Provisioning_Services');
  assert.equal(BUILDER_SERVICES[20].id,'SRain_Fall_Pattern_Regulation');
});

test('dimension scoring never creates a final score of one',()=>{
  assert.equal(dimensionScore({relevance:'notRelevant'}),0);
  assert.equal(dimensionScore({relevance:'relevant',functionality:1,adaptation:1}),2);
  assert.equal(dimensionScore({relevance:'relevant',functionality:3,adaptation:3}),6);
  assert.equal(dimensionScore({relevance:'relevant',functionality:1}),null);
});

test('unsure and incomplete relevant answers block results',()=>{
  const answers=Object.fromEntries(BUILDER_SERVICES.map(service=>[service.id,{relevance:'notRelevant'}]));
  answers[BUILDER_SERVICES[3].id]={relevance:'unsure'};
  assert.equal(assessmentStatus(answers).complete,false);
  assert.equal(resultMetrics(answers),null);
  answers[BUILDER_SERVICES[3].id]={relevance:'relevant',functionality:2};
  assert.equal(assessmentStatus(answers).complete,false);
});

test('results average relevant services only and counts scores at four or above',()=>{
  const answers=Object.fromEntries(BUILDER_SERVICES.map(service=>[service.id,{relevance:'notRelevant'}]));
  answers[BUILDER_SERVICES[0].id]={relevance:'relevant',functionality:1,adaptation:1};
  answers[BUILDER_SERVICES[1].id]={relevance:'relevant',functionality:2,adaptation:2};
  answers[BUILDER_SERVICES[2].id]={relevance:'relevant',functionality:3,adaptation:3};
  const result=resultMetrics(answers);
  assert.equal(result.overall,4);
  assert.equal(result.highCount,2);
  assert.equal(result.relevantCount,3);
  assert.deepEqual(result.vector.slice(0,4),[2,4,6,0]);
});

test('builder compares a comprehensive deterministic scenario catalogue',()=>{
  assert.ok(BUILDER_SCENARIOS.length>=8);
  const scores=scenarioOverlaps(Array(21).fill(3));
  assert.equal(scores.length,BUILDER_SCENARIOS.length);
  assert.ok(scores.every(item=>item.score===50));
  assert.deepEqual(scores,scenarioOverlaps(Array(21).fill(3)));
});
