import {ROUTES} from './config.js';
import {loadInitial} from './data-loader.js';
import {initRouter} from './router.js';
import {state} from './state.js';
import {focusPage,announce} from './accessibility.js';
import {resizeCharts} from './charts.js';
import {renderLearn,bindLearn} from './pages/learn.js?v=company-picker';
import {renderExplore,bindExplore} from './pages/explore.js';
import {renderScenarios,bindScenarios} from './pages/scenarios.js';
import {renderChallenge,bindChallenge} from './pages/challenge.js';
import {renderBuilder,bindBuilder} from './pages/builder.js';
import {renderResearch,bindResearch} from './pages/research.js';
import {renderDataset,bindDataset} from './pages/dataset.js';

const page=document.querySelector('#page');
const renderers={learn:[renderLearn,bindLearn],explore:[renderExplore,bindExplore],scenarios:[renderScenarios,bindScenarios],challenge:[renderChallenge,bindChallenge],builder:[renderBuilder,bindBuilder],research:[renderResearch,bindResearch],dataset:[renderDataset,bindDataset]};

function nav(){document.querySelector('.nav-links').innerHTML=ROUTES.map(r=>`<a href="#${r.id}" data-route="${r.id}">${r.label}</a>`).join('')}
function render(route){state.route=route;document.body.classList.toggle('learn-route',route==='learn');const menu=document.querySelector('.menu-button'),pill=document.querySelector('.outline-pill'),methodology=document.querySelector('[data-action="open-glossary"]');if(menu)menu.textContent=route==='learn'?'Learn · menu':'Menu';if(pill)pill.textContent=route==='learn'?'21 + 4 services':'25 services';if(methodology)methodology.title=route==='learn'?'How the data was constructed':'Open service glossary';const [view,bind]=renderers[route];page.innerHTML=view(state);document.querySelectorAll('[data-route]').forEach(a=>a.classList.toggle('active',a.dataset.route===route));document.querySelector('nav')?.classList.remove('open');menu?.setAttribute('aria-expanded','false');Promise.resolve(bind?.(page,state,()=>render(route))).catch(error=>{console.error(error);page.insertAdjacentHTML('afterbegin',`<p class="warning">This section could not finish loading. ${error.message}</p>`)});focusPage();window.scrollTo({top:0,behavior:'instant'})}

async function boot(){nav();try{const data=await loadInitial();state.data=data;state.profile=data.defaults.profile;state.scenario.preset=data.defaults.scenarioPreset;state.scenario.intensity=data.defaults.scenarioIntensity;initRouter(render)}catch(error){console.error(error);page.innerHTML=`<div class="page"><h1>NaturePrint could not load its prepared data.</h1><p>${error.message}</p><p>Run <code>make preprocess</code>, then serve the repository over HTTP.</p></div>`}}
document.querySelector('.menu-button').addEventListener('click',e=>{const nav=document.querySelector('.site-header nav');const open=nav.classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',String(open))});document.querySelector('[data-action="open-glossary"]').addEventListener('click',()=>{location.hash='#dataset';announce('Opening the 25-service glossary')});window.addEventListener('resize',resizeCharts);boot();
