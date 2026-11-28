(()=>{'use strict';
const {$,say,consume,copyText,handle,nval}=WS65;
const unit=['zero','um','dois','três','quatro','cinco','seis','sete','oito','nove'];
const teen=['dez','onze','doze','treze','quatorze','quinze','dezesseis','dezessete', 'dez'+'oito','dezenove'];
const tens=['','','vinte','trinta','quarenta','cinquenta','sessenta','setenta','oitenta','noventa'];
const hundreds=['','cento','duzentos','trezentos','quatrocentos','quinhentos','seiscentos','setecentos','oitocentos','novecentos'];
function tri(n){if(n===0)return '';if(n<10)return unit[n];if(n<20)return teen[n-10];if(n<100){const d=Math.floor(n/10),r=n%10;return tens[d]+(r?' e '+unit[r]:'')}if(n===100)return 'cem';const h=Math.floor(n/100),r=n%100;return hundreds[h]+(r?' e '+tri(r):'')}
function integer(n){if(!n)return 'zero';const million=Math.floor(n/1e6),thousand=Math.floor((n%1e6)/1000),last=n%1000;const parts=[];if(million)parts.push(tri(million)+(million===1?' milhão':' milhões'));if(thousand)parts.push((thousand===1?'mil':tri(thousand)+' mil'));if(last)parts.push(tri(last));if(parts.length===1)return parts[0];let res=parts[0];for(let i=1;i<parts.length;i++){const isLast=i===parts.length-1;const rest=isLast?last:thousand;res+=(isLast&&(rest<100||rest%100===0)?' e ':' ')+parts[i]}return res}
function moneyWords(n){const cents=Math.round(n*100),reais=Math.floor(cents/100),centavos=cents%100;let out='';if(reais){const prefix=reais>=1e6&&reais%1e6===0?' de ': ' ';out=integer(reais)+prefix+(reais===1?'real':'reais')}else if(!centavos)out='zero reais';if(centavos)out+=(out?' e ':'')+integer(centavos)+(centavos===1?' centavo':' centavos');return out}
handle(async()=>{const val=nval($('ext-numero').value);if(!Number.isFinite(val)||val<0||val>999999999.99)throw Error('Informe um valor de 0 a 999.999.999,99.');let result;if($('ext-modo').value==='inteiro'){if(!Number.isInteger(val))throw Error('No modo numérico, informe um número inteiro.');result=integer(val)}else{if(Math.abs(val*100-Math.round(val*100))>.001)throw Error('Use no máximo duas casas decimais para reais.');result=moneyWords(val)}$('ext-saida').value=result.charAt(0).toUpperCase()+result.slice(1);$('ext-copiar').disabled=false;consume();say('Texto por extenso gerado.');});
$('ext-copiar').onclick=async()=>{try{await copyText($('ext-saida').value);say('Texto copiado.')}catch(e){say(e.message,true)}};
})();
