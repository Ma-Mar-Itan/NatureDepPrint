import {loadJSON} from '../data-loader.js';
import {radarChart} from '../charts.js';

export function renderChallenge(){
  return `<article class="page challenge-page"><header class="page-head"><div><span class="route-kicker technical-label">Fingerprint challenge</span><h1>Can an average tell the whole story?</h1></div></header><div id="challenge-root" class="skeleton" role="status" aria-live="polite" aria-busy="true">Loading challenge…</div></article>`;
}

export async function bindChallenge(root){
  const data=await loadJSON('./data/site/challenges.json'),host=root.querySelector('#challenge-root');
  const show=index=>{
    const challenge=data.challenges[index];
    host.className='stack';
    host.setAttribute('aria-busy','false');
    host.innerHTML=`<div class="tabs" role="tablist" aria-label="Challenge selection">${data.challenges.map((item,i)=>`<button id="challenge-tab-${i}" role="tab" aria-selected="${i===index}" aria-controls="challenge-panel" tabindex="${i===index?'0':'-1'}" class="tab ${i===index?'active':''}" data-challenge="${i}">${i+1}. ${item.type}</button>`).join('')}</div><div id="challenge-panel" role="tabpanel" aria-labelledby="challenge-tab-${index}" class="split"><div class="card"><span class="technical-label">${challenge.type}</span><h3>${challenge.question}</h3><div id="challenge-choices">${challenge.choices.map((choice,i)=>`<button class="quiz-choice" data-choice="${i}">${choice}</button>`).join('')}</div><div id="challenge-feedback" class="callout" hidden aria-live="polite"></div></div><div class="chart-card challenge-chart-card"><div id="challenge-radar" class="chart tall" role="img" aria-describedby="challenge-chart-summary"></div><p id="challenge-chart-summary" class="chart-summary"><b>Services 1–21 follow the fixed source order.</b> Hover over a profile to see every numbered service name and score.</p></div></div>`;
    radarChart(root.querySelector('#challenge-radar'),challenge.profiles.map(profile=>({name:`${profile.label} · Overall ${profile.overall.toFixed(2)}`,values:profile.scores})),{compact:true});
    const tabs=[...host.querySelectorAll('[role="tab"]')];
    tabs.forEach(button=>button.addEventListener('click',()=>show(Number(button.dataset.challenge))));
    host.querySelector('[role="tablist"]').addEventListener('keydown',event=>{const current=tabs.indexOf(document.activeElement);if(current<0)return;let next=null;if(event.key==='ArrowRight')next=(current+1)%tabs.length;if(event.key==='ArrowLeft')next=(current+tabs.length-1)%tabs.length;if(event.key==='Home')next=0;if(event.key==='End')next=tabs.length-1;if(next!==null){event.preventDefault();tabs[next].focus();tabs[next].click()}});
    host.querySelectorAll('[data-choice]').forEach(button=>button.addEventListener('click',()=>{host.querySelectorAll('[data-choice]').forEach((item,i)=>{item.disabled=true;item.classList.add(i===challenge.answer?'correct':'incorrect')});const feedback=host.querySelector('#challenge-feedback'),correct=Number(button.dataset.choice)===challenge.answer;feedback.hidden=false;feedback.innerHTML=`<strong>${correct?'Supported':'Not supported by this data'}</strong><p>${challenge.evidence}</p><p>${challenge.lesson}</p><p>Unsupported: equal future losses, identical ecosystem conditions, or identical adaptation capacity.</p>`}));
  };
  show(0);
}
