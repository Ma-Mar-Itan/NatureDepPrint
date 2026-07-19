import {ROUTES} from './config.js';
export function currentRoute(){const id=location.hash.replace(/^#/,'').split('?')[0];return ROUTES.some(r=>r.id===id)?id:'learn'}
export function initRouter(onRoute){const navigate=()=>onRoute(currentRoute());window.addEventListener('hashchange',navigate);if(!location.hash)location.replace('#learn');else navigate()}
