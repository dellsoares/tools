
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

let output='';$('run').addEventListener('click',()=>{const original=$('input').value;if(!original.trim()){msg('Cole uma lista para organizar.',true);return;}if(!allow())return;let a=original.replace(/\r\n?/g,'\n').split('\n');if($('trim').checked)a=a.map(x=>x.trim().replace(/[ \t]{2,}/g,' '));if($('empty').checked)a=a.filter(Boolean);if($('unique').checked){const seen=new Set();a=a.filter(x=>{const k=x.trim().toLocaleLowerCase('pt-BR');if(seen.has(k))return false;seen.add(k);return true;});}if($('action').value==='alpha')a.sort((x,y)=>x.localeCompare(y,'pt-BR',{numeric:true,sensitivity:'base'}));if($('action').value==='reverse')a.sort((x,y)=>y.localeCompare(x,'pt-BR',{numeric:true,sensitivity:'base'}));if($('action').value==='number')a=a.map((x,i)=>`${i+1}. ${x}`);output=a.join('\n');if(!consume())return;$('output').value=output;$('summary').textContent=a.length+' itens no resultado.';msg('Lista organizada.');});$('clear').addEventListener('click',()=>{output='';$('input').value='';$('output').value='';$('summary').textContent='Nenhuma lista processada.';msg('');});$('copy').addEventListener('click',async()=>msg(output&&(await copy(output))?'Lista copiada.':'Gere a lista antes de copiar.',!output,'copy-status'));$('download').addEventListener('click',()=>{if(!output){msg('Gere a lista primeiro.',true);return;}download('lista-ws-tools.txt',output)});

})();
