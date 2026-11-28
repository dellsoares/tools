(()=>{'use strict';const {$,required,say,consume,copyText,link,clearDownloads,script,handle}=WS65;
const MARKED='https://cdnjs.cloudflare.com/ajax/libs/marked/15.0.12/marked.min.js';
const PURIFY='https://cdnjs.cloudflare.com/ajax/libs/dompurify/3.2.6/purify.min.js';
const TURNDOWN='https://cdnjs.cloudflare.com/ajax/libs/turndown/7.2.0/turndown.js';
handle(async()=>{const input=required('md-entrada','o conteúdo');if(input.length>120000)throw Error('Limite de 120 mil caracteres por conversão.');const mode=$('md-direcao').value;await script(PURIFY,'DOMPurify');let result,extension;
if(mode==='md-html'){await script(MARKED,'marked');const markup=await window.marked.parse(input,{gfm:true,breaks:false});result=window.DOMPurify.sanitize(markup,{USE_PROFILES:{html:true}});extension='html';$('md-preview').srcdoc='<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>body{font-family:Arial,sans-serif;line-height:1.65;max-width:800px;padding:20px;color:#16304c}img{max-width:100%}pre{white-space:pre-wrap}</style></head><body>'+result+'</body></html>';$('md-preview').hidden=false;
}else{await script(TURNDOWN,'TurndownService');const safe=window.DOMPurify.sanitize(input,{USE_PROFILES:{html:true}});const parser=new DOMParser(),doc=parser.parseFromString('<div>'+safe+'</div>','text/html');result=new window.TurndownService({headingStyle:'atx',codeBlockStyle:'fenced',bulletListMarker:'-'}).turndown(doc.body);extension='md';$('md-preview').hidden=true}
clearDownloads();$('md-saida').value=result;$('md-copiar').disabled=false;link('md-baixar',new Blob([result],{type:'text/plain;charset=utf-8'}),'convertido-ws-tools.'+extension);consume();say('Conversão concluída. Revise o código antes de publicar.');});
$('md-copiar').onclick=async()=>{try{await copyText($('md-saida').value);say('Conteúdo copiado.')}catch(e){say(e.message,true)}};
})();
