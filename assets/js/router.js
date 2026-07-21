import {ROUTES} from './config.js?v=glossary-route-1';
const ROUTE_ALIASES={dataset:'glossary'};
export function currentRoute(){const raw=location.hash.replace(/^#/,'').split('?')[0];const id=ROUTE_ALIASES[raw]||raw;return ROUTES.some(r=>r.id===id)?id:'learn'}
export function initRouter(onRoute){const navigate=()=>onRoute(currentRoute());window.addEventListener('hashchange',navigate);if(!location.hash)location.replace('#learn');else navigate()}
