
const $ = id => document.getElementById(id);
const state = { mode:'music', records:[], active:-1, libs:{}, loading:false, results:[] };
const audioExt = new Set(['mp3','mp2','aac','flac','m4a','m4b','mp4','aax','ogg','oga','opus','spx','wav','aif','aiff','aifc','mpc','wv','ape','tta','dsf','dff','dsdiff','wma','asf','mka','mkv','webm','mod','s3m','xm','it','shn']);
const imageExt = new Set(['jpg','jpeg','tif','tiff','png','webp','heic','heif','avif','gif','bmp','dng','cr2','cr3','nef','arw','orf','rw2','psd']);
const extOf = name => (name.split('.').pop()||'').toLowerCase();
const fmtBytes = n => n < 1024 ? n+' B' : n < 1048576 ? (n/1024).toFixed(1)+' KB' : (n/1048576).toFixed(2)+' MB';
const safeName = s => s.replace(/[\\/:*?"<>|]+/g,'_');
const splitValues = s => s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
const setStatus = (message,kind='') => { const el=$('status'); el.textContent=message; el.className='status'+(kind?' '+kind:''); };
const escapeHTML = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const modeLabel = () => state.mode==='music'?'música':'imagem';

async function importTagLibFrom(base){
  const [fileRef,byteVector,variant] = await Promise.all([
    import(base + '/fileRef.js'),
    import(base + '/byteVector.js'),
    import(base + '/toolkit/variant.js')
  ]);
  if(!fileRef.FileRef || !byteVector.ByteVector || !variant.Variant) {
    throw new Error('O CDN respondeu, mas não entregou os módulos esperados do TagLib-TS.');
  }
  return {FileRef:fileRef.FileRef,ByteVector:byteVector.ByteVector,Variant:variant.Variant};
}
function loadAudioLib(){
  if(!state.libs.audio) state.libs.audio = (async()=>{
    const bases = [
      'https://esm.sh/@dantheman827/taglib-ts@0.1.5',
      'https://cdn.jsdelivr.net/npm/@dantheman827/taglib-ts@0.1.5'
    ];
    let lastError;
    for(const base of bases){
      try { return await importTagLibFrom(base); }
      catch(error){ lastError=error; }
    }
    throw new Error('Não foi possível carregar o editor de metadados de áudio. Verifique a conexão e tente novamente. Detalhe: '+(lastError?.message||'CDNs indisponíveis.'));
  })();
  return state.libs.audio;
}
function loadExifLib(){
  if(!state.libs.exif) state.libs.exif = import('https://esm.sh/@colorhythm/exiftool-wasm@1.0.9?bundle');
  return state.libs.exif;
}
function showQueue(){
  const box=$('queue');box.replaceChildren();
  state.records.forEach((r,i)=>{
    const b=document.createElement('button');b.type='button';b.className='queue-item'+(i===state.active?' active':'');
    const status=r.output?'✓':r.error?'!':r.loaded?'•':'○';
    b.innerHTML='<span class="'+(r.output?'q-status':r.error?'q-fail':'')+'">'+status+'</span><span>'+escapeHTML(r.file.name)+'</span>';
    b.title=r.file.name;b.addEventListener('click',()=>loadRecord(i));box.appendChild(b);
  });
}
function clearEditor(){
  $('editor').hidden=true;$('fields').replaceChildren();$('file-stats').replaceChildren();$('results').replaceChildren();
  $('cover-panel').hidden=true;$('remove-gps').hidden=true;$('add-panel').hidden=true;
}
const musicFieldPresets = [
  {group:'Identificação',items:[
    ['Título','TITLE'],['Artista','ARTIST'],['Artista do álbum','ALBUMARTIST'],['Álbum','ALBUM'],
    ['Gênero','GENRE'],['Ano / data','DATE'],['Número da faixa','TRACKNUMBER'],['Número do disco','DISCNUMBER'],
    ['Comentário','COMMENT'],['Descrição','DESCRIPTION'],['Subtítulo','SUBTITLE'],['Agrupamento','GROUPING']
  ]},
  {group:'Créditos e produção',items:[
    ['Compositor','COMPOSER'],['Produtor','PRODUCER'],['Gravadora / selo','LABEL'],['Editora / publisher','PUBLISHER'],
    ['Regente','CONDUCTOR'],['Intérprete','PERFORMER'],['Arranjador','ARRANGER'],['Engenheiro de áudio','ENGINEER'],
    ['Direitos autorais','COPYRIGHT'],['Idioma','LANGUAGE']
  ]},
  {group:'Informações musicais',items:[
    ['BPM','BPM'],['Tom musical','INITIALKEY'],['Letras','LYRICS'],['ISRC','ISRC'],
    ['Obra / composição','WORK'],['Mood / atmosfera','MOOD']
  ]},
  {group:'Identificadores',items:[
    ['MusicBrainz — ID da faixa','MUSICBRAINZ_TRACKID'],['MusicBrainz — ID do álbum','MUSICBRAINZ_ALBUMID'],
    ['MusicBrainz — ID do artista','MUSICBRAINZ_ARTISTID'],['AcoustID','ACOUSTID_ID']
  ]}
];
const imageFieldPresets = [
  {group:'EXIF — autoria e descrição',items:[
    ['Autor / fotógrafo','EXIF:Artist'],['Direitos autorais','EXIF:Copyright'],['Descrição da imagem','EXIF:ImageDescription'],
    ['Comentário do usuário','EXIF:UserComment'],['Data original','EXIF:DateTimeOriginal'],['Data de digitalização','EXIF:DateTimeDigitized']
  ]},
  {group:'EXIF — equipamento',items:[
    ['Fabricante da câmera','EXIF:Make'],['Modelo da câmera','EXIF:Model'],['Modelo da lente','EXIF:LensModel'],
    ['Software utilizado','EXIF:Software'],['Orientação','EXIF:Orientation']
  ]},
  {group:'IPTC — publicação',items:[
    ['Título / nome do objeto','IPTC:ObjectName'],['Manchete','IPTC:Headline'],['Legenda / descrição','IPTC:Caption-Abstract'],
    ['Palavras-chave','IPTC:Keywords'],['Autor / crédito','IPTC:By-line'],['Função do autor','IPTC:By-lineTitle'],
    ['Crédito','IPTC:Credit'],['Fonte','IPTC:Source'],['Aviso de direitos autorais','IPTC:CopyrightNotice'],
    ['Instruções especiais','IPTC:SpecialInstructions']
  ]},
  {group:'IPTC — localização',items:[
    ['Cidade','IPTC:City'],['Estado / província','IPTC:Province-State'],['País','IPTC:Country-PrimaryLocationName'],
    ['Data de criação','IPTC:DateCreated']
  ]},
  {group:'XMP — descrição e direitos',items:[
    ['Título XMP','XMP-dc:Title'],['Descrição XMP','XMP-dc:Description'],['Criador / autor XMP','XMP-dc:Creator'],
    ['Direitos XMP','XMP-dc:Rights'],['Assunto / palavras-chave XMP','XMP-dc:Subject']
  ]},
  {group:'XMP — organização',items:[
    ['Avaliação (0 a 5 estrelas)','XMP-xmp:Rating'],['Rótulo','XMP-xmp:Label'],['Data de criação XMP','XMP-xmp:CreateDate'],
    ['Crédito editorial','XMP-photoshop:Credit'],['Manchete editorial','XMP-photoshop:Headline'],
    ['Cidade editorial','XMP-photoshop:City'],['País editorial','XMP-photoshop:Country'],['Instruções editoriais','XMP-photoshop:Instructions']
  ]},
  {group:'GPS — localização',items:[
    ['Latitude GPS','GPS:GPSLatitude'],['Longitude GPS','GPS:GPSLongitude'],['Altitude GPS','GPS:GPSAltitude'],
    ['Data GPS','GPS:GPSDateStamp'],['Horário GPS','GPS:GPSTimeStamp']
  ]}
];
function populatePresetFields(){
  const select=$('preset-field');
  if(!select)return;
  select.replaceChildren();
  const first=document.createElement('option');first.value='';first.textContent='Selecione um campo para inserir em branco…';select.appendChild(first);
  const groups=state.mode==='music'?musicFieldPresets:imageFieldPresets;
  groups.forEach(group=>{
    const optgroup=document.createElement('optgroup');optgroup.label=group.group;
    group.items.forEach(([label,key])=>{
      const option=document.createElement('option');option.value=key;option.textContent=label+' — '+key;option.dataset.label=label;optgroup.appendChild(option);
    });
    select.appendChild(optgroup);
  });
}
function addBlankMetadataField(key,label){
  if(!key){setStatus('Escolha um campo na lista.','error');return false;}
  const existing=getRowsFromUI();
  const found=existing.find(row=>row.key.toLowerCase()===key.toLowerCase());
  if(found){
    const card=Array.from($('fields').querySelectorAll('.field')).find(el=>el.dataset.key.toLowerCase()===key.toLowerCase());
    if(card){card.scrollIntoView({behavior:'smooth',block:'center'});card.querySelector('textarea').focus();}
    setStatus('Esse campo já existe no arquivo. Você pode editar o valor que está na lista.');
    return false;
  }
  existing.push({key,label:label||key,value:'',isNew:true,readOnly:false});
  renderFields(existing);
  const cards=$('fields').querySelectorAll('.field');
  cards[cards.length-1]?.querySelector('textarea')?.focus();
  $('field-search').value='';
  setStatus('Campo inserido em branco. Preencha o valor e depois clique em “Salvar cópia”.','success');
  return true;
}
function setMode(mode){
  if(state.mode===mode)return;
  state.mode=mode;state.records=[];state.active=-1;populatePresetFields();
  $('mode-music').setAttribute('aria-selected',String(mode==='music'));
  $('mode-image').setAttribute('aria-selected',String(mode==='image'));
  $('file-input').value='';$('queue').replaceChildren();clearEditor();
  $('drop-title').textContent=mode==='music'?'Selecione músicas para analisar':'Selecione imagens para analisar';
  $('drop-copy').textContent=mode==='music'?'MP3, FLAC, M4A, OGG, Opus, WAV, AIFF, WMA, APE, WavPack e outros formatos compatíveis.':'JPEG, TIFF, PNG, WebP, HEIC, HEIF, AVIF, GIF, BMP e formatos fotográficos reconhecidos pelo ExifTool.';
  $('file-input').accept=mode==='music'?'.mp3,.mp2,.aac,.flac,.m4a,.m4b,.mp4,.aax,.ogg,.oga,.opus,.spx,.wav,.aif,.aiff,.aifc,.mpc,.wv,.ape,.tta,.dsf,.dff,.dsdiff,.wma,.asf,.mka,.mkv,.webm,.mod,.s3m,.xm,.it,.shn':'image/*,.jpg,.jpeg,.tif,.tiff,.png,.webp,.heic,.heif,.avif,.gif,.bmp,.dng,.cr2,.cr3,.nef,.arw,.orf,.rw2,.psd';
}
$('mode-music').addEventListener('click',()=>setMode('music'));
$('mode-image').addEventListener('click',()=>setMode('image'));

$('file-input').addEventListener('change',e=>{
  const incoming=Array.from(e.target.files||[]);
  const valid=incoming.filter(f=>(state.mode==='music'?audioExt:imageExt).has(extOf(f.name)));
  if(!valid.length){setStatus('Nenhum arquivo compatível foi selecionado.','error');return;}
  state.records=valid.map(file=>({file,loaded:false,output:null,error:null,ref:null,rows:[],coverAction:'unchanged',coverFile:null,coverUrl:null,clearAll:false,removeGPS:false}));
  state.results=[];state.active=0;showQueue();loadRecord(0);
});
const dz=$('dropzone');
dz.addEventListener('dragover',e=>{e.preventDefault();dz.classList.add('drag')});
dz.addEventListener('dragleave',()=>dz.classList.remove('drag'));
dz.addEventListener('drop',e=>{e.preventDefault();dz.classList.remove('drag');const files=Array.from(e.dataTransfer.files||[]);if(!files.length)return;const dt=new DataTransfer();files.forEach(f=>dt.items.add(f));$('file-input').files=dt.files;$('file-input').dispatchEvent(new Event('change',{bubbles:true}));});

function renderStats(pairs){
  const box=$('file-stats');box.replaceChildren();
  pairs.filter(x=>x[1]!==undefined&&x[1]!==null&&x[1]!=='').forEach(([label,value])=>{
    const span=document.createElement('span');span.className='stat';span.innerHTML='<b>'+escapeHTML(label)+'</b> '+escapeHTML(value);box.appendChild(span);
  });
}
function normalizeValue(v){
  if(Array.isArray(v))return v.map(x=>typeof x==='object'?JSON.stringify(x):String(x)).join('\n');
  if(v&&typeof v==='object')return JSON.stringify(v,null,2);
  return v===undefined||v===null?'':String(v);
}
function renderFields(rows){
  const box=$('fields');box.replaceChildren();
  if(!rows.length){const empty=document.createElement('div');empty.className='empty-fields';empty.textContent='Nenhum metadado foi encontrado. Use “Adicionar campo” para inserir novas tags.';box.appendChild(empty);return;}
  rows.forEach((row,index)=>{
    const card=document.createElement('article');card.className='field';card.dataset.key=row.key;card.dataset.label=row.label||'';card.dataset.original=row.value;card.dataset.new=row.isNew?'1':'0';card.dataset.remove=row.remove?'1':'0';if(row.remove)card.classList.add('removed');
    const top=document.createElement('div');top.className='field-top';
    const keyWrap=document.createElement('div');keyWrap.className='field-key-wrap';
    const key=document.createElement('span');key.className='field-key';key.textContent=row.label||row.key;
    keyWrap.appendChild(key);
    if(row.label && row.label!==row.key){const tech=document.createElement('small');tech.className='field-tech';tech.textContent=row.key;keyWrap.appendChild(tech);}
    const badge=document.createElement('small');badge.textContent=row.isNew?'NOVO':'TAG';
    top.append(keyWrap,badge);
    const area=document.createElement('textarea');area.value=row.value;area.placeholder=row.isNew?'Digite aqui o valor deste campo…':'Sem valor preenchido';area.setAttribute('aria-label','Valor de '+(row.label||row.key));if(row.readOnly)area.readOnly=true;if(row.remove)area.disabled=true;
    const actions=document.createElement('div');actions.className='field-actions';
    const note=document.createElement('small');note.textContent=row.readOnly?'Campo composto / somente leitura':'Uma linha por valor';
    const remove=document.createElement('button');remove.type='button';remove.className='remove-field';remove.textContent=row.remove?'Desfazer remoção':'Marcar para remover';
    remove.addEventListener('click',()=>{
      const removeNow=card.dataset.remove!=='1';card.dataset.remove=removeNow?'1':'0';card.classList.toggle('removed',removeNow);
      remove.textContent=removeNow?'Desfazer remoção':'Marcar para remover';area.disabled=removeNow;
    });
    actions.append(note,remove);card.append(top,area,actions);box.appendChild(card);
  });
}
function getRowsFromUI(){
  return Array.from($('fields').querySelectorAll('.field')).map(card=>{
    const area=card.querySelector('textarea');
    return {key:card.dataset.key,label:card.dataset.label||'',original:card.dataset.original||'',value:area.value,isNew:card.dataset.new==='1',remove:card.dataset.remove==='1',readOnly:area.readOnly};
  });
}
function filterRows(){
  const q=$('field-search').value.trim().toLocaleLowerCase('pt-BR');
  $('fields').querySelectorAll('.field').forEach(card=>{card.hidden=!!q&&!card.textContent.toLocaleLowerCase('pt-BR').includes(q)&&!card.querySelector('textarea').value.toLocaleLowerCase('pt-BR').includes(q)});
}
$('field-search').addEventListener('input',filterRows);
$('add-toggle').addEventListener('click',()=>{
  $('add-panel').hidden=!$('add-panel').hidden;
  if(!$('add-panel').hidden){populatePresetFields();$('preset-field').focus();}
});
$('add-preset-field').addEventListener('click',()=>{
  const select=$('preset-field'),option=select.selectedOptions[0];
  addBlankMetadataField(select.value,option?.dataset.label||option?.textContent.split(' — ')[0]||select.value);
  select.value='';
});
$('add-field').addEventListener('click',()=>{
  const key=$('new-key').value.trim(),value=$('new-value').value;
  if(!key){setStatus('Informe o nome técnico da tag.','error');return;}
  const added=addBlankMetadataField(key,key);
  if(added&&value.trim()){
    const cards=$('fields').querySelectorAll('.field');
    const card=Array.from(cards).find(el=>el.dataset.key.toLowerCase()===key.toLowerCase());
    if(card){const area=card.querySelector('textarea');area.value=value.split('|').map(x=>x.trim()).filter(Boolean).join('\n');}
  }
  $('new-key').value='';$('new-value').value='';
});
$('clear-all').addEventListener('click',()=>{
  if(!confirm('Marcar todos os metadados deste arquivo para remoção? O original será preservado e uma nova cópia será gerada.'))return;
  state.records[state.active].clearAll=true;
  $('fields').querySelectorAll('.field').forEach(card=>{
    card.dataset.remove='1';card.classList.add('removed');const area=card.querySelector('textarea');area.disabled=true;card.querySelector('.remove-field').textContent='Desfazer remoção';
  });
  if(state.mode==='music')setCoverAction('remove');
  setStatus('Todos os metadados foram marcados para remoção. Salve para gerar uma cópia limpa.');
});
$('remove-gps').addEventListener('click',()=>{
  const rec=state.records[state.active];if(!rec)return;
  rec.removeGPS=true;
  $('fields').querySelectorAll('.field').forEach(card=>{if(/gps/i.test(card.dataset.key)){card.dataset.remove='1';card.classList.add('removed');card.querySelector('textarea').disabled=true;card.querySelector('.remove-field').textContent='Desfazer remoção';}});
  setStatus('Os campos GPS foram marcados para remoção.');
});

function setCoverAction(action,file=null){
  const rec=state.records[state.active];if(!rec)return;
  rec.coverAction=action;rec.coverFile=file;
  if(rec.coverUrl){URL.revokeObjectURL(rec.coverUrl);rec.coverUrl=null;}
  if(file){rec.coverUrl=URL.createObjectURL(file);$('cover-preview').src=rec.coverUrl;$('cover-preview').hidden=false;$('cover-copy').textContent='Nova capa: '+file.name;}
  else if(action==='remove'){$('cover-preview').removeAttribute('src');$('cover-copy').textContent='A capa será removida ao salvar.';}
  else {$('cover-preview').removeAttribute('src');$('cover-copy').textContent='Nenhuma capa carregada.';}
}
$('cover-input').addEventListener('change',e=>{const f=e.target.files?.[0];if(f)setCoverAction('replace',f);e.target.value='';});
$('remove-cover').addEventListener('click',()=>setCoverAction('remove'));

async function loadRecord(index){
  const rec=state.records[index];if(!rec)return;
  state.active=index;showQueue();$('editor').hidden=false;$('active-name').textContent=rec.file.name;$('active-meta').textContent=fmtBytes(rec.file.size)+' · '+(rec.file.type||extOf(rec.file.name).toUpperCase());
  $('results').replaceChildren();$('field-search').value='';$('fields').replaceChildren();$('cover-panel').hidden=state.mode!=='music';$('remove-gps').hidden=state.mode!=='image';
  if(rec.loaded){renderFields(rec.rows);renderRecordCover(rec);return;}
  setStatus('Lendo metadados no navegador…');
  $('save-button').disabled=true;
  try{
    if(state.mode==='music')await loadMusicRecord(rec);else await loadImageRecord(rec);
    rec.loaded=true;renderFields(rec.rows);renderRecordCover(rec);setStatus('Leitura concluída. Edite os campos e salve uma nova cópia.','success');
  }catch(err){rec.error=err.message||String(err);setStatus('Não foi possível ler este arquivo: '+rec.error,'error');}
  finally{$('save-button').disabled=false;showQueue();}
}
function renderRecordCover(rec){
  if(state.mode!=='music')return;
  $('cover-panel').hidden=false;
  if(rec.coverAction==='remove'){$('cover-preview').removeAttribute('src');$('cover-preview').hidden=true;$('cover-copy').textContent='A capa será removida ao salvar.';return;}
  if(rec.coverUrl){$('cover-preview').src=rec.coverUrl;$('cover-preview').hidden=false;return;}
  if(rec.coverPreviewUrl){$('cover-preview').src=rec.coverPreviewUrl;$('cover-preview').hidden=false;$('cover-copy').textContent=rec.coverDescription||'Capa incorporada encontrada.';}
  else{$('cover-preview').removeAttribute('src');$('cover-preview').hidden=true;$('cover-copy').textContent='Nenhuma capa incorporada encontrada.';}
}
async function loadMusicRecord(rec){
  const {FileRef,ByteVector,Variant}=await loadAudioLib();
  rec.lib={FileRef,ByteVector,Variant};
  rec.ref=await FileRef.fromBlob(rec.file,rec.file.name);
  if(!rec.ref?.isValid)throw new Error('O formato não foi reconhecido ou o arquivo não contém uma estrutura de tags compatível.');
  const props=rec.ref.properties();
  rec.rows=Array.from(props.entries()).map(([key,values])=>({key,value:normalizeValue(values)})).sort((a,b)=>a.key.localeCompare(b.key));
  const ap=rec.ref.audioProperties();
  renderStats([
    ['Formato',extOf(rec.file.name).toUpperCase()],
    ['Duração',ap?.lengthInSeconds?Math.floor(ap.lengthInSeconds/60)+'m '+Math.round(ap.lengthInSeconds%60)+'s':''],
    ['Bitrate',ap?.bitrate?ap.bitrate+' kb/s':''],
    ['Amostragem',ap?.sampleRate?ap.sampleRate+' Hz':''],
    ['Canais',ap?.channels||'']
  ]);
  const pics=rec.ref.complexProperties('PICTURE')||[];
  if(pics.length){
    const map=pics[0],dataVar=map.get?.('data'),mimeVar=map.get?.('mimeType'),descVar=map.get?.('description');
    const bytes=dataVar?.toByteVector?.().data;
    if(bytes?.length){rec.coverPreviewUrl=URL.createObjectURL(new Blob([bytes],{type:mimeVar?.toString?.()||'image/jpeg'}));rec.coverDescription=descVar?.toString?.()||'Capa incorporada';}
  }
  $('add-help').textContent='Campos principais aparecem na lista acima. Para tags avançadas, use nomes como ALBUMARTIST, COMPOSER, BPM, ISRC, MUSICBRAINZ_TRACKID ou REPLAYGAIN_TRACK_GAIN.';
}
async function loadImageRecord(rec){
  const exif=await loadExifLib();
  const result=await exif.parseMetadata(rec.file,{args:['-json','-a','-u','-G1','-s','-n'],transform:text=>JSON.parse(text)});
  if(!result.success)throw new Error(result.error||'O ExifTool não conseguiu ler os metadados.');
  let data=result.data;if(typeof data==='string')data=JSON.parse(data);
  const obj=Array.isArray(data)?(data[0]||{}):data||{};
  rec.imageMeta=obj;
  rec.rows=Object.entries(obj).filter(([key])=>key!=='SourceFile').map(([key,value])=>({key,value:normalizeValue(value),readOnly:/^(File|System):/.test(key)||/^(ImageWidth|ImageHeight|FileType|MIMEType|FileSize|Directory|FileName)$/.test(key.split(':').pop())||(value&&typeof value==='object'&&!Array.isArray(value))})).sort((a,b)=>a.key.localeCompare(b.key));
  renderStats([
    ['Formato',String(obj.FileType||extOf(rec.file.name).toUpperCase())],
    ['Dimensões',obj.ImageWidth&&obj.ImageHeight?obj.ImageWidth+' × '+obj.ImageHeight:''],
    ['Tamanho',fmtBytes(rec.file.size)],
    ['Campos',String(rec.rows.length)]
  ]);
  $('add-help').textContent='Campos principais aparecem na lista acima, organizados por EXIF, IPTC, XMP e GPS. Para outros, use o nome técnico ExifTool com grupo.';
}

function collectChanges(){
  const rows=getRowsFromUI(),ops=[];
  rows.forEach(r=>{
    if(r.readOnly)return;
    if(r.remove){ops.push({key:r.key,remove:true});return;}
    if(r.value!==r.original){ops.push({key:r.key,values:splitValues(r.value)});}
  });
  const rec=state.records[state.active];
  if(rec?.removeGPS&&state.mode==='image')ops.push({key:'GPS:all',remove:true});
  return ops;
}
function outputName(file){const i=file.name.lastIndexOf('.');return i>0?file.name.slice(0,i)+'_metadados'+file.name.slice(i):file.name+'_metadados';}
function addResult(rec){
  const url=URL.createObjectURL(rec.output);rec.outputUrl=url;
  const a=document.createElement('a');a.className='result-link';a.href=url;a.download=rec.outputName;
  a.innerHTML='<span>'+escapeHTML(rec.file.name)+'</span><b>Baixar cópia atualizada ↓</b>';$('results').appendChild(a);
}
async function applyAudio(rec,ops,coverAction,coverFile,clearAll){
  const {FileRef,ByteVector,Variant}=rec.lib||await loadAudioLib();
  const ref=rec.ref||await FileRef.fromBlob(rec.file,rec.file.name);
  if(!ref?.isValid)throw new Error('Formato de áudio não reconhecido.');
  const props=ref.properties();
  if(clearAll)props.clear();
  for(const op of ops){
    if(op.remove) props.delete(op.key);
    else if(typeof props.replace==='function') props.replace(op.key,op.values);
    else props.set(op.key,op.values);
  }
  const unsupported=ref.setProperties(props);
  let coverWarning='';
  if(clearAll||coverAction==='remove')ref.setComplexProperties('PICTURE',[]);
  else if(coverAction==='replace'&&coverFile){
    const bytes=new Uint8Array(await coverFile.arrayBuffer());
    const map=new Map([
      ['data',Variant.fromByteVector(ByteVector.fromByteArray(bytes))],
      ['mimeType',Variant.fromString(coverFile.type||'image/jpeg')],
      ['description',Variant.fromString('Capa do álbum')],
      ['pictureType',Variant.fromInt(3)]
    ]);
    if(!ref.setComplexProperties('PICTURE',[map]))coverWarning='Este formato não aceita capa incorporada.';
  }
  const saved=await ref.save();if(!saved)throw new Error('A biblioteca não conseguiu gravar as tags neste formato.');
  const fileObj=ref.file();const stream=fileObj?.stream();const bytes=stream?.data?.().data;
  if(!bytes?.length)throw new Error('Não foi possível recuperar os bytes modificados.');
  rec.ref=ref;
  const blob=new Blob([bytes],{type:rec.file.type||'application/octet-stream'});
  const unsupportedKeys=unsupported?.size?Array.from(unsupported.keys()).join(', '):'';
  return {blob,warning:[unsupportedKeys?'Campos não suportados neste formato: '+unsupportedKeys:'',coverWarning].filter(Boolean).join(' ')};
}
async function applyImage(rec,ops,clearAll){
  const exif=await loadExifLib(),tags={};
  if(clearAll)tags.all='';
  for(const op of ops)tags[op.key]=op.remove?'':(op.values.length>1?op.values:op.values[0]??'');
  if(!Object.keys(tags).length)throw new Error('Nenhuma alteração foi identificada.');
  const result=await exif.writeMetadata(rec.file,tags);
  if(!result.success)throw new Error(result.error||'O ExifTool não conseguiu gravar os metadados.');
  const bytes=result.data instanceof ArrayBuffer?new Uint8Array(result.data):result.data;
  if(!(bytes instanceof Uint8Array)||!bytes.length)throw new Error('O ExifTool não retornou um arquivo modificado.');
  return {blob:new Blob([bytes],{type:rec.file.type||'application/octet-stream'}),warning:''};
}
async function saveAll(){
  const active=state.records[state.active];if(!active)return;
  const ops=collectChanges(),coverAction=active.coverAction,coverFile=active.coverFile,clearAll=!!active.clearAll;
  if(!ops.length&&coverAction==='unchanged'&&!clearAll){setStatus('Nenhuma alteração foi feita. Edite um campo, adicione uma tag ou marque um item para remoção.','error');return;}
  const all=$('apply-all').checked;
  const targets=all?state.records.filter(r=>state.mode==='music'?audioExt.has(extOf(r.file.name)):imageExt.has(extOf(r.file.name))):[active];
  $('save-button').disabled=true;$('results').replaceChildren();
  let success=0,fail=0,warnings=[];
  for(const rec of targets){
    try{
      if(window.WSUsage&&!window.WSUsage.consume()){fail++;rec.error='Limite diário atingido';continue;}
      const result=state.mode==='music'
        ?await applyAudio(rec,ops,coverAction,coverFile,clearAll)
        :await applyImage(rec,ops,clearAll);
      rec.output=result.blob;rec.outputName=outputName(rec.file);rec.error=null;addResult(rec);success++;
      rec.file=new File([result.blob],rec.file.name,{type:rec.file.type||result.blob.type||'application/octet-stream',lastModified:Date.now()});
      rec.loaded=false;rec.ref=null;rec.rows=[];rec.clearAll=false;rec.removeGPS=false;rec.coverAction='unchanged';rec.coverFile=null;
      if(result.warning)warnings.push(rec.file.name+': '+result.warning);
    }catch(err){rec.error=err.message||String(err);fail++;warnings.push(rec.file.name+': '+rec.error);}
    showQueue();
  }
  $('save-button').disabled=false;
  if(success&&fail===0)setStatus(success+' arquivo(s) processado(s). Baixe as cópias atualizadas abaixo. O original foi preservado.'+(warnings.length?' '+warnings.join(' '):''),'success');
  else if(success)setStatus(success+' arquivo(s) concluído(s), '+fail+' com falha. Verifique os avisos e os links de download.'+(warnings.length?' '+warnings.join(' '):''),'error');
  else setStatus('Nenhum arquivo foi atualizado. '+warnings.join(' '),'error');
}
$('save-button').addEventListener('click',saveAll);

populatePresetFields();
$('file-input').accept='.mp3,.mp2,.aac,.flac,.m4a,.m4b,.mp4,.aax,.ogg,.oga,.opus,.spx,.wav,.aif,.aiff,.aifc,.mpc,.wv,.ape,.tta,.dsf,.dff,.dsdiff,.wma,.asf,.mka,.mkv,.webm,.mod,.s3m,.xm,.it,.shn';
document.body.classList.toggle('embed',new URLSearchParams(location.search).get('embed')==='1');
