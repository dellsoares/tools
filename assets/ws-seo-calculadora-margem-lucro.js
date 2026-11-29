
(()=>{'use strict';

const $=id=>document.getElementById(id);
const msg=(t,bad=false,id='status')=>{const e=$(id);if(!e)return;e.textContent=t;e.classList.toggle('error',!!bad)};
const allow=()=>!window.WSUsage||window.WSUsage.can();
const consume=()=>!window.WSUsage||window.WSUsage.consume();
const brl=n=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(n);
const pt=n=>new Intl.NumberFormat('pt-BR',{maximumFractionDigits:4}).format(n);
const number=id=>{const s=String($(id).value||'').trim().replace(/\s/g,'');if(!s)return NaN;const n=Number(s.includes(',')?s.replace(/\./g,'').replace(',','.'):s);return Number.isFinite(n)?n:NaN;};
const copy=async(text)=>{try{await navigator.clipboard.writeText(text);return true}catch{try{const t=document.createElement('textarea');t.value=text;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();const ok=document.execCommand('copy');t.remove();return ok}catch{return false}}};
const download=(name,content,type='text/plain;charset=utf-8')=>{const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),8000);};

$('run').addEventListener('click',()=>{const cost=number('cost'),sell=number('sell'),target=number('target');if(!Number.isFinite(cost)||cost<0||!Number.isFinite(sell)||sell<=0||!Number.isFinite(target)||target<0||target>=100){msg('Use custo ≥ 0, venda > 0 e margem desejada entre 0 e 99,99%.',true);return;}if(!allow())return;const profit=sell-cost, margin=profit/sell*100,markup=cost>0?profit/cost*100:null, suggested=cost/(1-target/100);if(![margin,suggested].every(Number.isFinite)){msg('Valores fora do limite de cálculo.',true);return;}if(!consume())return;const rows=[['Lucro por venda',brl(profit)],['Margem atual',pt(margin)+'%'],['Markup atual',markup===null?'Não aplicável (custo zero)':pt(markup)+'%'],['Preço para margem desejada',brl(suggested)]];$('metrics').replaceChildren(...rows.map(([k,v])=>{const r=document.createElement('div');r.className='ws49-stat';const a=document.createElement('span'),b=document.createElement('strong');a.textContent=k;b.textContent=v;r.append(a,b);return r}));$('hint').textContent='Simulação realizada, sem impostos/taxas extras além do custo informado.';msg('Cálculo realizado.');});

})();
