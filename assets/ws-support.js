/* Convite de apoio discreto: aparece após uso real, com saída por 30 dias. */
(()=>{'use strict';
if(window.self!==window.top||document.documentElement.classList.contains('embed')||document.body.dataset.wsTool==='proprietario')return;
const KEY='ws-tools-support-dismissed-until-v1',seenKey='ws-tools-support-seen-session-v1';
const google='https://share.google/gisBr8bJy5ygX1MHm',site='https://wendellsoares.jor.br/';let shown=false,dismissed=false;
function suppressed(){if(dismissed)return true;try{return Date.now()<Number(localStorage.getItem(KEY)||0)||sessionStorage.getItem(seenKey)==='1'}catch{return shown}}
function dismiss(){dismissed=true;document.getElementById('ws-support-card')?.remove();shown=false;try{localStorage.setItem(KEY,String(Date.now()+30*86400000));sessionStorage.setItem(seenKey,'1')}catch{}}
function show(){if(shown||suppressed())return;shown=true;try{sessionStorage.setItem(seenKey,'1')}catch{}
 const card=document.createElement('aside');card.id='ws-support-card';card.className='ws-support-card';card.setAttribute('aria-label','Convite de apoio ao WS Tools');
 card.innerHTML='<button type="button" class="ws-support-close" aria-label="Fechar convite de apoio">×</button><p class="ws-support-head"><span aria-hidden="true">♡</span> Gostou do WS Tools?</p><p>As ferramentas são gratuitas, mas criá-las e mantê-las dá trabalho. Se alguma ajudou você, conheça meu trabalho ou deixe uma avaliação sincera no Google.</p><div class="ws-support-actions"><a class="ws-support-link" href="'+site+'" target="_blank" rel="noopener noreferrer">Conhecer o site ↗</a><a class="ws-support-review" href="'+google+'" target="_blank" rel="noopener noreferrer">Avaliar no Google ↗</a></div>';
 document.body.append(card);card.querySelector('button').addEventListener('click',dismiss);card.querySelectorAll('a').forEach(a=>a.addEventListener('click',dismiss));
}
const schedule=()=>{if(!suppressed()&&!shown)setTimeout(show,1100)};
window.addEventListener('ws-tools-processed',schedule);
window.addEventListener('message',event=>{if(event.origin!==location.origin||event.data?.type!=='ws-tools-processed')return;schedule()});
})();
