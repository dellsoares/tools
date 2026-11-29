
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

let signature='';const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const link=s=>{try{const u=new URL(s.trim());return ['http:','https:'].includes(u.protocol)?u.href:null}catch{return null}};
$('run').addEventListener('click',()=>{const name=$('name').value.trim();if(!name){msg('Informe seu nome.',true);return;}const color=$('accent').value.trim();if(!/^#[a-fA-F0-9]{6}$/.test(color)){msg('Use cor no formato #123ABC.',true);return;}const email=$('email').value.trim(),phone=$('phone').value.trim(),site=$('website').value.trim();if(site&&!link(site)){msg('Informe URL de site com http:// ou https://.',true);return;}if(email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){msg('Informe um e-mail válido.',true);return;}if(!allow())return;
const role=esc($('role').value.trim()),company=esc($('company').value.trim()),contact=[];if(email)contact.push(`<a href="mailto:${encodeURIComponent(email)}" style="color:${color};text-decoration:none">${esc(email)}</a>`);if(phone)contact.push(`<span>${esc(phone)}</span>`);if(site)contact.push(`<a href="${esc(link(site))}" style="color:${color};text-decoration:none">${esc(site.replace(/^https?:\/\//,''))}</a>`);
signature=`<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-family:Arial,sans-serif;color:#203044"><tr><td style="padding:4px 15px;border-left:4px solid ${color}"><strong style="font-size:17px;color:#14213b">${esc(name)}</strong>${role||company?`<div style="font-size:13px;margin-top:3px">${[role,company].filter(Boolean).join(' · ')}</div>`:''}${contact.length?`<div style="font-size:12px;line-height:1.7;margin-top:9px">${contact.join(' &nbsp;|&nbsp; ')}</div>`:''}</td></tr></table>`;
if(!consume())return;$('preview').innerHTML=signature;msg('Assinatura pronta.');});$('copy').addEventListener('click',async()=>{msg(signature?(await copy(signature)?'HTML copiado.':'Não foi possível copiar.'):'Crie a assinatura primeiro.',!signature,'copy-status');});$('download').addEventListener('click',()=>{if(!signature){msg('Crie a assinatura primeiro.',true);return;}download('assinatura-email-ws.html','<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Assinatura de e-mail</title><body>'+signature+'</body></html>','text/html;charset=utf-8');});

})();
