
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

let output='';function run(mode){const raw=$('input').value.trim();if(!raw){msg('Cole um conteúdo JSON primeiro.',true);return;}let o;try{o=JSON.parse(raw);}catch(err){msg('JSON inválido: '+err.message,true);return;}if(!allow())return;const indent=$('space').value==='tab'?'\t':Number($('space').value);output=JSON.stringify(o,null,mode==='minify'?0:indent);if(!consume())return;$('output').value=output;msg(mode==='validate'?'JSON válido.':'JSON '+(mode==='minify'?'compactado.':'formatado.'));}['format','minify','validate'].forEach(id=>$(id).addEventListener('click',()=>run(id)));$('copy').addEventListener('click',async()=>msg(output&&await copy(output)?'JSON copiado.':'Gere um resultado primeiro.',!output,'copy-status'));$('download').addEventListener('click',()=>{if(!output){msg('Gere o JSON antes de baixar.',true);return;}download('dados-ws-tools.json',output,'application/json;charset=utf-8');});

})();
