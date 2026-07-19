import test from 'node:test';
import assert from 'node:assert/strict';
import {PRIMARY_FIELDS} from '../../assets/js/config.js';
import {calculateFingerprintSimilarity,calculateRmsDistance,compareMatches,getLargestServiceDifferences,getPrimaryVector,getSharedLeadingServices,groupBestHistoricalMatchByCompany} from '../../assets/js/similarity.js';

const vector=value=>Array(21).fill(value);
test('RMS fingerprint similarity preserves the fixed 0–6 scale',()=>{const zero=vector(0),six=vector(6);assert.equal(calculateFingerprintSimilarity(zero,zero),100);assert.equal(calculateFingerprintSimilarity(zero,six),0);assert.equal(calculateFingerprintSimilarity(zero,six),calculateFingerprintSimilarity(six,zero));assert.equal(calculateRmsDistance(zero,six),6);assert.deepEqual(zero,vector(0))});
test('one changed dimension has the expected unrounded score',()=>{const a=vector(0),b=vector(0);b[0]=6;assert.equal(calculateRmsDistance(a,b),Math.sqrt(36/21));assert.equal(calculateFingerprintSimilarity(a,b),100*(1-Math.sqrt(36/21)/6))});
test('profile extraction follows the authoritative primary field order',()=>{const scores=Object.fromEntries(PRIMARY_FIELDS.map((field,index)=>[field,index]));assert.deepEqual([...getPrimaryVector(scores)],PRIMARY_FIELDS.map((_,index)=>index))});
test('shared leaders and largest differences are deterministic',()=>{const a=vector(0),b=vector(0);a[0]=a[1]=5;b[0]=b[1]=4;b[2]=6;assert.deepEqual(getSharedLeadingServices(a,b,2).map(item=>item.index),[0,2]);assert.deepEqual(getLargestServiceDifferences(a,b,2).map(item=>item.index),[2,0])});
test('historical grouping uses stable company key and keeps newer tied year',()=>{const rows=[{companyKey:'a',companyName:'Same',year:2020,similarity:90,distance:.6,maxDifference:1,ric:'A'},{companyKey:'a',companyName:'Same',year:2023,similarity:90,distance:.6,maxDifference:1,ric:'A'},{companyKey:'b',companyName:'Same',year:2022,similarity:91,distance:.5,maxDifference:1,ric:'B'}];const grouped=groupBestHistoricalMatchByCompany(rows);assert.deepEqual(grouped.map(item=>[item.companyKey,item.year]),[['b',2022],['a',2023]]);assert.ok(compareMatches(rows[2],rows[0])<0)});
