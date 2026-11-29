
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

let generated='';const sets=[['upper','ABCDEFGHJKLMNPQRSTUVWXYZ'],['lower','abcdefghijkmnopqrstuvwxyz'],['digits','23456789'],['symbols','!@#$%&*?-_+']];
function rnd(max){if(max<1||max>65535)throw Error('Tamanho inválido');const lim=0x10000-(0x10000%max);const a=new Uint16Array(1);let n;do{crypto.getRandomValues(a);n=a[0]}while(n>=lim);return n%max;}
$('run').addEventListener('click',()=>{const len=Number($('length').value);const chosen=sets.filter(([id])=>$(id).checked);if(!Number.isInteger(len)||len<8||len>128){msg('Informe um tamanho entre 8 e 128.',true);return;}if(!chosen.length){msg('Selecione ao menos um tipo de caractere.',true);return;}if(!globalThis.crypto?.getRandomValues){msg('Navegador sem suporte à geração segura.',true);return;}if(!allow())return;
const pool=chosen.map(x=>x[1]).join('');const arr=chosen.map(x=>x[1][rnd(x[1].length)]);while(arr.length<len)arr.push(pool[rnd(pool.length)]);for(let i=arr.length-1;i>0;i--){const j=rnd(i+1);[arr[i],arr[j]]=[arr[j],arr[i]];}generated=arr.join('');if(!consume())return;$('password').textContent=generated;$('strength').textContent='Estimativa de entropia: '+Math.round(len*Math.log2(pool.length))+' bits. Evite reutilizar senhas.';msg('Senha criada com aleatoriedade criptográfica.');});
$('copy').addEventListener('click',async()=>{if(!generated){msg('Gere uma senha primeiro.',true);return;}msg(await copy(generated)?'Senha copiada.':'Não foi possível copiar; selecione a senha.',false,'copy-status');});
$('clear').addEventListener('click',()=>{generated='';$('password').textContent='Nenhuma senha gerada';$('strength').textContent='Escolha as opções e clique em gerar.';msg('');});

})();
