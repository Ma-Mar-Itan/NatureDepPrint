export function announce(message){const el=document.querySelector('#toast');if(!el)return;el.textContent=message;el.classList.add('show');clearTimeout(announce.timer);announce.timer=setTimeout(()=>el.classList.remove('show'),2600)}
export function focusPage(){document.querySelector('#page')?.focus({preventScroll:true})}
