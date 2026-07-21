import {ROUTES} from './config.js?v=hide-dataset-nav-1';
import {loadInitial} from './data-loader.js';
import {initRouter} from './router.js';
import {state} from './state.js';
import {focusPage,announce} from './accessibility.js';
import {resizeCharts} from './charts.js';
import {renderLearn,bindLearn} from './pages/learn.js?v=clean-service-cards-3';
import {renderExplore,bindExplore} from './pages/explore.js?v=polished-profile-1';
import {renderScenarios,bindScenarios} from './pages/scenarios.js?v=clear-pressure-copy-1';
import {renderChallenge,bindChallenge} from './pages/challenge.js?v=numbered-radar-1';
import {renderBuilder,bindBuilder} from './pages/builder.js?v=scenario-insight-1';
import {renderResearch,bindResearch} from './pages/research.js';
import {renderDataset,bindDataset} from './pages/dataset.js';

const page=document.querySelector('#page');
const renderers={learn:[renderLearn,bindLearn],explore:[renderExplore,bindExplore],scenarios:[renderScenarios,bindScenarios],challenge:[renderChallenge,bindChallenge],builder:[renderBuilder,bindBuilder],research:[renderResearch,bindResearch],dataset:[renderDataset,bindDataset]};

function nav(){document.querySelector('.nav-links').innerHTML=ROUTES.map(r=>`<a href="#${r.id}" data-route="${r.id}">${r.label}</a>`).join('')}
function render(route){
  const isSameRoute=state.route===route;
  state.route=route;
  document.body.classList.toggle('learn-route',route==='learn');
  const activeScenario=route==='scenarios'?(state.scenario?.disaster||''):'';
  document.body.classList.toggle('scenario-fire-background',activeScenario==='drought');
  document.body.classList.toggle('scenario-flood-background',activeScenario==='flood');
  document.body.classList.toggle('scenario-agriculture-background',activeScenario==='agriculture');
  const menu=document.querySelector('.menu-button'),pill=document.querySelector('.outline-pill'),methodology=document.querySelector('[data-action="open-glossary"]');
  if(menu)menu.textContent=route==='learn'?'Learn · menu':'Menu';
  if(pill)pill.textContent=route==='learn'?'21 + 4 services':'25 services';
  if(methodology)methodology.title=route==='learn'?'How the data was constructed':'Open service glossary';
  const [view,bind]=renderers[route];
  page.innerHTML=view(state);
  document.querySelectorAll('[data-route]').forEach(a=>a.classList.toggle('active',a.dataset.route===route));
  document.querySelector('nav')?.classList.remove('open');
  menu?.setAttribute('aria-expanded','false');
  Promise.resolve(bind?.(page,state,()=>render(route))).catch(error=>{console.error(error);page.insertAdjacentHTML('afterbegin','<p class="warning" role="alert">This section could not finish loading. Please keep your current selection and try again.</p>')});
  if(!isSameRoute){focusPage();window.scrollTo({top:0,behavior:'instant'})}
}

async function boot(){nav();try{const data=await loadInitial();state.data=data;state.profile=data.defaults.profile;initRouter(render)}catch(error){console.error(error);page.innerHTML=`<div class="page"><h1>NatureDepPrint could not load its prepared data.</h1><p>${error.message}</p><p>Run <code>make preprocess</code>, then serve the repository over HTTP.</p></div>`}}
document.querySelector('[data-action="open-glossary"]').addEventListener('click',()=>{location.hash='#dataset';announce('Opening the 25-service glossary')});window.addEventListener('resize',resizeCharts);boot();
