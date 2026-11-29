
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

let vcard='';const esc=s=>String(s||'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
$('run').addEventListener('click',()=>{const name=$('name').value.trim();if(!name){msg('Informe o nome do contato.',true);return;}const email=$('email').value.trim(),site=$('website').value.trim();if(email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){msg('Informe um e-mail válido.',true);return;}if(site){try{const u=new URL(site);if(!['http:','https:'].includes(u.protocol))throw Error()}catch{msg('Informe site com http:// ou https://.',true);return;}}if(!allow())return;const f=['BEGIN:VCARD','VERSION:3.0','FN:'+esc(name)];const keys=[['phone','TEL;TYPE=CELL'],['email','EMAIL;TYPE=INTERNET'],['company','ORG'],['role','TITLE'],['website','URL'],['note','NOTE']];for(const [id,key] of keys){const value=$(id).value.trim();if(value)f.push(key+':'+esc(value));}f.push('END:VCARD');vcard=f.join('\r\n')+'\r\n';if(!consume())return;$('v-summary').textContent=name;msg('Contato pronto para baixar.');});$('download').addEventListener('click',()=>{if(!vcard){msg('Gere um contato primeiro.',true);return;}download('contato-ws-tools.vcf',vcard,'text/vcard;charset=utf-8');});$('copy').addEventListener('click',async()=>msg(vcard&&await copy(vcard)?'vCard copiado.':'Gere um contato primeiro.',!vcard,'copy-status'));

})();
