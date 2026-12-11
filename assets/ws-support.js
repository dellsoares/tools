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

/* WS Tools — atalhos pessoais v1. Favoritos e histórico somente neste navegador. */
(()=>{'use strict';
const script=document.currentScript;
if(!script?.src)return;
const base=new URL('../',script.src);
const F='ws-tools-favorites-v1', R='ws-tools-recent-v1';
const valid=id=>typeof id==='string'&&/^[a-z0-9][a-z0-9-]{0,100}$/.test(id)&&!['categorias','proprietario','assets'].includes(id);
function slug(url){try{const u=new URL(url,location.href);if(u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return null;const id=u.pathname.slice(base.pathname.length).replace(/\/index\.html$/,'').replace(/\/$/,'');return valid(id)?id:null;}catch{return null;}}
function init(){
 if(document.getElementById('ws-personal-style'))return;
 const grid=document.getElementById('tool-grid'), cards=grid?[...grid.querySelectorAll('a.tool-card[data-tool]')]:[];
 const isHome=cards.length>0, isDirectory=document.body.classList.contains('ws13-categories-page');
 const current=slug(location.href), heading=document.querySelector('main h1');
 const isTool=!!(current&&heading&&!isDirectory&&!isHome&&document.body.dataset.wsTool!=='proprietario');
 if(!isHome&&!isDirectory&&!isTool)return;
 let available=true; const cache={};
 function read(key){if(!available&&Object.prototype.hasOwnProperty.call(cache,key))return cache[key];try{const raw=localStorage.getItem(key);let value;try{value=JSON.parse(raw||'[]')}catch{value=[]}cache[key]=[...new Set(Array.isArray(value)?value.filter(valid):[])].slice(0,key===R?4:500);return cache[key];}catch{available=false;return cache[key]||[];}}
 function save(key,list){cache[key]=[...new Set(list.filter(valid))].slice(0,key===R?4:500);try{localStorage.setItem(key,JSON.stringify(cache[key]));}catch{available=false;}}
 function recent(id){if(valid(id))save(R,[id,...read(R).filter(x=>x!==id)]);}
 const el=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x;};
 const style=el('style');style.id='ws-personal-style';style.textContent=`
 .ws-personal{background:#0e1929;color:#f6f7fb;padding:24px 0 30px;border-bottom:1px solid #2a3a4e}
 .ws-personal-panel{border:1px solid #38485d;background:#131e2e;padding:20px;border-radius:11px}
 .ws-personal-panel+.ws-personal-panel{margin-top:14px}
 .ws-personal-header{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:8px}
 .ws-personal-header h2{margin:0;color:#f6f7fb;font-size:1.2rem;line-height:1.3;letter-spacing:0}
 .ws-personal-header h2 span{color:#f8d379;margin-right:8px}
 .ws-personal-note{font-size:.85rem;color:#b8c9db;margin:0 0 12px;line-height:1.5}
 .ws-personal-action,.ws-personal-page-fav,.ws-personal-star,.ws-personal-move{font:inherit;color:#f8d379;background:#1b2a3e;border:1px solid #44546a;border-radius:8px;cursor:pointer;min-height:36px;padding:6px 11px;text-decoration:none}
 .ws-personal-action{font-size:.82rem;font-weight:650;display:inline-flex;align-items:center;justify-content:center}
 .ws-personal-action:hover,.ws-personal-page-fav:hover,.ws-personal-star:hover,.ws-personal-move:hover{border-color:#f8d379;background:#25354a}
 .ws-personal-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
 .ws-personal-item{position:relative;display:flex;align-items:stretch;background:#182539;border:1px solid #35465a;border-radius:8px;min-width:0}
 .ws-personal-shortcut{flex:1;min-width:0;display:flex;align-items:center;gap:9px;padding:12px 44px 12px 12px;color:#f6f7fb;text-decoration:none;line-height:1.35;font-size:.85rem;font-weight:650;overflow-wrap:anywhere;min-height:60px}
 .ws-personal-shortcut:hover{color:#f8d379}.ws-personal-shortcut .tool-icon{flex:none;width:24px;height:24px;display:grid;place-items:center;background:transparent;border:0;color:#f8d379;padding:0}
 .ws-personal-shortcut .tool-icon svg{width:22px;height:22px}
 .ws-personal-star{position:absolute;right:8px;top:8px;width:36px;height:36px;min-height:36px;padding:0;display:grid;place-items:center;z-index:2;color:#e5c16e}
 .ws-personal-star svg,.ws-personal-page-fav svg{width:20px;height:20px;display:block;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linejoin:round}
 .ws-personal-star[aria-pressed=true] svg,.ws-personal-page-fav[aria-pressed=true] svg{fill:#f8d379;stroke:#f8d379}
 .ws-personal-card-wrap{position:relative;min-width:0;display:flex}.ws-personal-card-wrap[hidden]{display:none!important}
 .ws-personal-card-wrap>a.tool-card{width:100%;height:100%}.ws-personal-card-wrap>a.tool-card .tool-card-top{padding-right:39px}.ws-personal-card-wrap>.ws-personal-star{top:12px;right:12px}
 .ws-personal-dir-wrap{position:relative;display:flex;align-items:center;gap:5px;min-width:0}.ws-personal-dir-wrap>a{flex:1;min-width:0}.ws-personal-dir-wrap>.ws-personal-star{position:static;flex:none;width:32px;height:32px;min-height:32px}
 .ws-personal-page-fav{display:inline-flex;gap:8px;align-items:center;margin:0 0 14px;font-size:.87rem;font-weight:650}
 .ws-personal-moves{display:flex;gap:5px;padding:0 10px 8px}.ws-personal-move{font-size:.78rem;min-height:30px;padding:3px 8px}.ws-personal-move:disabled{opacity:.45;cursor:default}
 .ws-personal-item.ws-personal-editing{flex-direction:column}.ws-personal-status{font-size:.8rem;color:#b8c9db;margin:12px 0 0}
 .ws-personal-sr{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
 .ws-personal [hidden]{display:none!important}
 @media(max-width:900px){.ws-personal-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
 @media(max-width:480px){.ws-personal-panel{padding:14px}.ws-personal-grid{grid-template-columns:1fr}.ws-personal-star{width:42px;height:42px}.ws-personal-shortcut{padding-right:55px}.ws-personal-header h2{font-size:1.05rem}.ws-personal-card-wrap>a.tool-card .tool-card-top{padding-right:45px}}
 `;document.head.append(style);
 const catalog=new Map(cards.map(a=>[a.dataset.tool,{a,name:a.querySelector('h3')?.textContent.trim()||a.dataset.tool}]));
 let render=()=>{}, edit=false;
 const starSvg='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z"/></svg>';
 function updateStar(b){const on=read(F).includes(b.dataset.wsPersonalId);const label=on?'Remover dos favoritos':'Adicionar aos favoritos';b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',label+': '+b.dataset.wsPersonalName);b.title=label;const t=b.querySelector('.ws-personal-fav-label');if(t)t.textContent=on?'Salvo nos favoritos':'Favoritar ferramenta';}
 function sync(){document.querySelectorAll('[data-ws-personal-id]').forEach(updateStar);render();}
 function star(id,name,page=false){const b=el('button',page?'ws-personal-page-fav':'ws-personal-star');b.type='button';b.dataset.wsPersonalId=id;b.dataset.wsPersonalName=name;b.innerHTML=starSvg;if(page)b.append(el('span','ws-personal-fav-label'));updateStar(b);b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const f=read(F);const add=!f.includes(id);save(F,add?[...f,id]:f.filter(x=>x!==id));sync();if(!b.isConnected){const replacement=[...document.querySelectorAll('[data-ws-personal-id]')].find(x=>x.dataset.wsPersonalId===id);replacement?.focus();}if(status)status.textContent=add?'Ferramenta adicionada aos favoritos.':'Ferramenta removida dos favoritos.';});return b;}
 let status=null;
 if(isTool){recent(current);heading.insertAdjacentElement('afterend',star(current,heading.textContent.trim(),true));}
 if(isDirectory){document.querySelectorAll('a.ws13-category-tool').forEach(a=>{const id=slug(a.href);if(!id)return;const name=a.querySelector('span')?.textContent.trim()||id;const wrap=el('div','ws-personal-dir-wrap');a.before(wrap);wrap.append(a,star(id,name));});}
 if(isHome){
  const section=el('section','ws-personal');section.setAttribute('aria-label','Seus atalhos de ferramentas');
  const container=el('div','container');section.append(container);
  function panel(title,icon,description){const p=el('div','ws-personal-panel'),head=el('div','ws-personal-header'),h=el('h2');const mark=el('span','',icon);mark.setAttribute('aria-hidden','true');h.append(mark,document.createTextNode(title));head.append(h);p.append(head,el('p','ws-personal-note',description));container.append(p);return {p,head};}
  const f=panel('Minhas ferramentas','★','Marque a estrela das ferramentas que você mais usa e acesse seus favoritos por aqui.');
  const editButton=el('button','ws-personal-action','Organizar');editButton.type='button';editButton.setAttribute('aria-pressed','false');f.head.append(editButton);
  const fg=el('div','ws-personal-grid'),fe=el('p','ws-personal-note','Você ainda não tem favoritos.');const add=el('a','ws-personal-action','Escolher ferramentas');add.href='#catalogo';f.p.append(fe,fg,add);
  add.style.marginTop='12px';
  const r=panel('Usadas recentemente','↺','As quatro últimas ferramentas abertas neste navegador.');const clear=el('button','ws-personal-action','Limpar histórico');clear.type='button';r.head.append(clear);const rg=el('div','ws-personal-grid'),re=el('p','ws-personal-note','Suas últimas ferramentas aparecerão aqui automaticamente.');r.p.append(re,rg);
  const privacy=el('p','ws-personal-status','Seus atalhos ficam apenas neste navegador. Não é necessário cadastro.');container.append(privacy);status=el('div','ws-personal-sr');status.setAttribute('role','status');container.append(status);
  document.querySelector('#catalogo').before(section);
  const wrappers=[];for(const [id,meta] of catalog){const a=meta.a;const wrap=el('div','ws-personal-card-wrap');a.before(wrap);wrap.append(a,star(id,meta.name));wrap.hidden=a.hidden;wrappers.push(wrap);}
  const observer=new MutationObserver(records=>{for(const rec of records){const wrap=rec.target.parentElement;if(wrap?.classList.contains('ws-personal-card-wrap'))wrap.hidden=rec.target.hidden;}});for(const w of wrappers)observer.observe(w.firstElementChild,{attributes:true,attributeFilter:['hidden']});
  function shortcut(id,editing=false){const meta=catalog.get(id);if(!meta)return null;const item=el('div','ws-personal-item'+(editing?' ws-personal-editing':'')),link=el('a','ws-personal-shortcut');link.href=meta.a.href;const icon=meta.a.querySelector('.tool-icon')?.cloneNode(true);if(icon)link.append(icon);link.append(el('span','',meta.name));link.addEventListener('click',e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;e.preventDefault();meta.a.click();});item.append(link,star(id,meta.name));if(editing){const moves=el('div','ws-personal-moves'),list=read(F).filter(x=>catalog.has(x)),i=list.indexOf(id);for(const [offset,word] of [[-1,'Antes'],[1,'Depois']]){const b=el('button','ws-personal-move',word);b.type='button';b.disabled=i+offset<0||i+offset>=list.length;b.setAttribute('aria-label',`Mover ${meta.name} ${word.toLowerCase()}`);b.addEventListener('click',()=>{const all=read(F),from=all.indexOf(id),to=all.indexOf(list[i+offset]);if(from<0||to<0)return;[all[from],all[to]]=[all[to],all[from]];save(F,all);render();[...fg.querySelectorAll('.ws-personal-item')].find(x=>x.querySelector('[data-ws-personal-id]')?.dataset.wsPersonalId===id)?.querySelector('.ws-personal-move:not(:disabled)')?.focus();});moves.append(b);}item.append(moves);}return item;}
  render=()=>{const fav=read(F).filter(x=>catalog.has(x)),rec=read(R).filter(x=>catalog.has(x));fg.replaceChildren(...fav.map(id=>shortcut(id,edit)));rg.replaceChildren(...rec.map(id=>shortcut(id)));fe.hidden=!!fav.length;re.hidden=!!rec.length;clear.hidden=!rec.length;editButton.hidden=fav.length<2&&!edit;editButton.textContent=edit?'Concluir':'Organizar';editButton.setAttribute('aria-pressed',String(edit));privacy.textContent=available?'Seus atalhos ficam apenas neste navegador. Não é necessário cadastro.':'O armazenamento local está indisponível. Seus atalhos podem não permanecer após fechar a página.';};
  editButton.addEventListener('click',()=>{edit=!edit;render();});clear.addEventListener('click',()=>{save(R,[]);render();status.textContent='Histórico limpo. Os favoritos foram mantidos.';r.head.querySelector('h2').setAttribute('tabindex','-1');r.head.querySelector('h2').focus();});
  // O catálogo original continua responsável pelos modais, pesquisa e categorias.
  // A abertura pelo iframe é registrada inclusive quando vem de link direto com hash.
  const frame=document.getElementById('tool-iframe');let lastFrame=null;
  if(frame){const track=()=>{const src=frame.getAttribute('src'),id=src?slug(src):null;if(id&&id!==lastFrame&&catalog.has(id)){recent(id);render();}lastFrame=id;};new MutationObserver(track).observe(frame,{attributes:true,attributeFilter:['src']});track();}
  // Atualização imediata de favoritos quando alterados dentro do modal, ou em outra aba.
  render();
 }
 window.addEventListener('storage',e=>{if(e.key===F||e.key===R||e.key===null)sync();});
 window.addEventListener('pageshow',()=>{if(isTool)recent(current);sync();});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
