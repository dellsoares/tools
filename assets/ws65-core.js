/* WS Tools 6.5 — recursos locais e gerenciamento de downloads. */
(()=>{'use strict';
const $=id=>document.getElementById(id),run=$('ws65-run'),statusEl=$('ws65-status');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;',"\"":'&quot;'}[c]));
const fmt=n=>Number(n).toLocaleString('pt-BR',{maximumFractionDigits:8});
const money=n=>Number(n).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
function nval(str){let s=String(str??'').trim().replace(/\s|R\$/g,'');if(!s)return NaN;if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');else if(!/^[-+]?\d+(\.\d+)?$/.test(s))return NaN;return Number(s)}
function requireNumber(id,label,min=0,max=1e12){const n=nval($(id).value);if(!Number.isFinite(n)||n<min||n>max)throw Error(`${label}: informe um número válido de ${fmt(min)} a ${fmt(max)}.`);return n}
function required(id,label){const v=($(id)?.value||'').trim();if(!v)throw Error(`Preencha ${label}.`);return v}
function say(msg,bad=false){statusEl.textContent=msg;statusEl.classList.toggle('error',bad)}
function can(){return !window.WSUsage||window.WSUsage.can()}
function consume(){return !window.WSUsage||window.WSUsage.consume()}
const urls=[];
function urlFor(blob){const u=URL.createObjectURL(blob);urls.push(u);return u}
function link(id,blob,name){const a=$(id);a.href=urlFor(blob);a.download=name;a.hidden=false;return a}
function saveLink(name,blob,label){const a=document.createElement('a');a.href=urlFor(blob);a.download=name;a.textContent=label||`Baixar ${name}`;a.className='ws65-file-output';return a}
function clearDownloads(){for(const u of urls)URL.revokeObjectURL(u);urls.length=0;if($('ws65-zip'))$('ws65-zip').hidden=true}
const bytes=n=>n<1024?`${n} B`:n<1048576?`${(n/1024).toFixed(1)} KB`:`${(n/1048576).toFixed(2)} MB`;
async function script(src,global){if(window[global])return window[global];await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=()=>reject(Error('Não foi possível carregar uma biblioteca. Confira sua conexão.'));document.head.appendChild(s)});if(!window[global])throw Error('Biblioteca indisponível.');return window[global]}
const JSZIP='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',PDFLIB='https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js',JSPDF='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.2/jspdf.umd.min.js';
async function bundle(out,name){const a=$('ws65-zip');if(!a||out.length<2)return;try{await script(JSZIP,'JSZip');const z=new JSZip();out.forEach(f=>z.file(f.name,f.blob));link('ws65-zip',await z.generateAsync({type:'blob',compression:'DEFLATE'}),name)}catch(e){say('Os downloads individuais estão prontos; o ZIP não pôde ser gerado. '+e.message,true)}}
function resultList(id,results){const box=$(id);box.replaceChildren();for(const f of results){const li=document.createElement('li');const name=document.createElement('span');name.textContent=f.original||f.name;li.append(name,saveLink(f.name,f.blob,`Baixar ${f.name} (${bytes(f.blob.size)})`));box.append(li)}}
function readFiles(id,accept){const a=[...($(id).files||[])];if(!a.length)throw Error('Selecione ao menos um arquivo.');if(a.length>10)throw Error('Selecione no máximo 10 arquivos por lote.');if(a.reduce((n,f)=>n+f.size,0)>200*1048576)throw Error('Lote acima de 200 MB. Divida em operações menores.');for(const f of a)if(!accept(f))throw Error('Arquivo não permitido ou muito grande: '+f.name);return a}
async function imageBitmap(file){try{return await createImageBitmap(file)}catch{throw Error('Não foi possível abrir a imagem '+file.name)}}
function canvasBlob(c,type='image/png',q=.88){return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('Falha ao exportar a imagem.')),type,q))}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const safeFilename=s=>String(s).replace(/\.[^.]+$/,'').replace(/[^\p{L}\p{N}._-]+/gu,'-').slice(0,65)||'arquivo';
async function copyText(text){try{await navigator.clipboard.writeText(text)}catch{const t=document.createElement('textarea');t.value=text;t.style.position='fixed';document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();if(!ok)throw Error('Não foi possível copiar. Selecione o texto manualmente.')}}
function handle(fn){run.addEventListener('click',async()=>{if(run.disabled||!can())return;run.disabled=true;say('Processando…');try{await fn()}catch(e){say(e.message||'Falha no processamento.',true)}finally{run.disabled=false}})}
window.WS65={$,run,esc,fmt,money,nval,requireNumber,required,say,can,consume,urlFor,link,saveLink,clearDownloads,bytes,script,JSZIP,PDFLIB,JSPDF,bundle,resultList,readFiles,imageBitmap,canvasBlob,canvas,safeFilename,copyText,handle};
})();
