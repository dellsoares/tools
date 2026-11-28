/* WS Tools: limite por ferramenta, por navegador, fuso de Brasília; acesso local do proprietário. */
(()=>{'use strict';
const MAX=10,OWNER_HASH='62f491657cad7b6383aee073956f77e69f20a261b0db5b3a9303e251fc5fc78d',OWNER_KEY='ws-tools-owner-token-v1';
const path=location.pathname.replace(/\/+$/,'').split('/').pop()||'inicio';
const nowDay=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const key=(id)=>'ws-tools-daily-v1:'+id+':'+nowDay();
let owner=false;
function used(id=path){if(owner)return 0;try{const n=Number(localStorage.getItem(key(id))||0);return Number.isFinite(n)?Math.min(MAX,Math.max(0,n)):0;}catch{return 0;}}
function update(){const banner=document.getElementById('ws-usage-banner');if(banner)banner.classList.toggle('is-owner',owner);const strong=banner?.querySelector('strong');if(strong)strong.textContent=owner?'Modo proprietário · uso ilimitado':'Grátis · limite de 10 usos por dia';const tag=document.getElementById('ws-usage-count');if(tag)tag.textContent=owner?'∞':String(used());const rem=document.getElementById('ws-usage-remaining');if(rem)rem.textContent=owner?'∞':String(MAX-used());const summary=document.getElementById('ws-usage-summary');if(summary)summary.hidden=owner;const ownerNote=document.getElementById('ws-usage-owner-note');if(ownerNote)ownerNote.hidden=!owner;const note=document.getElementById('ws-usage-alert');if(note){if(owner||used()<MAX)note.hidden=true;else{note.hidden=false;note.textContent='Você chegou aos 10 usos de hoje nesta ferramenta. Novos usos ficam disponíveis amanhã, pelo horário de Brasília.'}}}
function warn(){const note=document.getElementById('ws-usage-alert');if(note){note.hidden=false;note.textContent='Limite diário atingido: 10 usos por ferramenta neste navegador. Volte amanhã.';note.scrollIntoView({behavior:'smooth',block:'nearest'});}return false;}
function can(id=path){if(owner)return true;if(used(id)>=MAX)return warn();return true;}
function emitUsed(){try{window.dispatchEvent(new Event('ws-tools-processed'));if(window.parent!==window)window.parent.postMessage({type:'ws-tools-processed'},location.origin)}catch{}}
function consume(id=path){if(owner){emitUsed();return true;}if(!can(id))return false;try{localStorage.setItem(key(id),String(used(id)+1));}catch{}update();emitUsed();return true;}
async function validToken(token){if(!token||typeof token!=='string'||token.length>256||!crypto?.subtle)return false;const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));const hash=Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');return hash===OWNER_HASH;}
async function activate(token){if(!await validToken(token))return false;try{localStorage.setItem(OWNER_KEY,token);}catch{return false;}owner=true;update();return true;}
function deactivate(){try{localStorage.removeItem(OWNER_KEY);}catch{}owner=false;update();}
window.WSUsage={can,consume,used,update,MAX,slug:path,activate,deactivate,isOwner:()=>owner};
async function checkOwner(){try{const token=localStorage.getItem(OWNER_KEY);owner=await validToken(token);update();}catch{owner=false;update();}}
function init(){const nav=document.querySelector('.site-nav');if(nav&&!nav.querySelector('a[href*="categorias/"]')){const a=document.createElement('a');a.href='../categorias/';a.textContent='Categorias';nav.insertBefore(a,nav.children[1]||null)}const section=document.querySelector('.tool-hero .container');if(!section||document.getElementById('ws-usage-banner'))return;const box=document.createElement('div');box.id='ws-usage-banner';box.className='ws-usage-banner';box.innerHTML='<span aria-hidden="true">✦</span><strong>Grátis · limite de 10 usos por dia</strong><span id="ws-usage-summary">Hoje: <b id="ws-usage-count">0</b>/10 · Restantes: <b id="ws-usage-remaining">10</b></span><span id="ws-usage-owner-note" hidden>Uso ilimitado neste navegador</span><p id="ws-usage-alert" class="ws-usage-alert" role="status" hidden></p>';section.appendChild(box);update();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.addEventListener('storage',()=>{checkOwner().then(update);});
checkOwner();
})();
