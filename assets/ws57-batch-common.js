/* WS Tools: lote de até 10 arquivos; 1 uso diário por lote concluído. */
(()=>{'use strict';let urls=[];const release=()=>{for(const u of urls)URL.revokeObjectURL(u);urls=[]};
function objectUrl(blob){const u=URL.createObjectURL(blob);urls.push(u);return u}
function limit(files){const a=Array.from(files||[]);if(!a.length)throw Error('Selecione pelo menos um arquivo.');if(a.length>10)throw Error('Selecione no máximo 10 arquivos por lote.');return a;}
function initList(id='ws57-batch-list'){const list=document.getElementById(id);if(list)list.replaceChildren();return list;}
function render(items,list){if(!list)return;list.replaceChildren();for(const item of items){const li=document.createElement('li'),label=document.createElement('span'),a=document.createElement('a');label.textContent=item.name+' · '+(item.note||((item.blob.size/1048576).toFixed(2)+' MB'));a.textContent='Baixar';a.href=objectUrl(item.blob);a.download=item.name;li.append(label,a);list.append(li)}}
let promise=null;function jsZip(){if(window.JSZip)return Promise.resolve();if(promise)return promise;return promise=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';s.onload=ok;s.onerror=()=>no(Error('O ZIP não pôde ser preparado. Baixe os arquivos individualmente.'));document.head.append(s)}).catch(e=>{promise=null;throw e})}
async function zip(items,anchor,name){if(!anchor)return;anchor.hidden=true;if(items.length<2)return;const bytes=items.reduce((s,x)=>s+x.blob.size,0);if(bytes>220*1048576){anchor.hidden=true;return}await jsZip();const z=new JSZip();for(const item of items)z.file(item.name,item.blob);const out=await z.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:2}});anchor.href=objectUrl(out);anchor.download=name;anchor.hidden=false;}
window.addEventListener('beforeunload',release);window.WSBatch={limit,release,initList,render,zip,objectUrl};
})();
