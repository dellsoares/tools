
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

let ics='';const esc=s=>String(s||'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');const utc=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');const fmt=d=>d.toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});function linefold(line){let out='',count=0;for(const ch of line){const n=new TextEncoder().encode(ch).length;if(count+n>73){out+='\r\n ';count=1;}out+=ch;count+=n;}return out;}
$('run').addEventListener('click',()=>{const title=$('title').value.trim(),s=new Date($('start').value),e=new Date($('end').value);if(!title||!Number.isFinite(+s)||!Number.isFinite(+e)||e<=s){msg('Informe título, início e fim válido (fim após início).',true);return;}if(!allow())return;const place=$('location').value.trim(),descr=$('description').value.trim(),id=(globalThis.crypto?.randomUUID?.()||String(Date.now())+'-'+Math.random().toString(36).slice(2))+'@ws-tools';const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//WS Tools//Gerador de Eventos//PT-BR','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT','UID:'+id,'DTSTAMP:'+utc(new Date()),'DTSTART:'+utc(s),'DTEND:'+utc(e),'SUMMARY:'+esc(title)];if(place)lines.push('LOCATION:'+esc(place));if(descr)lines.push('DESCRIPTION:'+esc(descr));lines.push('END:VEVENT','END:VCALENDAR');ics=lines.map(linefold).join('\r\n')+'\r\n';const params=new URLSearchParams({action:'TEMPLATE',text:title,dates:utc(s)+'/'+utc(e)});if(place)params.set('location',place);if(descr)params.set('details',descr);$('google').href='https://calendar.google.com/calendar/render?'+params.toString();$('google').style.display='inline-flex';if(!consume())return;$('event-summary').textContent=title;$('event-detail').textContent=fmt(s)+' até '+fmt(e)+' · horário local do dispositivo.';msg('Evento criado com sucesso.');});$('download').addEventListener('click',()=>{if(!ics){msg('Crie um evento primeiro.',true);return;}download('evento-ws-tools.ics',ics,'text/calendar;charset=utf-8');});

})();
