import {ALL_FIELDS,NAMES,PRIMARY_FIELDS} from '../config.js';
import {loadYear} from '../data-loader.js';
import {quantile,closestRecord} from '../percentiles.js';
import {radarChart} from '../charts.js?v=compact-scenario-radars-2';
import {comparisonYearFor,sanitizeError} from '../profile-utils.js';

export const SCENARIO_STAGES=[['early','Low preset pressure',.25],['escalation','Moderate preset pressure',.5],['severe','High preset pressure',.85],['extended','Highest preset pressure',1],['recovery','Reduced preset pressure',.6]].map(([id,label,factor])=>({id,label,factor}));
export const SCENARIO_DURATIONS={brief:{label:'Brief',secondary:.7,overall:.9},seasonal:{label:'Seasonal',secondary:1,overall:1},prolonged:{label:'Prolonged',secondary:1.2,overall:1}};
export const SCENARIO_PRESETS={
 drought:{name:'Prolonged drought and megafire',symbol:'DM',cause:['Persistent rainfall deficit and extreme heat','Water scarcity, vegetation stress, and fire','Pressure across water, climate, soil, and air services'],direct:['SWater_Supply','SRain_Fall_Pattern_Regulation','SWater_Flow_Regulation','SLocal_Climate_Regulation','SAir_Filtration'],secondary:['SSoil_and_Sediment_Retention','SSoil_Quality_Regulation','SPop_Habitat_Maintenance','SBiomass_Provisioning','SGlobal_Climate_Regulation']},
 flood:{name:'Coastal cyclone and compound flooding',symbol:'CF',cause:['Cyclone, storm surge, and intense rainfall','Coastal and inland water accumulation','Pressure across protective, water-regulation, and remediation services'],direct:['SStorm_Mitigation','SFlood_Control','SWater_Flow_Regulation','SSoil_and_Sediment_Retention','SWater_Purification'],secondary:['SDilution','SSolid_Waste_Remediation','SSoil_Quality_Regulation','SPop_Habitat_Maintenance','SLocal_Climate_Regulation']},
 agriculture:{name:'Agricultural ecosystem collapse',symbol:'AE',cause:['Pollinator decline, pest outbreak, habitat loss, and soil degradation','Reduced biological regulation and productive ecosystem functions','Pressure across biodiversity, soil, and provisioning services'],direct:['SPollination','SBiological_Control','SPop_Habitat_Maintenance','SBiomass_Provisioning','SSoil_Quality_Regulation'],secondary:['SGenetic_Material','SOther_Provisioning_Services','SWater_Purification','SSoil_and_Sediment_Retention','SWater_Supply']}
};
const EPSILON=1e-9;
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
function scenarioProfilePicker(state){const profile=state.profile,company=state.data.companies.records.find(item=>item.ric===profile.ric),years=company?.years||[profile.year];return `<div class="scenario-profile-picker"><label for="scenario-company">Company</label><div class="scenario-company-combobox"><input id="scenario-company" type="search" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="scenario-company-results" aria-autocomplete="list" placeholder="Search a company or identifier" value="${esc(profile.companyName||profile.ric)}"><div id="scenario-company-results" role="listbox" aria-label="Company matches"></div><p id="scenario-company-status" role="status" aria-live="polite"></p></div><label for="scenario-company-year">Year</label><select id="scenario-company-year">${years.map(year=>`<option value="${year}" ${Number(year)===Number(profile.year)?'selected':''}>${year}</option>`).join('')}</select></div>`}

export function resolvePresetPressures({presetId='drought',stageId='early',durationId='seasonal'}){const preset=SCENARIO_PRESETS[presetId]||SCENARIO_PRESETS.drought,stage=SCENARIO_STAGES.find(item=>item.id===stageId)||SCENARIO_STAGES[0],duration=SCENARIO_DURATIONS[durationId]||SCENARIO_DURATIONS.seasonal,pressures=Object.fromEntries(PRIMARY_FIELDS.map(field=>[field,0]));preset.direct.forEach(field=>pressures[field]=Math.min(1,stage.factor*duration.overall));preset.secondary.forEach(field=>pressures[field]=Math.min(1,stage.factor*.6*duration.secondary));return pressures}
export function enterCustomMode(resolvedPressures,field,value){return{mode:'custom',customPressures:{...resolvedPressures,[field]:Math.max(0,Math.min(1,Number(value)))}}}
export function scenarioResult(scores,pressures,presetId='drought'){const preset=SCENARIO_PRESETS[presetId]||SCENARIO_PRESETS.drought,fields=[...preset.direct,...preset.secondary],entries=fields.map(field=>{const score=Number(scores[field])||0,pressure=Number(pressures[field])||0,weight=preset.direct.includes(field)?1:.5;return{field,score,pressure,weight,value:score*pressure*weight,type:weight===1?'Directly pressured':'Secondarily pressured'}}).sort((a,b)=>b.value-a.value),total=entries.reduce((sum,item)=>sum+item.value,0),sumWeights=entries.reduce((sum,item)=>sum+item.weight,0),primaryTotal=PRIMARY_FIELDS.reduce((sum,field)=>sum+(Number(scores[field])||0),0),nonzero=entries.filter(item=>item.value>EPSILON),topTotal=nonzero.slice(0,3).reduce((sum,item)=>sum+item.value,0),topShare=total>EPSILON?topTotal/total:0;return{preset,pressures,entries,total,index:sumWeights?100*total/(6*sumWeights):0,share:primaryTotal?100*total/primaryTotal:0,zeroOverlap:total<=EPSILON,topShare,concentration:topShare>=.75?'Concentrated in one or two leading services':topShare>=.5?'Spread across several services':'Broad across the affected fingerprint'}}
function model(state){const s=state.scenario||{},presetId=SCENARIO_PRESETS[s.disaster]?s.disaster:null,stageId=SCENARIO_STAGES.some(item=>item.id===s.stage)?s.stage:'early',durationId='seasonal',mode=s.mode==='custom'?'custom':'preset',presetPressures=presetId?resolvePresetPressures({presetId,stageId,durationId}):Object.fromEntries(PRIMARY_FIELDS.map(field=>[field,0])),resolvedPressures=mode==='custom'&&s.customPressures?{...presetPressures,...s.customPressures}:presetPressures;return{presetId,stageId,durationId,mode,resolvedPressures}}
function ranking(result){if(result.zeroOverlap)return '<p class="zero-overlap">No contributing services.</p>';return `<ol class="pressure-ranking">${result.entries.filter(x=>x.value>EPSILON).slice(0,3).map(x=>`<li><span>${NAMES[x.field]}</span><strong>${x.value.toFixed(2)}</strong></li>`).join('')}</ol>`}
function metrics(result){return `<p class="scenario-metric-disclaimer">This page combines recorded dependence scores with user-selected hypothetical pressure values. The result is mathematical overlap only. It does not estimate event probability, ecosystem damage, vulnerability, downtime, revenue loss, or financial loss.</p><div class="stress-metrics"><article><span>Normalized overlap score</span><strong>${result.index.toFixed(0)}<small>/100</small></strong><p>Mathematical overlap on a 0–100 scale; not probability, damage, or loss</p></article><article><span>Share of recorded score included in this overlap</span><strong>${result.share.toFixed(1)}<small>%</small></strong><p>Based on the recorded 21-service score total</p></article><article><span>Dependence concentration</span><strong class="metric-words">${result.zeroOverlap?'No mathematical overlap':result.concentration}</strong><p>${result.zeroOverlap?'No nonzero contribution is available.':`Top three contribute ${(result.topShare*100).toFixed(0)}% of overlap`}</p></article></div>`}
function pressureRows(result){return result.entries.map(x=>`<div class="pressure-row"><div><strong>${NAMES[x.field]}</strong><small>${x.type} · weight ${x.weight.toFixed(1)}</small></div><div class="pressure-bar"><i style="width:${x.pressure*100}%"></i></div><output>${Math.round(x.pressure*100)}%</output></div>`).join('')}
function narration(result,current){if(result.zeroOverlap)return 'No mathematical overlap was found between this profile’s nonzero scores and the selected scenario inputs.';const top=result.entries.filter(x=>x.value>EPSILON).slice(0,3).map(x=>NAMES[x.field]).join(', '),mode=current.mode==='custom'?'custom pressure values':`${SCENARIO_STAGES.find(x=>x.id===current.stageId).label.toLowerCase()} and ${SCENARIO_DURATIONS[current.durationId].label.toLowerCase()} duration`;return `Using ${mode}, the largest mathematical overlap contributions are ${top}. The normalized overlap score is ${result.index.toFixed(0)} out of 100 and the included share is ${result.share.toFixed(1)}%. This is deterministic overlap, not actual damage, disruption, vulnerability, or loss.`}
function stageButtons(current){return SCENARIO_STAGES.map((item,index)=>`<button type="button" class="stage-step ${item.id===current.stageId&&current.mode==='preset'?'active':''}" data-stage="${item.id}" aria-pressed="${item.id===current.stageId&&current.mode==='preset'}" ${current.mode==='custom'?'disabled':''}><span>${index+1}</span>${item.label}</button>`).join('')}
function advanced(result){return `<details class="advanced-scenario"><summary>Customize hypothetical service pressures</summary><p>Changing one value copies the complete current preset vector, changes only that service, and switches to custom mode.</p><div class="advanced-grid">${result.entries.map(x=>`<label>${NAMES[x.field]}<span>${x.type}</span><input type="range" min="0" max="100" step="5" value="${Math.round(x.pressure*100)}" data-custom-pressure="${x.field}"><output>${Math.round(x.pressure*100)}%</output></label>`).join('')}</div><button class="button small" type="button" data-return-preset ${result.mode==='preset'?'hidden':''}>Return to preset values</button></details>`}

export function renderScenarios(state){const current=model(state),result={...scenarioResult(state.profile.scores,current.resolvedPressures,current.presetId),mode:current.mode},year=comparisonYearFor(state.profile,state.data.summary),profileYear=state.profile.source==='user'?'Custom profile':state.profile.year;return `<article class="page disaster-page"><header class="disaster-head"><div><span class="route-kicker technical-label">Deterministic educational inputs</span><h1 id="scenario-title" tabindex="-1">Hypothetical scenario overlap</h1><p>See how user-selected pressure values mathematically overlap with a recorded or user-created 21-service dependence profile.</p></div><div class="selected-record"><span>Active profile</span><strong>${state.profile.companyName||state.profile.ric}</strong><small>${profileYear} · comparison year ${year}</small></div></header><div class="disaster-warning"><strong>Mathematical overlap—not a forecast.</strong> Every output uses one resolved pressure vector and the unchanged profile scores.</div><section class="scenario-setup"><div class="section-heading"><span>01</span><div><h2>Choose a hypothetical pressure pattern</h2><p>Educational presets are not calibrated disaster models.</p></div></div><div class="disaster-cards">${Object.entries(SCENARIO_PRESETS).map(([id,preset])=>`<button type="button" data-disaster="${id}" class="disaster-card ${id===current.presetId?'active':''}" aria-pressed="${id===current.presetId}"><span class="disaster-symbol">${preset.symbol}</span><strong>${preset.name}</strong><small>${preset.direct.length} direct · ${preset.secondary.length} secondary services</small></button>`).join('')}</div><div class="scenario-controls"><label>Hypothetical disruption duration<select id="scenario-duration" ${current.mode==='custom'?'disabled':''}>${Object.entries(SCENARIO_DURATIONS).map(([id,item])=>`<option value="${id}" ${id===current.durationId?'selected':''}>${item.label}</option>`).join('')}</select></label><p id="scenario-mode-copy"><b>${current.mode==='custom'?'Custom pressure values':SCENARIO_STAGES.find(x=>x.id===current.stageId).label}</b>${current.mode==='custom'?' replace the preset stage and duration calculation.':' · Recorded dependence × hypothetical service pressure = mathematical overlap.'}</p></div></section><section class="simulation-grid"><div class="simulation-main"><div class="simulation-title"><div><span class="technical-label">Live fingerprint</span><h2>${result.preset.name}</h2></div><div class="legend"><span class="baseline">Recorded profile</span><span class="pressure">Hypothetical input</span><span class="interaction">Overlap</span></div></div><div id="disaster-radar" class="disaster-radar" role="img" aria-describedby="scenario-chart-summary"></div><p id="scenario-chart-summary" class="chart-summary">The chart overlays the unchanged 21-service profile, the resolved hypothetical pressure vector, and their mathematical interaction.</p><strong class="selected-stage-mobile">${current.mode==='custom'?'Custom pressure values':SCENARIO_STAGES.find(x=>x.id===current.stageId).label}</strong><div class="stage-timeline" aria-label="Preset pressure stage">${stageButtons(current)}</div></div><aside class="simulation-panel"><span class="technical-label">${current.mode==='custom'?'Custom mode':'Preset mode'}</span><h2>${current.mode==='custom'?'Custom pressure values':SCENARIO_STAGES.find(x=>x.id===current.stageId).label}</h2>${metrics(result)}<div class="largest-contributions"><h3>${result.zeroOverlap?'Overlap contributions':'Largest overlap contributions'}</h3>${ranking(result)}</div><p class="narration">${narration(result,current)}</p></aside></section><section class="scenario-detail"><div class="section-heading"><span>02</span><div><h2>How the hypothetical input propagates</h2><p>Direct dimensions use weight 1.0; secondary dimensions use 0.5. These are explicit educational assumptions.</p></div></div><div class="detail-grid"><div class="pathway-card"><h3>Cause-and-dependence pathway</h3><div class="pathway">${[...result.preset.cause,'Fingerprint interaction'].map((text,index)=>`<div class="pathway-node ${index===result.preset.cause.length?'final':''}">${text}</div>`).join('<span class="pathway-arrow" aria-hidden="true">↓</span>')}</div></div><div class="pressure-card"><h3>Hypothetical input by ecosystem service</h3><div id="pressure-rows">${pressureRows(result)}</div></div></div>${advanced(result)}</section><section class="comparison-section"><div class="section-heading"><span>03</span><div><h2>Same scenario, different fingerprints</h2><p>Scenario comparison: recorded profiles from ${year}. Numeric results below are the accessible source of truth.</p></div></div><div id="stress-comparison" class="stress-comparison" role="status" aria-busy="true">Loading scenario comparison…</div><div id="stress-comparison-table" class="table-scroll"></div></section></article>`}

function startFireCanvas(page){
  const canvas=document.createElement('canvas');
  canvas.className='scenario-atmosphere-canvas scenario-fire-canvas';
  canvas.setAttribute('aria-hidden','true');
  page.prepend(canvas);
  const ctx=canvas.getContext('2d',{alpha:true}),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fireCanvas=document.createElement('canvas'),fireCtx=fireCanvas.getContext('2d',{alpha:true});
  const noiseLut=Float32Array.from({length:8192},()=>Math.random());
  let width=0,height=0,dpr=1,fireWidth=0,fireHeight=0,fireCssHeight=0,heat,nextHeat,fireImage,flowField,sourcePhase,sourceSpeed,sourceStrength,sourceBandSize=18,noiseCursor=0,embers=[],smoke=[],time=0;
  const randomHeat=()=>210+Math.random()*45;
  const resetFire=()=>{
    fireCssHeight=Math.min(460,Math.max(260,height*.48));
    fireWidth=Math.max(420,Math.ceil(width/1.3));
    fireHeight=Math.max(230,Math.ceil(fireCssHeight/1.3));
    fireCanvas.width=fireWidth;fireCanvas.height=fireHeight;
    heat=new Float32Array(fireWidth*fireHeight);nextHeat=new Float32Array(heat.length);
    flowField=new Float32Array(heat.length);
    const offsetA=Math.random()*12,offsetB=Math.random()*12;
    for(let y=0;y<fireHeight;y++)for(let x=0;x<fireWidth;x++){
      const broad=Math.sin(x*.031+Math.sin(y*.046+offsetA)*1.85);
      const cross=Math.cos(y*.039+Math.sin(x*.024+offsetB)*1.55);
      flowField[y*fireWidth+x]=(broad+cross)*.5;
    }
    const sourceBands=Math.ceil(fireWidth/sourceBandSize)+2;
    sourcePhase=Float32Array.from({length:sourceBands},()=>Math.random()*Math.PI*2);
    sourceSpeed=Float32Array.from({length:sourceBands},()=>.62+Math.random()*.9);
    sourceStrength=Float32Array.from({length:sourceBands},()=>.72+Math.random()*.28);
    fireImage=fireCtx.createImageData(fireWidth,fireHeight);
  };
  const advanceFire=()=>{
    const bottom=fireHeight-1;
    noiseCursor=(noiseCursor+977)&8191;
    for(let x=0;x<fireWidth;x++){
      const band=x/sourceBandSize,leftBand=Math.floor(band),mix=band-leftBand;
      const leftPulse=.5+.5*Math.sin(time*.00115*sourceSpeed[leftBand]+sourcePhase[leftBand]);
      const rightPulse=.5+.5*Math.sin(time*.00115*sourceSpeed[leftBand+1]+sourcePhase[leftBand+1]);
      const localPulse=leftPulse*(1-mix)+rightPulse*mix;
      const localStrength=sourceStrength[leftBand]*(1-mix)+sourceStrength[leftBand+1]*mix;
      const wave=.68+localPulse*.3*localStrength,value=randomHeat()*wave;
      nextHeat[bottom*fireWidth+x]=value;
      nextHeat[(bottom-1)*fireWidth+x]=value*(.9+Math.random()*.1);
    }
    for(let y=0;y<bottom-1;y++)for(let x=0;x<fireWidth;x++){
      const index=y*fireWidth+x,below=(y+1)*fireWidth+x,below2=Math.min(bottom,y+2)*fireWidth+x;
      const left=(y+1)*fireWidth+(x?x-1:fireWidth-1),right=(y+1)*fireWidth+(x+1<fireWidth?x+1:0);
      const localFlow=flowField[index],pulse=Math.sin(time*.00074+localFlow*4.2+y*.013)*.09;
      const leftWeight=1+localFlow*.16+pulse,rightWeight=1-localFlow*.16-pulse;
      const turbulence=Math.sin(time*.0013+localFlow*5.7+x*.009-y*.017)*1.15;
      nextHeat[index]=Math.max(0,(heat[below]*1.74+heat[below2]*1.32+heat[left]*leftWeight+heat[right]*rightWeight)/5.08-1.08-noiseLut[(index+noiseCursor)&8191]*1.7+turbulence);
    }
    [heat,nextHeat]=[nextHeat,heat];
  };
  const renderFireTexture=()=>{
    const pixels=fireImage.data;
    for(let i=0;i<heat.length;i++){
      const n=Math.min(1,Math.max(0,heat[i]/255)),p=i*4;
      let r,g,b;
      if(n<.22){const t=n/.22;r=115+105*t;g=12+20*t;b=4}
      else if(n<.56){const t=(n-.22)/.34;r=220+35*t;g=32+104*t;b=4+5*t}
      else if(n<.82){const t=(n-.56)/.26;r=255;g=136+82*t;b=9+42*t}
      else{const t=(n-.82)/.18;r=255;g=218+32*t;b=51+148*t}
      pixels[p]=r;pixels[p+1]=g;pixels[p+2]=b;pixels[p+3]=Math.pow(n,1.38)*224;
    }
    fireCtx.putImageData(fireImage,0,0);
  };
  const ember=initial=>({x:Math.random()*width,y:initial?height*(.4+Math.random()*.6):height+8,vx:(Math.random()-.5)*.46,vy:-.42-Math.random()*1.45,life:.48+Math.random()*.52,size:.48+Math.random()*1.32,heat:.28+Math.random()*.72,hasTrail:Math.random()>.7,twinkle:Math.random()*Math.PI*2});
  const puff=initial=>({x:Math.random()*width,y:initial?height*(.28+Math.random()*.68):height-fireCssHeight*.15,r:52+Math.random()*120,life:initial?.22+Math.random()*.64:.78+Math.random()*.18,vx:(Math.random()-.5)*.17,vy:-.055-Math.random()*.15,tone:52+Math.random()*32,curl:Math.random()*Math.PI*2});
  const seed=()=>{
    embers=Array.from({length:Math.max(42,Math.round(width/25))},()=>ember(true));
    smoke=Array.from({length:Math.max(28,Math.round(width/38))},()=>puff(true));
    for(let index=0;index<70;index++){time+=16;advanceFire()}
  };
  const resize=()=>{const viewportWidth=innerWidth,overscan=Math.max(80,Math.ceil(viewportWidth*.08));width=viewportWidth+overscan*2;height=Math.max(420,innerHeight-110);dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);canvas.style.left=`-${overscan}px`;canvas.style.right='auto';canvas.style.width=`${width}px`;canvas.style.height=`${height}px`;ctx.setTransform(dpr,0,0,dpr,0,0);resetFire()};
  let last=performance.now();
  const frame=now=>{
    if(!canvas.isConnected){removeEventListener('resize',onResize);return}
    const dt=Math.min(34,now-last);last=now;time=now;ctx.clearRect(0,0,width,height);
    ctx.globalCompositeOperation='source-over';
    smoke.forEach((p,index)=>{p.curl+=.00032*dt;p.x+=(p.vx+Math.sin(p.curl)*.085)*dt;p.y+=p.vy*dt;p.life-=.00017*dt;p.r+=.009*dt;const alpha=Math.max(0,p.life),g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);g.addColorStop(0,`rgba(${p.tone},${p.tone-3},${p.tone-1},${alpha*.13})`);g.addColorStop(.45,`rgba(105,100,97,${alpha*.075})`);g.addColorStop(1,'rgba(132,127,123,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(p.x,p.y,p.r,p.r*.61,Math.sin(p.curl)*.24,0,Math.PI*2);ctx.fill();if(p.life<=0||p.y<-p.r)smoke[index]=puff(false)});
    advanceFire();renderFireTexture();
    const glow=ctx.createLinearGradient(0,height-fireCssHeight*.42,0,height);glow.addColorStop(0,'rgba(255,104,22,0)');glow.addColorStop(.72,'rgba(255,90,12,.035)');glow.addColorStop(1,'rgba(255,139,30,.15)');ctx.fillStyle=glow;ctx.fillRect(0,height-fireCssHeight*.42,width,fireCssHeight*.42);
    ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.67;ctx.filter='blur(.72px) saturate(1.22)';ctx.drawImage(fireCanvas,0,height-fireCssHeight,width,fireCssHeight+6);ctx.globalAlpha=.48;ctx.filter='blur(.08px) saturate(1.34) contrast(1.06)';ctx.drawImage(fireCanvas,0,height-fireCssHeight,width,fireCssHeight+4);ctx.restore();
    ctx.globalCompositeOperation='lighter';
    embers.forEach((p,index)=>{p.twinkle+=.0037*dt;p.x+=p.vx*dt+Math.sin(p.twinkle)*.021*dt;p.y+=p.vy*dt;p.life-=.00086*dt;const alpha=Math.max(0,p.life),sparkle=.48+.52*Math.max(0,Math.sin(p.twinkle*2.35)),angle=Math.atan2(p.vy,p.vx)+Math.PI*.5;if(p.hasTrail){const trailLength=2.5+Math.abs(p.vy)*3.2,tailX=p.x-p.vx*trailLength,tailY=p.y-p.vy*trailLength,trail=ctx.createLinearGradient(p.x,p.y,tailX,tailY);trail.addColorStop(0,`rgba(255,166,49,${alpha*sparkle*.36})`);trail.addColorStop(1,'rgba(215,69,18,0)');ctx.strokeStyle=trail;ctx.lineWidth=.35+p.size*.22;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(tailX,tailY);ctx.stroke()}const glowRadius=2.1+p.size*(1.15+p.heat*.55),glow=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,glowRadius);glow.addColorStop(0,`rgba(255,153,38,${alpha*sparkle*.34})`);glow.addColorStop(1,'rgba(255,83,16,0)');ctx.fillStyle=glow;ctx.shadowBlur=0;ctx.beginPath();ctx.arc(p.x,p.y,glowRadius,0,Math.PI*2);ctx.fill();ctx.save();ctx.translate(p.x,p.y);ctx.rotate(angle);ctx.fillStyle=p.heat>.84?`rgba(255,226,139,${alpha*sparkle})`:`rgba(255,${Math.round(94+p.heat*88)},${Math.round(16+p.heat*26)},${alpha*sparkle*.94})`;ctx.beginPath();ctx.ellipse(0,0,p.size*.58,p.size*(.88+p.heat*.3),0,0,Math.PI*2);ctx.fill();ctx.restore();if(p.life<=0||p.y<0)embers[index]=ember(false)});ctx.shadowBlur=0;ctx.globalCompositeOperation='source-over';
    if(!reduced)requestAnimationFrame(frame)
  };
  const onResize=()=>{resize();seed()};
  resize();seed();addEventListener('resize',onResize,{passive:true});
  requestAnimationFrame(()=>{canvas.classList.add('is-visible');frame(performance.now())})
}

function startFloodCanvas(page){
  const canvas=document.createElement('canvas');
  canvas.className='scenario-atmosphere-canvas scenario-flood-canvas';
  canvas.setAttribute('aria-hidden','true');page.prepend(canvas);
  const ctx=canvas.getContext('2d',{alpha:true}),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width=0,height=0,dpr=1,rain=[],ripples=[],mist=[];
  const drop=initial=>({x:Math.random()*(width+180)-90,y:initial?Math.random()*height:-40-Math.random()*height*.3,length:19+Math.random()*43,speed:.72+Math.random()*1.5,drift:.05+Math.random()*.11,alpha:.29+Math.random()*.38,width:.72+Math.random()*1.18});
  const ripple=(x=Math.random()*width)=>({x,y:height*(.8+Math.random()*.18),radius:2+Math.random()*8,life:.45+Math.random()*.5,speed:.025+Math.random()*.042});
  const cloud=initial=>({x:Math.random()*width,y:initial?height*(.12+Math.random()*.66):height*(.52+Math.random()*.24),r:70+Math.random()*145,life:initial?.3+Math.random()*.55:.75+Math.random()*.2,vx:(Math.random()-.5)*.045,vy:-.012-Math.random()*.035});
  const seed=()=>{rain=Array.from({length:Math.max(175,Math.round(width/3.7))},()=>drop(true));ripples=Array.from({length:Math.max(20,Math.round(width/52))},()=>ripple());mist=Array.from({length:Math.max(16,Math.round(width/68))},()=>cloud(true))};
  const resize=()=>{width=innerWidth;height=Math.max(420,innerHeight-110);dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);canvas.style.width=`${width}px`;canvas.style.height=`${height}px`;ctx.setTransform(dpr,0,0,dpr,0,0)};
  let last=performance.now(),rippleCursor=0;
  const frame=now=>{
    if(!canvas.isConnected){removeEventListener('resize',onResize);return}
    const dt=Math.min(34,now-last);last=now;ctx.clearRect(0,0,width,height);
    const wash=ctx.createLinearGradient(0,height*.45,0,height);wash.addColorStop(0,'rgba(68,158,210,0)');wash.addColorStop(.64,'rgba(71,157,207,.035)');wash.addColorStop(1,'rgba(32,121,181,.13)');ctx.fillStyle=wash;ctx.fillRect(0,height*.4,width,height*.6);
    mist.forEach((p,index)=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=.00008*dt;p.r+=.004*dt;const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);g.addColorStop(0,`rgba(110,164,192,${Math.max(0,p.life)*.06})`);g.addColorStop(1,'rgba(160,202,222,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(p.x,p.y,p.r,p.r*.38,0,0,Math.PI*2);ctx.fill();if(p.life<=0||p.y<-p.r)mist[index]=cloud(false)});
    for(let layer=0;layer<5;layer++){
      const baseY=height-(22+layer*35),amplitude=3.5+layer*1.8,direction=layer%2?1:-1;
      ctx.beginPath();for(let x=-20;x<=width+20;x+=12){const y=baseY+Math.sin(x*.012+now*.00042*direction*(layer+1))*amplitude+Math.sin(x*.027-now*.00021*(layer+2))*2.2;x===-20?ctx.moveTo(x,y):ctx.lineTo(x,y)}
      ctx.strokeStyle=`rgba(25,111,173,${.22-layer*.019})`;ctx.lineWidth=1.25+layer*.3;ctx.stroke();
    }
    ctx.lineCap='round';rain.forEach((p,index)=>{p.x+=p.drift*dt;p.y+=p.speed*dt;const rainGradient=ctx.createLinearGradient(p.x,p.y,p.x-p.length*.12,p.y-p.length);rainGradient.addColorStop(0,`rgba(20,104,166,${p.alpha})`);rainGradient.addColorStop(.72,`rgba(92,177,221,${p.alpha*.68})`);rainGradient.addColorStop(1,'rgba(151,211,239,0)');ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.length*.12,p.y-p.length);ctx.strokeStyle=rainGradient;ctx.lineWidth=p.width;ctx.stroke();if(p.y-p.length>height){ripples[rippleCursor%ripples.length]=ripple(p.x);rippleCursor++;rain[index]=drop(false)}});
    ripples.forEach((p,index)=>{p.radius+=p.speed*dt;p.life-=.00135*dt;ctx.beginPath();ctx.ellipse(p.x,p.y,p.radius*2.2,p.radius*.48,0,0,Math.PI*2);ctx.strokeStyle=`rgba(24,111,169,${Math.max(0,p.life)*.34})`;ctx.lineWidth=1;ctx.stroke();if(p.life<=0)ripples[index]=ripple()});
    if(!reduced)requestAnimationFrame(frame)
  };
  const onResize=()=>{resize();seed()};resize();seed();addEventListener('resize',onResize,{passive:true});requestAnimationFrame(()=>{canvas.classList.add('is-visible');frame(performance.now())})
}

function startAgricultureCanvas(page){
  const canvas=document.createElement('canvas');
  canvas.className='scenario-atmosphere-canvas scenario-agriculture-canvas';
  canvas.setAttribute('aria-hidden','true');page.prepend(canvas);
  const ctx=canvas.getContext('2d',{alpha:true}),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const leafColors=['#9a622a','#b77b32','#7f762f','#ba5f2f','#68662b','#c28d46'];
  let width=0,height=0,dpr=1,leaves=[],motes=[],dust=[],stems=[],cracks=[];
  const leaf=initial=>({x:Math.random()*width,y:initial?Math.random()*height:-30-Math.random()*160,size:7+Math.random()*15,vx:(Math.random()-.5)*.055,vy:.018+Math.random()*.052,angle:Math.random()*Math.PI*2,spin:(Math.random()-.5)*.0018,sway:Math.random()*Math.PI*2,color:leafColors[Math.floor(Math.random()*leafColors.length)],alpha:.22+Math.random()*.34});
  const mote=initial=>({x:Math.random()*width,y:initial?Math.random()*height:height+10,r:.85+Math.random()*2.15,vx:(Math.random()-.5)*.033,vy:-.01-Math.random()*.034,alpha:.18+Math.random()*.27,phase:Math.random()*Math.PI*2});
  const dustPuff=initial=>({x:Math.random()*width,y:initial?height*(.55+Math.random()*.45):height+45,r:55+Math.random()*135,life:initial?.2+Math.random()*.62:.72+Math.random()*.22,vx:(Math.random()-.5)*.04,vy:-.012-Math.random()*.04,tone:145+Math.random()*35});
  const seed=()=>{leaves=Array.from({length:Math.max(24,Math.round(width/38))},()=>leaf(true));motes=Array.from({length:Math.max(95,Math.round(width/8.5))},()=>mote(true));dust=Array.from({length:Math.max(20,Math.round(width/58))},()=>dustPuff(true));const stemCount=Math.max(17,Math.round(width/62));stems=Array.from({length:stemCount},(_,index)=>({x:(index+.25+Math.random()*.5)*width/stemCount,h:78+Math.random()*155,lean:(Math.random()-.5)*30,phase:Math.random()*Math.PI*2}));cracks=Array.from({length:Math.max(14,Math.round(width/72))},()=>({x:Math.random()*width,y:height*(.82+Math.random()*.17),length:24+Math.random()*62,angle:-.35+Math.random()*.7,branches:2+Math.floor(Math.random()*3)}))};
  const resize=()=>{width=innerWidth;height=Math.max(420,innerHeight-110);dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);canvas.style.width=`${width}px`;canvas.style.height=`${height}px`;ctx.setTransform(dpr,0,0,dpr,0,0)};
  const drawLeaf=p=>{ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.globalAlpha=p.alpha;ctx.fillStyle=p.color;ctx.strokeStyle='rgba(78,56,24,.42)';ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(-p.size,0);ctx.bezierCurveTo(-p.size*.35,-p.size*.56,p.size*.6,-p.size*.42,p.size,0);ctx.bezierCurveTo(p.size*.45,p.size*.48,-p.size*.45,p.size*.46,-p.size,0);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-p.size*.72,0);ctx.lineTo(p.size*.72,0);ctx.stroke();ctx.restore()};
  let last=performance.now();
  const frame=now=>{
    if(!canvas.isConnected){removeEventListener('resize',onResize);return}
    const dt=Math.min(34,now-last);last=now;ctx.clearRect(0,0,width,height);
    const ground=ctx.createLinearGradient(0,height*.58,0,height);ground.addColorStop(0,'rgba(184,145,70,0)');ground.addColorStop(.72,'rgba(180,137,62,.035)');ground.addColorStop(1,'rgba(139,94,38,.12)');ctx.fillStyle=ground;ctx.fillRect(0,height*.55,width,height*.45);
    dust.forEach((p,index)=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=.0001*dt;p.r+=.007*dt;const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);g.addColorStop(0,`rgba(${p.tone},${p.tone-24},${p.tone-57},${Math.max(0,p.life)*.17})`);g.addColorStop(.5,`rgba(164,126,71,${Math.max(0,p.life)*.085})`);g.addColorStop(1,'rgba(175,143,91,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(p.x,p.y,p.r,p.r*.46,0,0,Math.PI*2);ctx.fill();if(p.life<=0||p.y<-p.r)dust[index]=dustPuff(false)});
    cracks.forEach(p=>{const endX=p.x+Math.cos(p.angle)*p.length,endY=p.y+Math.sin(p.angle)*p.length;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(endX,endY);for(let branch=1;branch<=p.branches;branch++){const ratio=branch/(p.branches+1),bx=p.x+(endX-p.x)*ratio,by=p.y+(endY-p.y)*ratio,side=branch%2?1:-1;ctx.moveTo(bx,by);ctx.lineTo(bx+Math.cos(p.angle+side*.85)*p.length*.22,by+Math.sin(p.angle+side*.85)*p.length*.22)}ctx.strokeStyle='rgba(91,61,28,.25)';ctx.lineWidth=.9;ctx.stroke()});
    stems.forEach((p,index)=>{const sway=Math.sin(now*.00032+p.phase)*4.8,base=height+8,topX=p.x+p.lean+sway,topY=height-p.h;ctx.beginPath();ctx.moveTo(p.x,base);ctx.quadraticCurveTo(p.x+p.lean*.45+sway,base-p.h*.52,topX,topY);ctx.strokeStyle='rgba(93,65,29,.39)';ctx.lineWidth=1.55;ctx.stroke();ctx.beginPath();ctx.moveTo(p.x+p.lean*.58+sway*.6,base-p.h*.6);ctx.lineTo(p.x+p.lean*.8+10+(index%2?-8:8),base-p.h*.72);ctx.moveTo(p.x+p.lean*.72+sway*.8,base-p.h*.76);ctx.lineTo(p.x+p.lean*.92-9,base-p.h*.85);ctx.stroke();ctx.fillStyle='rgba(105,72,30,.34)';ctx.beginPath();ctx.arc(topX,topY,2.2+index%3,0,Math.PI*2);ctx.fill()});
    motes.forEach((p,index)=>{p.phase+=.0012*dt;p.x+=(p.vx+Math.sin(p.phase)*.018)*dt;p.y+=p.vy*dt;ctx.fillStyle=`rgba(139,102,44,${p.alpha})`;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();if(p.y<-8||p.x<-10||p.x>width+10)motes[index]=mote(false)});
    leaves.forEach((p,index)=>{p.sway+=.0011*dt;p.x+=(p.vx+Math.sin(p.sway)*.055)*dt;p.y+=p.vy*dt;p.angle+=p.spin*dt;drawLeaf(p);if(p.y>height+35||p.x<-40||p.x>width+40)leaves[index]=leaf(false)});
    if(!reduced)requestAnimationFrame(frame)
  };
  const onResize=()=>{resize();seed()};resize();seed();addEventListener('resize',onResize,{passive:true});requestAnimationFrame(()=>{canvas.classList.add('is-visible');frame(performance.now())})
}

export function bindScenarios(root,state,rerender){
  let current=model(state);
  const page=root.querySelector('.disaster-page'),fireActive=current.presetId==='drought',floodActive=current.presetId==='flood',agricultureActive=current.presetId==='agriculture';
  page.classList.toggle('awaiting-scenario',!current.presetId);
  root.querySelector('.disaster-warning')?.remove();
  const setupHeading=root.querySelector('.scenario-setup .section-heading h2');if(setupHeading)setupHeading.textContent='Choose a hypothetical disaster scenario';
  root.querySelector('.scenario-setup .section-heading p')?.remove();
  const selectedRecord=root.querySelector('.selected-record');if(selectedRecord)selectedRecord.outerHTML=scenarioProfilePicker(state);
  const legend=root.querySelector('.simulation-title .legend');if(legend)legend.innerHTML='<span class="baseline">Company’s recorded dependence</span><span class="pressure">Scenario pressure on each service</span><span class="interaction">Dependence–pressure overlap</span>';
  page.classList.toggle('fire-background',fireActive);
  page.classList.toggle('flood-background',floodActive);
  page.classList.toggle('agriculture-background',agricultureActive);
  document.body.classList.toggle('scenario-fire-background',fireActive);
  document.body.classList.toggle('scenario-flood-background',floodActive);
  document.body.classList.toggle('scenario-agriculture-background',agricultureActive);
  if(fireActive)startFireCanvas(page);
  if(floodActive)startFloodCanvas(page);
  if(agricultureActive)startAgricultureCanvas(page);
  const updateState=patch=>{state.scenario={...state.scenario,...patch};rerender()};
  root.querySelectorAll('[data-disaster]').forEach(button=>button.addEventListener('click',()=>updateState({disaster:current.presetId===button.dataset.disaster?null:button.dataset.disaster,mode:'preset',customPressures:null})));
  bindScenarioCompanyPicker(root,state,rerender);
  if(!current.presetId)return;
  root.querySelector('#scenario-duration')?.addEventListener('change',event=>updateState({duration:event.target.value,mode:'preset',customPressures:null}));
  root.querySelectorAll('[data-stage]').forEach(button=>button.addEventListener('click',()=>updateState({stage:button.dataset.stage,mode:'preset',customPressures:null})));
  root.querySelectorAll('[data-custom-pressure]').forEach(input=>input.addEventListener('input',event=>{const transition=enterCustomMode(current.resolvedPressures,event.target.dataset.customPressure,Number(event.target.value)/100);updateState(transition)}));
  root.querySelector('[data-return-preset]')?.addEventListener('click',()=>updateState({mode:'preset',customPressures:null}));
  const result=scenarioResult(state.profile.scores,current.resolvedPressures,current.presetId);
  drawMain(root,result,state.profile.scores);
  loadComparisons(root,state,current);
}
function bindScenarioCompanyPicker(root,state,rerender){const input=root.querySelector('#scenario-company'),results=root.querySelector('#scenario-company-results'),status=root.querySelector('#scenario-company-status'),yearSelect=root.querySelector('#scenario-company-year');if(!input||!results||!yearSelect)return;let matches=[],active=-1,shown=80;const close=()=>{results.innerHTML='';input.setAttribute('aria-expanded','false');active=-1};const paint=()=>{results.innerHTML=matches.slice(0,shown).map((company,index)=>`<button type="button" role="option" aria-selected="${index===active}" data-company="${esc(company.ric)}"><b>${esc(company.companyName||company.ric)}</b><small>${esc(company.ric)}</small></button>`).join('');input.setAttribute('aria-expanded',String(matches.length>0))};const search=()=>{const query=input.value.trim().toLowerCase();matches=state.data.companies.records.filter(company=>!query||[company.companyName,company.ric,company.gvkey,company.isin,company.label].filter(Boolean).some(value=>String(value).toLowerCase().includes(query)));shown=80;active=-1;status.textContent=query&&!matches.length?'No matching company found.':'';paint()};const loadExact=async(ric,year)=>{const data=await loadYear(Number(year)),row=data.meta.records.findIndex(record=>record.ric===ric);if(row<0)return;const record=data.meta.records[row];state.profile={ric:record.ric,gvkey:record.gvkey,year:record.year,isin:record.isin,companyName:record.companyName||ric,NatureDepHigh:record.NatureDepHigh,NatureDepOverall:record.NatureDepOverall,scores:Object.fromEntries(ALL_FIELDS.map((field,index)=>[field,data.matrix[row*25+index]]))};rerender()};const choose=company=>{close();loadExact(company.ric,Math.max(...company.years))};input.addEventListener('focus',()=>{input.value='';search()});input.addEventListener('input',search);input.addEventListener('keydown',event=>{if(event.key==='Escape'){close();return}if((event.key==='ArrowDown'||event.key==='ArrowUp')&&matches.length){event.preventDefault();active=(active+(event.key==='ArrowDown'?1:matches.length-1))%matches.length;paint()}if(event.key==='Enter'&&active>=0){event.preventDefault();choose(matches[active])}});results.addEventListener('click',event=>{const option=event.target.closest('[data-company]');if(!option)return;const company=state.data.companies.records.find(item=>item.ric===option.dataset.company);if(company)choose(company)});results.addEventListener('scroll',()=>{if(results.scrollTop+results.clientHeight>=results.scrollHeight-20&&shown<matches.length){shown+=80;paint()}});root.addEventListener('click',event=>{if(!event.target.closest('.scenario-company-combobox'))close()});yearSelect.addEventListener('change',event=>loadExact(state.profile.ric,event.target.value))}
let previousScenarioBars=null;
function drawMain(root,result,scores){
  const host=root.querySelector('#disaster-radar'),recorded=PRIMARY_FIELDS.map(field=>Number(scores[field])||0),pressure=PRIMARY_FIELDS.map(field=>6*(result.pressures[field]||0)),interaction=PRIMARY_FIELDS.map(field=>(Number(scores[field])||0)*(result.pressures[field]||0)*(result.preset.direct.includes(field)?1:.5)),entryByField=new Map(result.entries.map(entry=>[entry.field,entry])),start=previousScenarioBars||{recorded:recorded.map(()=>0),pressure:pressure.map(()=>0),interaction:interaction.map(()=>0)};
  const percent=value=>`${Math.max(0,Math.min(100,value/6*100)).toFixed(3)}%`;
  host.className='scenario-skyline';
  host.setAttribute('role','group');
  host.setAttribute('aria-label','Twenty-one service scenario interaction skyline on a fixed zero to six scale');
  host.innerHTML=`<div class="scenario-skyline-scroll"><div class="scenario-skyline-chart"><span class="skyline-gridline" style="--level:100%"></span><span class="skyline-gridline" style="--level:69.09%"></span><span class="skyline-gridline" style="--level:38.18%"></span><span class="skyline-gridline baseline" style="--level:7.27%"></span><span class="skyline-scale" style="--level:100%">6</span><span class="skyline-scale" style="--level:69.09%">4</span><span class="skyline-scale" style="--level:38.18%">2</span><span class="skyline-scale" style="--level:7.27%">0</span><div class="scenario-skyline-bars">${PRIMARY_FIELDS.map((field,index)=>{const entry=entryByField.get(field),kind=entry?(entry.weight===1?'direct':'secondary'):'unaffected',label=NAMES[field];return `<button type="button" class="scenario-skyline-bar ${kind}" data-skyline-index="${index}" aria-label="${label}. Recorded dependence ${recorded[index].toFixed(2)} out of 6. Hypothetical pressure ${Math.round((result.pressures[field]||0)*100)} percent. Mathematical overlap ${interaction[index].toFixed(2)}." aria-pressed="false" title="${label}"><span class="skyline-layer recorded" style="height:${percent(start.recorded[index]||0)}" aria-hidden="true"></span><span class="skyline-layer pressure ${kind}" style="height:${percent(start.pressure[index]||0)}" aria-hidden="true"></span><span class="skyline-layer interaction" style="height:${percent(start.interaction[index]||0)}" aria-hidden="true"></span><small>${index+1}</small></button>`}).join('')}</div></div></div><div id="scenario-skyline-detail" class="scenario-skyline-detail" aria-live="polite"></div>`;
  const buttons=[...host.querySelectorAll('[data-skyline-index]')],detail=host.querySelector('#scenario-skyline-detail');
  let selectedIndex=interaction.reduce((best,value,index)=>value>interaction[best]?index:best,0);
  const showDetail=index=>{const field=PRIMARY_FIELDS[index],entry=entryByField.get(field),kind=entry?(entry.weight===1?'Directly pressured':'Secondarily pressured'):'No scenario pressure applied';buttons.forEach((button,buttonIndex)=>{const selected=buttonIndex===index;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected))});detail.innerHTML=`<div><span>Service ${index+1}</span><strong>${NAMES[field]}</strong><small>${kind}</small></div><dl><div><dt>Company score</dt><dd>${recorded[index].toFixed(2)} / 6</dd></div><div><dt>Scenario pressure</dt><dd>${Math.round((result.pressures[field]||0)*100)}%</dd></div><div><dt>Dependence–pressure overlap</dt><dd>${interaction[index].toFixed(2)}</dd></div></dl>`};
  buttons.forEach((button,index)=>{button.addEventListener('click',()=>{selectedIndex=index;showDetail(index)});button.addEventListener('focus',()=>showDetail(index));button.addEventListener('mouseenter',()=>showDetail(index));button.addEventListener('mouseleave',()=>showDetail(selectedIndex))});
  showDetail(selectedIndex);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{buttons.forEach((button,index)=>{button.querySelector('.recorded').style.height=percent(recorded[index]);button.querySelector('.pressure').style.height=percent(pressure[index]);button.querySelector('.interaction').style.height=percent(interaction[index])})}));
  previousScenarioBars={recorded,pressure,interaction};
}
async function loadComparisons(root,state,current){const host=root.querySelector('#stress-comparison'),table=root.querySelector('#stress-comparison-table'),year=comparisonYearFor(state.profile,state.data.summary);try{const data=await loadYear(year),baseResult=scenarioResult(state.profile.scores,current.resolvedPressures,current.presetId),fields=baseResult.entries.map(x=>x.field),values=data.meta.records.map((_,row)=>fields.reduce((sum,field)=>{const score=data.matrix[row*25+ALL_FIELDS.indexOf(field)],weight=baseResult.preset.direct.includes(field)?1:.5;return sum+score*(current.resolvedPressures[field]||0)*weight},0)),targets=[quantile(values,.1),quantile(values,.5),quantile(values,.9)],used=new Set(),rows=targets.map((target,index)=>{const found=closestRecord(values.map((value,row)=>({value,row})).filter(x=>!used.has(x.row)),target,x=>x.value);used.add(found.row);return{label:['Lower-overlap record','Median-overlap record','Higher-overlap record'][index],record:data.meta.records[found.row],scores:Object.fromEntries(PRIMARY_FIELDS.map(field=>[field,data.matrix[found.row*25+ALL_FIELDS.indexOf(field)]]))}}),selected={label:'Selected profile',record:{companyName:state.profile.companyName||state.profile.ric,ric:state.profile.ric,year:state.profile.year??'Custom'},scores:state.profile.scores},cards=[selected,...rows];host.className='stress-comparison';host.setAttribute('aria-busy','false');host.innerHTML=cards.map((item,index)=>`<article class="comparison-fingerprint"><div><span>${item.label}</span><strong>${item.record.companyName||item.record.ric}</strong></div><div id="comparison-radar-${index}" class="mini-radar" role="img" aria-label="${item.label} supplementary fingerprint chart"></div></article>`).join('');const results=cards.map(item=>scenarioResult(item.scores,current.resolvedPressures,current.presetId));cards.forEach((item,index)=>{const result=results[index],interaction=PRIMARY_FIELDS.map(field=>(Number(item.scores[field])||0)*(result.pressures[field]||0)*(result.preset.direct.includes(field)?1:.5));radarChart(root.querySelector(`#comparison-radar-${index}`),[{name:'Recorded profile',values:PRIMARY_FIELDS.map(field=>item.scores[field])},{name:'Overlap',values:interaction}],{compact:true})});table.innerHTML=`<table class="data-table"><caption>Numeric scenario comparison</caption><thead><tr><th>Profile</th><th>Year</th><th>Normalized overlap</th><th>Included share</th><th>Top nonzero contributions</th></tr></thead><tbody>${cards.map((item,index)=>{const result=results[index],top=result.entries.filter(x=>x.value>EPSILON).slice(0,3);return `<tr><td>${item.record.companyName||item.record.ric}</td><td>${item.record.year??year}</td><td>${result.index.toFixed(1)} / 100</td><td>${result.share.toFixed(1)}%</td><td>${top.length?top.map(x=>`${NAMES[x.field]} ${x.value.toFixed(2)}`).join('; '):'No mathematical overlap'}</td></tr>`}).join('')}</tbody></table>`}catch(error){console.error(error);host.setAttribute('aria-busy','false');host.className='warning';host.textContent=sanitizeError();table.innerHTML=''}}
