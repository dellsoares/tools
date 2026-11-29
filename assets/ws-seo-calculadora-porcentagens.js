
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

const mode=$('mode');mode.addEventListener('change',()=>{$('b').previousElementSibling.textContent=mode.value==='change'?'Valor final':'Porcentagem (%)';$('hint').textContent=mode.value==='change'?'Informe os valores inicial e final.':'Preencha os valores para calcular.';});
$('run').addEventListener('click',()=>{const a=number('a'),b=number('b');if(!Number.isFinite(a)||!Number.isFinite(b)){msg('Preencha os dois números corretamente.',true);return;}if(mode.value==='change'&&a===0){msg('O valor inicial não pode ser zero neste cálculo.',true);return;}if(!allow())return;let out,detail;if(mode.value==='of'){out=a*b/100;detail=pt(b)+'% de '+pt(a)+' = '+pt(out);}else if(mode.value==='discount'){out=a*(1-b/100);detail='Desconto: '+pt(a*b/100)+' · Total: '+pt(out);}else if(mode.value==='increase'){out=a*(1+b/100);detail='Acréscimo: '+pt(a*b/100)+' · Total: '+pt(out);}else{out=((b-a)/Math.abs(a))*100;detail='De '+pt(a)+' para '+pt(b)+'.';}if(!Number.isFinite(out)){msg('O resultado ultrapassou o limite de cálculo.',true);return;}if(!consume())return;$('answer').textContent=pt(out)+(mode.value==='change'?'%':'');$('details').textContent=detail;msg('Cálculo realizado.');});
$('clear').addEventListener('click',()=>{$('a').value='';$('b').value='';$('answer').textContent='—';$('details').textContent='';msg('');});

})();
