/* WS Tools v100 — ferramentas independentes. Processamento local salvo dados públicos do mapa/CDN. */
(()=>{'use strict';
const slug=document.body.dataset.wsTool;if(!slug||!document.getElementById('ws100-form'))return;
const $=id=>document.getElementById('w-'+id),v=id=>$(id)?.value??'',n=id=>Number(v(id));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(x,d=2)=>Number(x).toLocaleString('pt-BR',{minimumFractionDigits:0,maximumFractionDigits:d});
const money=x=>Number(x).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const line=(a,b)=>`<div class="ws13-result-line"><span>${esc(a)}</span><strong>${esc(b)}</strong></div>`;
const note=t=>`<p class="ws13-result-note">${esc(t)}</p>`;
const badge=(a,b)=>`<p class="ws100-big">${esc(a)}</p>${b?note(b):''}`;
function out(title,html){document.getElementById('ws100-result-title').textContent=title;document.getElementById('ws100-output').innerHTML=html;document.getElementById('ws100-msg').textContent='';}
function status(s,error=false){const x=document.getElementById('ws100-msg');x.textContent=s;x.classList.toggle('error',error);}
function check(cond,msg){if(!cond)throw Error(msg)}
function positive(...keys){for(const id of keys)check(Number.isFinite(n(id))&&n(id)>0,'Informe um número positivo válido para '+id+'.')}
const copyButton=content=>`<button type="button" class="btn btn-outline ws100-copy" data-copy="${esc(content)}">Copiar resultado</button>`;
function download(file,name,type='application/octet-stream'){const url=URL.createObjectURL(file instanceof Blob?file:new Blob([file],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),20000)}
function file(id='arquivo'){const f=$(id)?.files?.[0];check(!!f,'Selecione um arquivo para continuar.');return f}
async function loadScript(src,global){if(global&&window[global])return;await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=()=>reject(Error('Não foi possível carregar a biblioteca. Verifique sua conexão.'));document.head.appendChild(s)});}
async function imageFrom(file){const url=URL.createObjectURL(file);try{return await new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(Error('Imagem inválida ou formato incompatível.'));im.src=url})}finally{setTimeout(()=>URL.revokeObjectURL(url),30000)}}
async function run(){switch(slug){
case 'calculadora-hidratacao':{
 positive('peso');const activity=n('atividade'),extra=activity===60?700:activity===30?350:0;
 const lo=n('peso')*30+extra,hi=n('peso')*35+extra;
 out('Estimativa de hidratação',badge(fmt(lo/1000,2)+' a '+fmt(hi/1000,2)+' L/dia','Faixa ilustrativa. Parte da água ingerida também vem de alimentos.')+line('Estimativa menor',fmt(lo)+' mL/dia')+line('Estimativa maior',fmt(hi)+' mL/dia')+note('Não é prescrição. Consulte orientação específica em caso de restrição hídrica ou doença.'));break;}
case 'calculadora-cintura-altura':{
 positive('cintura','altura');const r=n('cintura')/n('altura');
 out('Relação cintura/altura',badge(fmt(r,3),r<.5?'Abaixo do ponto de referência de 0,50.':'Em 0,50 ou acima; converse com um profissional para avaliação individual.')+line('Cintura',fmt(n('cintura'))+' cm')+line('Altura',fmt(n('altura'))+' cm')+note('Indicador de triagem para adultos, não diagnóstico.'));break;}
case 'calculadora-frequencia-cardiaca':{
 positive('idade');check(n('idade')<=100,'Idade fora do intervalo.');const m=v('formula')==='tanaka'?208-.7*n('idade'):220-n('idade');
 let h=badge(fmt(m,0)+' bpm','Frequência cardíaca máxima estimada');for(const [a,b,name] of [[.5,.6,'Leve'],[.6,.7,'Moderado'],[.7,.85,'Vigoroso'],[.85,.95,'Muito vigoroso']])h+=line(name,fmt(m*a,0)+'–'+fmt(m*b,0)+' bpm');out('Faixas de referência',h+note('As faixas são aproximações e não substituem avaliação física.'));break;}
case 'calculadora-ritmo-corrida':{
 positive('distancia');const secs=n('horas')*3600+n('minutos')*60+n('segundos');check(secs>0,'Informe um tempo maior que zero.');
 const pace=secs/n('distancia');const clock=t=>{const m=Math.floor(t/60),s=Math.round(t%60);return String(m+Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
 out('Seu ritmo médio',badge(clock(pace)+' min/km')+line('Velocidade média',fmt(n('distancia')/(secs/3600),2)+' km/h')+line('Tempo total',clock(secs)+' min')+[5,10,21.0975,42.195].map(x=>line('Tempo estimado para '+fmt(x,3)+' km',clock(pace*x)+' min')).join('')+note('Estimativas supõem o mesmo ritmo em qualquer distância.'));break;}
case 'calculadora-horario-sono':{
 const match=/^(\d{2}):(\d{2})$/.exec(v('hora'));check(match,'Informe um horário HH:MM válido.');const h=+match[1],m=+match[2];check(h<24&&m<60,'Horário inválido.');
 const delta=n('duracao')*60+n('adormecer'),value=(h*60+m+(v('modo')==='dormir'?-delta:delta)+2880)%1440;
 const res=String(Math.floor(value/60)).padStart(2,'0')+':'+String(value%60).padStart(2,'0');
 out(v('modo')==='dormir'?'Hora sugerida de dormir':'Hora sugerida de acordar',badge(res)+line('Descanso planejado',fmt(n('duracao'))+' horas')+line('Tempo para adormecer',fmt(n('adormecer'))+' minutos')+note('O resultado não calcula ciclos reais de sono.'));break;}
case 'simulador-financiamento-imobiliario':{
 positive('valor','prazo');const P=n('valor')-n('entrada'),i=n('taxa')/1200,N=Math.round(n('prazo'));check(P>0,'A entrada deve ser menor que o valor do imóvel.');check(N>=1&&N<=480,'Prazo de 1 a 480 meses.');
 const price=i===0?P/N:P*i/(1-Math.pow(1+i,-N));const totalPrice=price*N,firstSac=P/N+P*i,lastSac=P/N+(P/N)*i,totalSac=P+(P*i*(N+1)/2);
 const h=badge(money(price),'Prestação PRICE estimada (fixa, sem encargos)')+line('Valor financiado',money(P))+line('SAC — primeira parcela',money(firstSac))+line('SAC — última parcela',money(lastSac))+line('SAC — juros totais',money(totalSac-P))+line('PRICE — juros totais',money(totalPrice-P))+line('Diferença estimada de juros (Price − SAC)',money(totalPrice-totalSac))+note('Não inclui seguros, TR, tarifas, despesas cartorárias nem outros encargos.');out('SAC × PRICE',h);break;}
case 'calculadora-rentabilidade-aluguel':{
 positive('valor');const bruto=n('aluguel')*12,liquido=bruto*(1-n('vacancia')/100)-n('despesas')*12-n('anuais');
 out('Retorno estimado',badge(fmt(liquido/n('valor')*100)+'% ao ano','Rentabilidade líquida estimada')+line('Retorno bruto anual',fmt(bruto/n('valor')*100)+'%')+line('Receita anual potencial',money(bruto))+line('Resultado anual estimado',money(liquido))+line('Rendimento médio mensal',money(liquido/12))+note('Sem considerar impostos individuais, valorização e custos de transação.'));break;}
case 'calculadora-comissoes':{
 check(Math.abs(n('a')+n('b')-100)<.00001,'As participações A e B devem somar 100%.');const t=n('valor')*n('taxa')/100;
 out('Divisão da comissão',badge(money(t),'Comissão total do negócio')+line('Parceiro A ('+fmt(n('a'))+'%)',money(t*n('a')/100))+line('Parceiro B ('+fmt(n('b'))+'%)',money(t*n('b')/100)));break;}
case 'calculadora-ponto-equilibrio':{
 positive('preco');const mar=n('preco')-n('variavel');check(mar>0,'O preço de venda deve ser superior ao custo variável.');const un=Math.ceil(n('custos')/mar);
 out('Ponto de equilíbrio',badge(fmt(un,0)+' unidades/mês')+line('Faturamento no ponto de equilíbrio',money(un*n('preco')))+line('Margem de contribuição unitária',money(mar))+line('Margem de contribuição percentual',fmt(mar/n('preco')*100)+'%')+note('Cálculo antes de tributos e outros custos não informados.'));break;}
case 'calculadora-tinta':{
 positive('perimetro','altura','demaos','rendimento');const area=n('perimetro')*n('altura')-n('aberturas');check(area>0,'A área de portas e janelas não pode superar a das paredes.');const l=area*n('demaos')/n('rendimento');
 let g=Math.floor(l/18),small=Math.ceil(Math.max(0,l-18*g)/3.6);if(small>=5){g++;small=0;}out('Quantidade estimada',badge(fmt(l)+' litros')+line('Área a pintar',fmt(area)+' m²')+line('Área total com demãos',fmt(area*n('demaos'))+' m²')+line('Sugestão de embalagens',g+' lata(s) de 18 L e '+small+' lata(s) de 3,6 L')+note('Confira rendimento e rendimento final no rótulo do fabricante.'));break;}
case 'calculadora-pisos':{
 positive('largura','comprimento','placaL','placaC','pecas');const area=n('largura')*n('comprimento'),at=n('placaL')*n('placaC')/1e4,total=area*(1+n('perda')/100),pcs=Math.ceil(total/at),caixas=Math.ceil(pcs/n('pecas'));
 out('Materiais estimados',badge(fmt(caixas,0)+' caixas')+line('Área da superfície',fmt(area)+' m²')+line('Área com perdas',fmt(total)+' m²')+line('Peças estimadas',fmt(pcs,0))+line('Peças disponíveis nas caixas',fmt(caixas*n('pecas'),0))+note('Considere a paginação e condições de assentamento.'));break;}
case 'calculadora-combustivel-viagem':{
 positive('distancia','consumo');const km=n('distancia')*n('retorno'),lit=km/n('consumo'),cost=lit*n('preco');
 out('Custo de viagem',badge(money(cost+n('pedagios')),'Combustível e pedágios')+line('Distância total',fmt(km)+' km')+line('Combustível necessário',fmt(lit)+' litros')+line('Custo de combustível',money(cost))+line('Pedágios',money(n('pedagios'))));break;}
case 'calculadora-anuncios-digitais':{
 positive('impressoes');const imp=n('impressoes'),cl=n('cliques'),cost=n('investimento'),conv=n('conversoes');check(cl<=imp,'Cliques não podem superar impressões.');check(conv<=cl,'Conversões não podem superar cliques.');
 out('Indicadores da campanha',badge(fmt(cl/imp*100)+'% CTR')+line('CPC (custo por clique)',cl?money(cost/cl):'Indefinido')+line('CPM (custo por mil)',money(cost/imp*1000))+line('CPA (custo por aquisição)',conv?money(cost/conv):'Indefinido')+line('Taxa de conversão',cl?fmt(conv/cl*100)+'%':'Indefinida')+line('ROAS',cost?fmt(n('receita')/cost)+'×':'Indefinido')+note('Métricas baseadas exclusivamente nos números informados.'));break;}
case 'idade-caes-gatos':{
 const age=n('anos')+n('meses')/12;check(age>=0&&age<=30,'Idade fora do intervalo esperado.');let equivalent;
 if(v('especie')==='gato'){equivalent=age<=1?15*age:age<=2?15+(age-1)*9:24+(age-2)*4;}
 else{const inc={pequeno:4,medio:5,grande:6,gigante:7}[v('porte')];equivalent=age<=1?15*age:age<=2?15+(age-1)*9:24+(age-2)*inc;}
 let stage=age<1?'Filhote':age<3?'Jovem':age<(v('especie')==='gato'?10:v('porte')==='gigante'?6:8)?'Adulto':'Sênior';
 out('Equivalência aproximada',badge(fmt(equivalent,1)+' anos humanos')+line('Animal',v('especie')==='gato'?'Gato':'Cão')+line('Idade informada',fmt(age,1)+' anos')+line('Fase aproximada',stage)+note('Fórmula ilustrativa. Há diferenças relevantes entre raças, tamanhos e condições de saúde.'));break;}
case 'auditor-metadados-html':{
 const doc=new DOMParser().parseFromString(v('codigo'),'text/html');const meta=key=>doc.querySelector(`meta[name="${key}"]`)?.content||'';const prop=key=>doc.querySelector(`meta[property="${key}"]`)?.content||'';const title=doc.title||'',description=meta('description'),can=doc.querySelector('link[rel="canonical"]')?.href||'',h1=[...doc.querySelectorAll('h1')].map(e=>e.textContent.trim());
 let html=line('Title ('+title.length+' caracteres)',title||'Ausente')+line('Description ('+description.length+' caracteres)',description||'Ausente')+line('Canonical',can||'Ausente')+line('Robots',meta('robots')||'Não declarado')+line('Open Graph title',prop('og:title')||'Ausente')+line('Open Graph image',prop('og:image')||'Ausente')+line('H1 encontrados',h1.length)+line('Idioma',doc.documentElement.lang||'Não declarado');
 html+=note([!title?'Falta title.':'',!description?'Falta description.':'',h1.length!==1?'Revise quantidade de H1.':'',!can?'Considere canonical.':''].filter(Boolean).join(' ')||'Campos essenciais encontrados; avalie também contexto e qualidade do conteúdo.');out('Auditoria do HTML',html);break;}
case 'validador-jsonld':{
 const source=v('codigo').trim().replace(/^<script[^>]*>/i,'').replace(/<\/script>$/i,'');const data=JSON.parse(source);const entries=Array.isArray(data)?data:data['@graph']||[data];let notes=[];
 for(const item of entries){if(!item['@type'])notes.push('Objeto sem @type.');if(!item['@context']&&!data['@context'])notes.push('Objeto sem @context.');if(['LocalBusiness','Product','Person','Article','Organization'].includes(item['@type'])&&!item.name&&!item.headline)notes.push(item['@type']+': informe name ou headline.');if(item['@type']==='Product'&&!item.offers)notes.push('Product: considere informar offers.');}
 out('JSON-LD válido',badge('Sintaxe correta')+line('Objetos identificados',entries.length)+line('Tipos',entries.map(x=>x['@type']||'Não informado').join(', '))+note(notes.length?notes.join(' '):'Nenhum problema básico detectado. Isso não garante resultados avançados no Google.'));break;}
case 'testador-regex':{
 const text=v('texto').slice(0,20000);check(v('texto').length<=20000,'Máximo de 20 mil caracteres.');const flags=[...new Set(v('flags'))].join('');check(/^[gimsuyd]*$/.test(flags),'Flags inválidas.');const re=new RegExp(v('padrao'),flags.includes('g')?flags:flags+'g');let matches=[],m;while((m=re.exec(text))&&matches.length<300){matches.push({index:m.index,value:m[0]});if(!m[0])re.lastIndex++;}
 let result='',last=0;for(const o of matches){result+=esc(text.slice(last,o.index))+'<mark>'+esc(o.value)+'</mark>';last=o.index+o.value.length;}result+=esc(text.slice(last));
 out('Expressão testada',badge(matches.length+' ocorrência(s)')+'<pre class="ws100-pre ws100-match">'+result+'</pre>'+note(matches.length===300?'Exibição limitada às 300 primeiras correspondências.':'Use as flags para controlar maiúsculas, multiline e outros modos.'));break;}
case 'gerador-gradientes-css':{
 const colors=['cor1','cor2','cor3'].map(v);check(colors.every(c=>/^#[a-f\d]{6}$/i.test(c)),'Informe cores no formato #RRGGBB.');const css=v('tipo')==='linear'?`linear-gradient(${n('angulo')}deg, ${colors.join(', ')})`:v('tipo')==='radial'?`radial-gradient(circle, ${colors.join(', ')})`:`conic-gradient(from ${n('angulo')}deg, ${colors.join(', ')})`;
 out('Gradiente pronto','<div class="ws100-gradient" id="ws100-gradient"></div><pre class="ws100-pre">background: '+esc(css)+';</pre>'+copyButton('background: '+css+';'));document.getElementById('ws100-gradient').style.background=css;break;}
case 'calculadora-cientifica':{
 const value=sciEvaluate(v('expr'),v('angulo')==='graus');check(Number.isFinite(value),'Resultado não finito. Revise a expressão.');
 out('Expressão calculada',badge(fmt(value,10))+copyButton(String(value))+line('Expressão',v('expr')));break;}
case 'metadados-pdf':await pdfMetadata();break;
case 'metadados-office':await officeMetadata();break;
case 'metadados-video':await videoMetadata();break;
case 'leitor-qr-code':await qrReader();break;
case 'criador-gif-animado':await animatedGIF();break;
case 'gerador-graficos':await makeChart();break;
case 'estados-do-brasil':await statesSearch();break;
default:throw Error('Ferramenta não implementada: '+slug);
}}
const f=document.getElementById('ws100-form');f.addEventListener('submit',async e=>{e.preventDefault();const btn=f.querySelector('[type=submit]');if(btn.disabled)return;
 if(window.WSUsage&&!window.WSUsage.can())return;btn.disabled=true;btn.textContent='Processando…';
 try{await run();if(window.WSUsage)window.WSUsage.consume();}
 catch(e){status(e.message||String(e),true);}finally{btn.disabled=false;btn.textContent='Processar resultado ↗';}
});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-copy]');if(!b)return;try{await navigator.clipboard.writeText(b.dataset.copy);status('Copiado!')}catch{status('Copie o conteúdo manualmente no resultado.',true)}});
// Expressões matemáticas: parser recursivo; não usa eval/new Function.
function sciEvaluate(source,degrees){
 let s=source.toLowerCase().replace(/,/g,'.').replace(/[×·]/g,'*').replace(/[÷]/g,'/').replace(/[−]/g,'-').replace(/π/g,'pi').replace(/\s+/g,'');
 const tokens=s.match(/(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|[a-z]+|[()+*\/^!%-]/g)||[];check(tokens.join('')===s&&tokens.length<=180,'Expressão inválida ou longa demais.');let i=0;const peek=()=>tokens[i],eat=x=>{if(peek()===x){i++;return true}return false};
 function expression(){let x=term();while(peek()==='+'||peek()==='-'){const op=tokens[i++];const y=term();x=op==='+'?x+y:x-y;}return x;}
 function term(){let x=power();while(peek()==='*'||peek()==='/'){let op=tokens[i++],y=power();x=op==='*'?x*y:x/y;}return x;}
 function power(){let x=unary();if(eat('^'))x=Math.pow(x,power());return x;}
 function unary(){if(eat('-'))return -unary();if(eat('+'))return unary();return postfix();}
 function postfix(){let x=atom();while(peek()==='!'||peek()==='%'){if(eat('%'))x/=100;else{eat('!');check(Number.isInteger(x)&&x>=0&&x<=170,'Fatorial exige inteiro entre 0 e 170.');let z=1;for(let k=2;k<=x;k++)z*=k;x=z;}}return x;}
 function atom(){if(eat('(')){let z=expression();check(eat(')'),'Feche os parênteses.');return z;}let t=tokens[i++];check(t!==undefined,'Expressão incompleta.');if(t==='pi')return Math.PI;if(t==='e')return Math.E;if(/^\d|^\.\d/.test(t))return Number(t);check(['sin','cos','tan','asin','acos','atan','sqrt','log','ln','abs','exp'].includes(t),'Função desconhecida: '+t);
 check(eat('('),'Use parênteses após '+t);let x=expression();check(eat(')'),'Feche a função '+t);const rad=degrees?x*Math.PI/180:x;let result={sin:()=>Math.sin(rad),cos:()=>Math.cos(rad),tan:()=>Math.tan(rad),asin:()=>degrees?Math.asin(x)*180/Math.PI:Math.asin(x),acos:()=>degrees?Math.acos(x)*180/Math.PI:Math.acos(x),atan:()=>degrees?Math.atan(x)*180/Math.PI:Math.atan(x),sqrt:()=>Math.sqrt(x),log:()=>Math.log10(x),ln:()=>Math.log(x),abs:()=>Math.abs(x),exp:()=>Math.exp(x)}[t]();return result;}
 check(tokens.length>0,'Digite uma expressão.');const result=expression();check(i===tokens.length,'Revise a sintaxe da expressão.');return result;
}
async function pdfMetadata(){
 const f=file();check(f.size<60e6,'Use PDF de até 60 MB.');await loadScript('https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js','PDFLib');
 const pdf=await PDFLib.PDFDocument.load(await f.arrayBuffer(),{updateMetadata:false});
 const facts=[['Arquivo',f.name],['Páginas',pdf.getPageCount()],['Título',pdf.getTitle()||'Não informado'],['Autor',pdf.getAuthor()||'Não informado'],['Assunto',pdf.getSubject()||'Não informado'],['Criador',pdf.getCreator()||'Não informado'],['Produtor',pdf.getProducer()||'Não informado'],['Palavras-chave',(pdf.getKeywords()||'Não informado')]];
 let markup=facts.map(x=>line(...x)).join('');
 if(v('acao')!=='ler'){
  if(v('acao')==='limpar'){pdf.setTitle('');pdf.setAuthor('');pdf.setSubject('');pdf.setKeywords([]);pdf.setCreator('');pdf.setProducer('');}
  else {if(v('titulo').trim())pdf.setTitle(v('titulo').trim());if(v('autor').trim())pdf.setAuthor(v('autor').trim());if(v('assunto').trim())pdf.setSubject(v('assunto').trim());}
  const bytes=await pdf.save({updateFieldAppearances:false});download(bytes,'ws-'+f.name,'application/pdf');markup+=note('Cópia atualizada enviada para download. Confira o PDF final. Alteração de propriedades não equivale a anonimização forense.');
 }
 out('Propriedades do documento',markup);
}
async function officeMetadata(){
 const f=file();check(/\.(docx|xlsx|pptx)$/i.test(f.name),'Use DOCX, XLSX ou PPTX.');check(f.size<60e6,'Use arquivo de até 60 MB.');
 await loadScript('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js','JSZip');const zip=await JSZip.loadAsync(f);check(!!zip.file('docProps/core.xml'),'Nenhuma propriedade core.xml encontrada no arquivo.');
 const xml=new DOMParser().parseFromString(await zip.file('docProps/core.xml').async('string'),'application/xml');check(!xml.querySelector('parsererror'),'Arquivo de metadados inválido.');
 const keys=[['Título','title'],['Autor','creator'],['Última modificação por','lastModifiedBy'],['Assunto','subject'],['Descrição','description'],['Palavras-chave','keywords'],['Categoria','category'],['Criado em','created'],['Modificado em','modified']];
 const props=keys.map(([label,key])=>{const elt=[...xml.getElementsByTagName('*')].find(x=>x.localName===key);return[label,elt?.textContent||'Não informado']});
 out('Metadados Office',line('Nome do arquivo',f.name)+props.map(x=>line(...x)).join('')+note('Apenas consulta. Para limpar propriedades internas, utilize as opções de inspeção do aplicativo Office.'));
}
async function videoMetadata(){
 const f=file();const url=URL.createObjectURL(f);const vid=document.createElement('video');vid.preload='metadata';vid.muted=true;
 try{
  const info=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('O navegador não conseguiu ler este formato de vídeo.')),12000);vid.onloadedmetadata=()=>{clearTimeout(timer);resolve({width:vid.videoWidth,height:vid.videoHeight,duration:vid.duration})};vid.onerror=()=>{clearTimeout(timer);reject(Error('Formato de vídeo não suportado pelo navegador.'))};vid.src=url});
  out('Propriedades do vídeo',line('Arquivo',f.name)+line('Tipo MIME',f.type||'Não identificado')+line('Tamanho',fmt(f.size/1048576)+' MB')+line('Resolução',info.width+' × '+info.height+' px')+line('Duração',Number.isFinite(info.duration)?fmt(info.duration)+' segundos':'Não disponível')+line('Última modificação local',new Date(f.lastModified).toLocaleString('pt-BR'))+note('Codec, FPS real e data original de gravação não são garantidos pelos metadados do navegador.'));
 }finally{vid.removeAttribute('src');vid.load();URL.revokeObjectURL(url);}
}
async function decodeQR(canvas){
 const ctx=canvas.getContext('2d',{willReadFrequently:true}),data=ctx.getImageData(0,0,canvas.width,canvas.height);
 if('BarcodeDetector' in window){try{const detector=new BarcodeDetector({formats:['qr_code']});const found=await detector.detect(canvas);if(found.length)return found[0].rawValue}catch{}}
 await loadScript('https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js','jsQR');const code=window.jsQR(data.data,canvas.width,canvas.height,{inversionAttempts:'attemptBoth'});return code?.data||'';
}
function qrResult(data){let h=badge('QR Code reconhecido')+'<pre class="ws100-pre">'+esc(data)+'</pre>'+copyButton(data);
 try{const url=new URL(data);if(['https:','http:'].includes(url.protocol))h+=`<p><a class="btn btn-outline" href="${esc(data)}" target="_blank" rel="noopener noreferrer">Abrir link com cuidado ↗</a></p>`}catch{}
 out('Conteúdo do QR Code',h+note('Antes de abrir um endereço, confira se o domínio é confiável.'));
}
let stream=null;
async function qrReader(){
 if(v('modo')==='camera'){
  check(!!navigator.mediaDevices?.getUserMedia,'Este navegador não oferece acesso à câmera por HTTPS.');
  if(stream)stream.getTracks().forEach(t=>t.stop());stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
  const video=document.createElement('video');video.setAttribute('playsinline','');video.muted=true;video.autoplay=true;video.srcObject=stream;
  out('Câmera ativa','<p>Aponte a câmera para um QR Code. A leitura termina automaticamente ao reconhecer o código.</p><div id="ws100-camera"></div><button type="button" class="btn btn-outline" id="ws100-stop-camera">Desligar câmera</button>');document.getElementById('ws100-camera').appendChild(video);
  const stop=()=>{if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}clearInterval(timer);};document.getElementById('ws100-stop-camera').addEventListener('click',()=>{stop();out('Câmera desligada',note('Escolha outra imagem ou inicie a câmera novamente.'))});
  await video.play();let busy=false;const canvas=document.createElement('canvas');const timer=setInterval(async()=>{if(busy||!stream||!video.videoWidth)return;busy=true;try{canvas.width=video.videoWidth;canvas.height=video.videoHeight;canvas.getContext('2d').drawImage(video,0,0);const data=await decodeQR(canvas);if(data){stop();qrResult(data)}}catch(e){status(e.message,true);stop()}finally{busy=false}},350);window.addEventListener('pagehide',stop,{once:true});return;
 }
 const f=file();const im=await imageFrom(f),canvas=document.createElement('canvas');canvas.width=im.naturalWidth;canvas.height=im.naturalHeight;check(canvas.width*canvas.height<20e6,'Imagem grande demais.');canvas.getContext('2d').drawImage(im,0,0);const decoded=await decodeQR(canvas);check(!!decoded,'Nenhum QR Code foi detectado nesta imagem.');qrResult(decoded);
}
// Gráficos SVG nativos, com exportação PNG/SVG.
async function makeChart(){
 const data=v('dados').trim().split(/\n/).filter(Boolean).map(line=>{const ix=line.lastIndexOf(',');check(ix>0,'Use o formato Categoria,valor.');const name=line.slice(0,ix).trim(),value=Number(line.slice(ix+1).trim().replace(',','.'));check(name&&Number.isFinite(value)&&value>=0,'Valores devem ser números não negativos.');return{name,value}});
 check(data.length>0&&data.length<=30,'Informe de 1 a 30 linhas.');check(data.some(x=>x.value>0),'Informe pelo menos um valor positivo.');const type=v('tipo'),title=v('titulo').slice(0,90),W=820,H=500,fill=['#55cdbb','#facd71','#fa9fb8','#92b9ff','#ba9ef7','#d0e5ef','#70e0de','#fcb18b'];
 let body=`<rect width="820" height="500" fill="#0e1d31"/><text x="410" y="38" text-anchor="middle" fill="#f4f7ff" font-size="22" font-weight="700">${esc(title)}</text>`;
 if(type==='pie'){
  const tot=data.reduce((a,b)=>a+b.value,0);let ang=-Math.PI/2;for(let i=0;i<data.length;i++){const d=data[i],r=d.value/tot,delta=2*Math.PI*r;if(r<=0)continue;const x1=310+150*Math.cos(ang),y1=240+150*Math.sin(ang),x2=310+150*Math.cos(ang+delta),y2=240+150*Math.sin(ang+delta);body+=r>=.999999?`<circle cx="310" cy="240" r="150" fill="${fill[i%fill.length]}"/>`:`<path d="M 310 240 L ${x1} ${y1} A 150 150 0 ${delta>Math.PI?1:0} 1 ${x2} ${y2} Z" fill="${fill[i%fill.length]}"/>`;ang+=delta;}
  data.forEach((d,i)=>{const y=80+i*24;body+=`<rect x="508" y="${y}" width="12" height="12" fill="${fill[i%fill.length]}"/><text x="528" y="${y+11}" font-size="13" fill="#f4f7ff">${esc(d.name.slice(0,21))}: ${esc(fmt(d.value,1))}</text>`});
 }else{
  const max=Math.max(...data.map(x=>x.value))*1.1,left=60,right=790,top=85,bottom=410,plotH=bottom-top,step=(right-left)/data.length;
  for(let j=0;j<=4;j++){const y=bottom-j*plotH/4;body+=`<line x1="${left}" y1="${y}" x2="${right}" y2="${y}" stroke="#33465c"/><text x="51" y="${y+4}" text-anchor="end" fill="#adbed4" font-size="12">${esc(fmt(max*j/4,1))}</text>`}
  let prev=null;data.forEach((d,i)=>{const x=left+step*(i+.5),y=bottom-d.value/max*plotH,label=esc(d.name.slice(0,12));
   if(type==='bar'){body+=`<rect x="${x-step*.33}" y="${y}" width="${step*.66}" height="${bottom-y}" rx="4" fill="${fill[i%fill.length]}"/>`}
   else{if(prev)body+=`<line x1="${prev[0]}" y1="${prev[1]}" x2="${x}" y2="${y}" stroke="#63d8cb" stroke-width="3"/>`;body+=`<circle cx="${x}" cy="${y}" r="5" fill="#facd71"/>`;prev=[x,y]}
   body+=`<text x="${x}" y="${bottom+22}" text-anchor="middle" font-size="${data.length>12?9:12}" fill="#b6c8e0">${label}</text>`
  });
 }
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`;
 out('Seu gráfico','<div class="ws100-chart">'+svg+'</div><div class="ws100-actions"><button type="button" class="btn btn-outline" id="ws100-svg">Baixar SVG</button><button type="button" class="btn btn-outline" id="ws100-png">Baixar PNG</button></div>');
 document.getElementById('ws100-svg').onclick=()=>download(svg,'grafico-ws.svg','image/svg+xml');
 document.getElementById('ws100-png').onclick=async()=>{try{const im=new Image();const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=url});const c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(im,0,0);URL.revokeObjectURL(url);c.toBlob(b=>b&&download(b,'grafico-ws.png','image/png'),'image/png')}catch(e){status('Não foi possível exportar o PNG.',true)}};
}
// Encoder GIF89a 256 cores RGB332 + LZW, sem upload, até 10 quadros.
function gifEncode(frames,W,H,ms){
 const bytes=[];const push=(...nums)=>nums.forEach(x=>bytes.push(x&255));const u16=n=>push(n,n>>8),str=s=>[...s].forEach(c=>push(c.charCodeAt(0)));
 str('GIF89a');u16(W);u16(H);push(0xF7,0,0);
 for(let i=0;i<256;i++)push(((i>>5)&7)*255/7|0,((i>>2)&7)*255/7|0,(i&3)*255/3|0);
 push(0x21,0xFF,11);str('NETSCAPE2.0');push(3,1);u16(0);push(0);
 const compressed=indices=>{
  let dict=new Map(),codeSize=9,nextCode=258,clear=256,end=257,buffer=0,bits=0,out=[];
  function write(code){buffer|=(code<<bits);bits+=codeSize;while(bits>=8){out.push(buffer&255);buffer>>>=8;bits-=8}}
  const reset=()=>{dict=new Map();nextCode=258;codeSize=9;};write(clear);let w=String(indices[0]);
  for(let j=1;j<indices.length;j++){
   const k=indices[j],key=w+','+k;
   if(dict.has(key)){w=key;continue;}
   write(w.includes(',')?dict.get(w):Number(w));
   if(nextCode<4096){dict.set(key,nextCode++);if(nextCode===(1<<codeSize)+1&&codeSize<12)codeSize++;}
   else{write(clear);reset();}
   w=String(k);
  }
  write(w.includes(',')?dict.get(w):Number(w));write(end);if(bits>0)out.push(buffer&255);return out;
 };
 for(const pixels of frames){push(0x21,0xF9,4,0x04);u16(Math.round(ms/10));push(0,0);push(0x2C);u16(0);u16(0);u16(W);u16(H);push(0);push(8);
  const encoded=compressed(pixels);for(let j=0;j<encoded.length;j+=255){const part=encoded.slice(j,j+255);push(part.length,...part);}push(0);
 }
 push(0x3B);return new Blob([new Uint8Array(bytes)],{type:'image/gif'});
}
async function animatedGIF(){
 const files=[...$('arquivos').files];check(files.length>=2&&files.length<=10,'Escolha de 2 a 10 imagens.');positive('largura','duracao');
 const W=Math.min(900,Math.floor(n('largura'))),H=Math.round(W*3/4),frames=[];
 for(const f of files){const im=await imageFrom(f),canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);const scale=Math.min(W/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*scale,h=im.naturalHeight*scale;ctx.drawImage(im,(W-w)/2,(H-h)/2,w,h);
 const rgba=ctx.getImageData(0,0,W,H).data,pixels=new Uint8Array(W*H);for(let i=0;i<pixels.length;i++){const k=i*4;pixels[i]=((rgba[k]>>5)<<5)|((rgba[k+1]>>5)<<2)|(rgba[k+2]>>6)}frames.push(pixels);
 }
 const result=gifEncode(frames,W,H,n('duracao'));const src=URL.createObjectURL(result);
 out('GIF criado',badge(fmt(result.size/1024,0)+' KB')+`<img class="ws100-gif-preview" alt="Prévia do GIF animado" src="${src}">`+'<button type="button" class="btn btn-outline" id="ws100-gif-download">Baixar GIF animado</button>'+note('Arquivo processado localmente em cores reduzidas para GIF.'));
 document.getElementById('ws100-gif-download').onclick=()=>download(result,'animacao-ws.gif','image/gif');setTimeout(()=>URL.revokeObjectURL(src),120000);
}
const STATES=[
['AC','Acre','Rio Branco','Norte','12','acreano'],['AL','Alagoas','Maceió','Nordeste','27','alagoano'],['AP','Amapá','Macapá','Norte','16','amapaense'],['AM','Amazonas','Manaus','Norte','13','amazonense'],['BA','Bahia','Salvador','Nordeste','29','baiano'],['CE','Ceará','Fortaleza','Nordeste','23','cearense'],['DF','Distrito Federal','Brasília','Centro-Oeste','53','brasiliense'],['ES','Espírito Santo','Vitória','Sudeste','32','capixaba'],['GO','Goiás','Goiânia','Centro-Oeste','52','goiano'],['MA','Maranhão','São Luís','Nordeste','21','maranhense'],['MT','Mato Grosso','Cuiabá','Centro-Oeste','51','mato-grossense'],['MS','Mato Grosso do Sul','Campo Grande','Centro-Oeste','50','sul-mato-grossense'],['MG','Minas Gerais','Belo Horizonte','Sudeste','31','mineiro'],['PA','Pará','Belém','Norte','15','paraense'],['PB','Paraíba','João Pessoa','Nordeste','25','paraibano'],['PR','Paraná','Curitiba','Sul','41','paranaense'],['PE','Pernambuco','Recife','Nordeste','26','pernambucano'],['PI','Piauí','Teresina','Nordeste','22','piauiense'],['RJ','Rio de Janeiro','Rio de Janeiro','Sudeste','33','fluminense'],['RN','Rio Grande do Norte','Natal','Nordeste','24','potiguar'],['RS','Rio Grande do Sul','Porto Alegre','Sul','43','gaúcho'],['RO','Rondônia','Porto Velho','Norte','11','rondoniense'],['RR','Roraima','Boa Vista','Norte','14','roraimense'],['SC','Santa Catarina','Florianópolis','Sul','42','catarinense'],['SP','São Paulo','São Paulo','Sudeste','35','paulista'],['SE','Sergipe','Aracaju','Nordeste','28','sergipano'],['TO','Tocantins','Palmas','Norte','17','tocantinense']
];
const stateBySigla=Object.fromEntries(STATES.map(x=>[x[0],x]));let activeState=null;
const metricCache=new Map();
async function loadStateMetrics(st){
 const id=st[4],key=st[0];let req=metricCache.get(key);
 if(!req){req=Promise.allSettled([
  fetch('https://servicodados.ibge.gov.br/api/v3/agregados/4714/periodos/2022/variaveis/93%7C6318?localidades=N3%5B'+id+'%5D').then(r=>{if(!r.ok)throw Error('IBGE indisponível');return r.json()}),
  fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados/'+id+'/municipios').then(r=>{if(!r.ok)throw Error('IBGE indisponível');return r.json()})
 ]);metricCache.set(key,req)}
 const results=await req;if(activeState!==key)return;
 const el=document.getElementById('ws100-uf-metrics');if(!el)return;
 let pop=null,area=null,municipios=null;
 if(results[0].status==='fulfilled')for(const variable of results[0].value){
  const serie=variable.resultados?.flatMap(x=>x.series||[]).find(x=>String(x.localidade?.id)===id)?.serie;
  const raw=serie?.['2022'];if(raw&&raw!=='-'&&Number.isFinite(Number(raw))){if(String(variable.id)==='93')pop=Number(raw);if(String(variable.id)==='6318')area=Number(raw)}
 }
 if(results[1].status==='fulfilled'&&Array.isArray(results[1].value))municipios=results[1].value.length;
 el.innerHTML=line('População residente (Censo 2022)',pop===null?'Dado indisponível':fmt(pop,0)+' habitantes')+line('Área territorial (2022)',area===null?'Dado indisponível':fmt(area,2)+' km²')+line('Municípios (cadastro IBGE)',municipios===null?'Dado indisponível':fmt(municipios,0))+note('Fontes: API de Agregados e API de Localidades do IBGE. Ano indicado em cada campo.');
}

const normal=s=>s.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function stateCard(st){
 activeState=st[0];const h=badge(st[1]) +line('Sigla',st[0])+line('Capital',st[2])+line('Região',st[3])+line('Código da UF no IBGE',st[4])+line('Gentílico',st[5])+`<p class="ws100-source"><a target="_blank" rel="noopener noreferrer" href="https://cidades.ibge.gov.br/brasil/${st[0].toLowerCase()}/panorama">Ver população, área e indicadores atualizados no IBGE ↗</a></p>`;
 out('Ficha da UF',h+'<div id="ws100-uf-metrics">'+note('Consultando dados do IBGE…')+'</div>');loadStateMetrics(st).catch(()=>{const el=document.getElementById('ws100-uf-metrics');if(el&&activeState===st[0])el.innerHTML=note('Não foi possível consultar os indicadores agora. Consulte o link oficial acima.');});
 document.querySelectorAll('[data-uf]').forEach(x=>{const active=x.dataset.uf===st[0];x.classList.toggle('ws100-active',active);x.setAttribute('aria-pressed',String(active))});
}
function fillStates(){
 const query=normal(v('busca').trim()),region=v('regiao');const filtered=STATES.filter(s=>(region==='todas'||s[3]===region)&&(!query||[s[0],s[1],s[2],s[3],s[5]].some(x=>normal(x).includes(query))));
 const list=document.getElementById('ws100-uf-list');if(list)list.innerHTML=filtered.map(s=>`<button class="ws100-uf-chip" type="button" aria-pressed="${activeState===s[0]}" data-uf="${s[0]}">${esc(s[0])} <small>${esc(s[1])}</small></button>`).join('')||'<p>Nenhum estado encontrado.</p>';
 if(filtered.length===1)stateCard(filtered[0]);
 document.querySelectorAll('path[data-uf]').forEach(x=>x.classList.toggle('ws100-map-muted',!filtered.some(s=>s[0]===x.dataset.uf)));
}
// Canvas vetorial com cada UF clicável, mantendo fallback acessível no catálogo de UFs.
async function drawUFMap(){
 const host=document.getElementById('ws100-map');if(!host)return;
 try{
 const r=await fetch('https://cdn.jsdelivr.net/gh/henriquemalvar/br-geojson@main/dist/estados.geojson');check(r.ok,'Não foi possível carregar as malhas.');const geo=await r.json();check(geo.features?.length===27,'Conjunto de malhas incompleto.');
 const coords=[];for(const f of geo.features){const geometry=f.geometry;const polys=geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates;for(const polygon of polys)for(const ring of polygon)coords.push(...ring)}
 const minLon=Math.min(...coords.map(p=>p[0])),maxLon=Math.max(...coords.map(p=>p[0])),minLat=Math.min(...coords.map(p=>p[1])),maxLat=Math.max(...coords.map(p=>p[1]));
 const scale=Math.min(850/(maxLon-minLon),800/(maxLat-minLat)),x=p=>25+(p[0]-minLon)*scale,y=p=>25+(maxLat-p[1])*scale;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 940 860');svg.setAttribute('aria-label','Mapa clicável dos estados brasileiros');svg.setAttribute('role','group');
 for(const f of geo.features){const code=f.properties?.sigla;check(!!stateBySigla[code],'Sigla de UF não identificada.');const geom=f.geometry,polys=geom.type==='Polygon'?[geom.coordinates]:geom.coordinates;
  const d=polys.map(p=>p.map(ring=>ring.map((pt,i)=>(i?'L':'M')+x(pt).toFixed(1)+' '+y(pt).toFixed(1)).join(' ')+' Z').join(' ')).join(' ');
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',d);path.setAttribute('data-uf',code);path.setAttribute('tabindex','0');path.setAttribute('role','button');path.setAttribute('aria-label',stateBySigla[code][1]);
  const title=document.createElementNS('http://www.w3.org/2000/svg','title');title.textContent=stateBySigla[code][1];path.append(title);svg.append(path);
  const activate=()=>stateCard(stateBySigla[code]);path.addEventListener('click',activate);path.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate()}});
 }
 host.replaceChildren(svg);fillStates();
 }catch(e){host.textContent='Mapa interativo temporariamente indisponível. A lista das 27 UFs continua acessível.';}
}
async function statesSearch(){fillStates();const query=normal(v('busca')),region=v('regiao');const found=STATES.filter(s=>(region==='todas'||s[3]===region)&&(!query||s.some(item=>normal(item).includes(query))));
 if(!found.length)out('Nenhum resultado',note('Revise a busca ou selecione outra região.'));
 else if(found.length===1)stateCard(found[0]);else out('Estados encontrados',badge(found.length+' UFs')+note('Selecione um estado no mapa ou na lista para conhecer sua ficha.'));
}
if(slug==='estados-do-brasil'){
 const extra=document.getElementById('w-extra');extra.innerHTML='<h3>Mapa interativo do Brasil</h3><div class="ws100-br-map" id="ws100-map">Carregando mapa…</div><h3>Selecione uma UF</h3><div class="ws100-uf-list" id="ws100-uf-list"></div>';
 extra.addEventListener('click',e=>{const b=e.target.closest('button[data-uf]');if(b)stateCard(stateBySigla[b.dataset.uf])});
 $('busca').addEventListener('input',fillStates);$('regiao').addEventListener('change',fillStates);fillStates();drawUFMap();
}
if(slug==='calculadora-cientifica'){
 const area=document.getElementById('w-extra');area.innerHTML='<div class="ws100-keypad" aria-label="Teclado científico">'+['7','8','9','÷','sin(','4','5','6','×','cos(','1','2','3','−','tan(','0','.','π','+','sqrt(','(',')','^','!','log(','ln(','%','C','←','e'].map(c=>`<button type="button" data-key="${esc(c)}">${esc(c)}</button>`).join('')+'</div>';
 area.addEventListener('click',e=>{const btn=e.target.closest('button[data-key]');if(!btn)return;const inp=$('expr'),key=btn.dataset.key;if(key==='C')inp.value='';else if(key==='←')inp.value=inp.value.slice(0,-1);else inp.value+=key;inp.focus()});
}
})();
