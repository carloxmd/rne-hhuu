/* rne-hhuu · ui.js
 * Interfaz: lee el formulario, llama al motor y pinta resultados.
 * Licencia MIT.
 */
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})
const EJEMPLO={bruta:10000,desc:0,tipo:'t3',hpv:4,deficit:false,lotes:5900,vias:2800,rec:800,pz:100,edu:200,otf:200,otros:0,vis:1120,nlotes:36,lmin:160,fmin:8,fondo:20,manz:180,d300:true,alib:30,pisos:3,absorb:false,absorbA:'rec',r_rec:false,r_pz:false,r_edu:false,r_otf:false};
function iniciar(){
const $=id=>document.getElementById(id),F=$('f');
const nf=new Intl.NumberFormat('es-PE');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
$('tipo').innerHTML=Object.entries(NORMAS.tipos).map(([k,t])=>`<option value="${k}">${esc(t.n)} · ${t.club?'terreno mín. 1 ha':t.lote?'lote mín. '+t.lote+' m²':'lote según proyecto'}</option>`).join('');
$('aps').innerHTML=['rec','pz','edu','otf'].map(k=>`<div class="apx"><label><span id="l_${k}">${NORMAS.aporteNombre[k]}</span><input id="${k}" type="text" inputmode="decimal" class="num"></label><label class="chk"><input id="r_${k}" type="checkbox"> Redención en dinero</label></div>`).join('');
const KEYS=Object.keys(EJEMPLO);
const num=v=>parseFloat(String(v).replace(/,/g,''))||0;
const fin=x=>x===''||x==null?'':Number(x).toLocaleString('en-US',{maximumFractionDigits:2});
function setv(id,x){const el=$(id);el.value=el.classList.contains('num')?fin(x):x}
function load(o){for(const k of KEYS){const el=$(k);if(el.type==='checkbox')el.checked=!!o[k];else setv(k,o[k]??'')}}
function read(){const d={};for(const k of KEYS){const el=$(k);d[k]=el.type==='checkbox'?el.checked:el.tagName==='SELECT'?el.value:num(el.value)}d.hpv=Math.max(1,Math.round(d.hpv));d.vxl=1;d.pisos=Math.max(1,Math.round(d.pisos));d.alib=Math.min(100,Math.max(0,d.alib));d.nviv=d.nlotes*d.vxl;d.techada=d.nviv*d.atv;for(const k of ['rec','pz','edu','otf']){d['a_'+k]=d[k];if(d['r_'+k])d[k]=0}return d}
let LAST=null;
const SEG=[['lotes','Lotes de vivienda','#c9b98f'],['remSL','Remanente sin lotizar','repeating-linear-gradient(45deg,#e9e2cc 0 4px,#c9b98f 4px 6px)'],['vias','Vías locales','#8f9a94'],['rec','Recreación pública','#5f9a5b'],['pz','Parques zonales','#2f6b45'],['edu','Educación','#e0b84a'],['otf','Otros fines','#c97b4a'],['otros','Comercio y otros usos','#9fb3c8'],['desc','Afectaciones','#d4d9cf']];
const stx={ok:'Cumple',warn:'Revisar',bad:'No cumple'};
let manN=false;
/* mínimos normativos de las medidas de lote según el tipo */
function minimos(tipo){const T=NORMAS.tipos[tipo];return{lmin:T.lote||0,fmin:T.frente||0}}
function sync(d){
 const E=estimados(d),T=NORMAS.tipos[d.tipo],disp=Math.max(0,Math.floor(E.dispLotes*100)/100),M=minimos(d.tipo);
 d.lmin=Math.max(d.lmin,M.lmin);d.fmin=Math.max(d.fmin,M.fmin);
 d.disp=disp;d.E=E;
 if(d.lmin>0){const mx=Math.floor(disp/d.lmin);d.maxN=mx;
  if(!manN||d.nlotes>mx){d.nlotes=mx;if($('nlotes')!==document.activeElement||+$('nlotes').value>mx)$('nlotes').value=mx}
  d.lotes=Math.round(d.nlotes*d.lmin*100)/100}
 else{d.maxN=NaN;d.lotes=disp}
 $('lotes').value=d.lotes;
 d.visExc=d.vis>d.lotes;if(d.visExc)d.vis=d.lotes;
 d.rem=Math.max(0,Math.round((disp-d.lotes)*100)/100);d.absorbed=0;
 if(d.absorb&&d.rem>0){d[d.absorbA]=(d[d.absorbA]||0)+d.rem;d.absorbed=d.rem}
 d.remSL=d.absorbed?0:d.rem;
 d.loteViv=d.lmin||div(d.lotes,d.nlotes)||0;
 d.atv=Math.round(d.loteViv*(1-d.alib/100)*d.pisos*100)/100;
 d.nviv=d.nlotes*d.vxl;d.techada=d.nviv*d.atv;
}
function render(){
 const d=read();sync(d);const A=aportes(d),S=estandares(d),I=indicadores(d),R=regional(d,I),L=I.list;
 const E=d.E,tile=(v,l)=>`<div><b>${v}</b><span>${l}</span></div>`,T=NORMAS.tipos[d.tipo];
 $('h_base').textContent='Base de cálculo de aportes: área bruta − afectaciones = '+fm(E.base,0)+' m².';
 for(const k of ['rec','pz','edu','otf']){const p=T.ap[k];$('l_'+k).textContent=NORMAS.aporteNombre[k]+(p?` · mín. ${p}% (${fm(E.base*p/100,0)} m²)`:' · no exigido');$(k).disabled=d['r_'+k];$('r_'+k).disabled=!p}
 $('c_libre').innerHTML=tile(fm(E.libre,0)+' m²','para vías y lotes (base − aportes en terreno − otros usos)');
 $('c_vias').innerHTML=tile(fm(E.dispLotes,0)+' m²','disponible para lotes tras aportes y vías');
 const M=minimos(d.tipo);
 $('c_lotes').innerHTML=tile(fm(E.dispLotes,0)+' m²','disponible para lotes (tope)')+tile(d.lmin?fm(d.maxN,0):'–',d.lmin?'lotes máximos de '+fm(d.lmin,0)+' m²':'lote según proyecto')+tile(T.lote?T.lote+' m² · '+T.frente+' m':'–','lote y frente mínimos del tipo (TH.010 Art. 9)');
 $('l_nlotes').textContent='Número de lotes de vivienda'+(d.lmin?' (máx. '+fm(d.maxN,0)+')':'');
 $('l_lmin').textContent='Área de lote (m²'+(M.lmin?', mín. '+M.lmin:'')+')';
 $('l_fmin').textContent='Frente de lote (m'+(M.fmin?', mín. '+M.fmin:'')+')';
 
 const rem=d.rem,AN={rec:'recreación pública',vias:'vías locales',edu:'educación',otf:'otros fines'};
 $('absorbA').disabled=!d.absorb;
 $('c_area').innerHTML=tile(fm(d.lotes,0)+' m²',d.lmin?'área de lotes de vivienda empleada ('+fm(d.nlotes,0)+' × '+fm(d.lmin,0)+' m²)':'área de lotes de vivienda (todo el disponible)')+tile(fm(rem,0)+' m²',d.absorbed?'remanente sumado a '+AN[d.absorbA]+' (queda 0 m² sin lotizar)':'remanente sin lotizar ('+fm(div(rem,d.disp)*100,1)+'% del disponible)');
 const hab=d.bruta-d.desc,pv=div(d.vis,hab)*100,needVis=['t3','t4','t5','t6'].includes(d.tipo),visMin=hab*NORMAS.vis/100;
 $('l_vis_pct').textContent='Lotes para VIS (%'+(needVis?', mín. '+NORMAS.vis:'')+')';
 if(document.activeElement!==$('vis_pct'))$('vis_pct').value=hab>0&&d.vis?+pv.toFixed(2):'';
 $('c_vis').innerHTML=(needVis?tile(fm(visMin,0)+' m²','mínimo VIS: '+NORMAS.vis+'% del área habilitada (Ley 31313 Art. 49)')+tile(d.vis?fm(pv,1)+'%':'–',d.vis>=visMin?'VIS del proyecto: alcanza el mínimo':'VIS del proyecto: por debajo del mínimo'):tile('–','VIS no exigido en R1/R2'))+(d.visExc?tile(fm(d.vis,0)+' m²','se limitó al área de lotes empleada'):'');
 $('c_edif').innerHTML=tile(fm(d.atv,0)+' m²','área techada promedio por vivienda ('+fm(d.loteViv,0)+' m² × '+fm(100-d.alib,0)+'% × '+d.pisos+' pisos)')+tile(fm(d.nviv,0),'viviendas (1 por lote)')+tile(fm(d.techada,0)+' m²','área techada total')+tile(fm(I.P,0),'habitantes')+tile(fm(L[1][1],0),'hab/ha bruta')+tile(fm(L[2][1],0),'hab/ha neta')+tile(fm(L[3][1],1),'viv/ha bruta')+tile(fm(L[4][1],1),'viv/ha neta');
 if(document.activeElement!==$('vias_pct'))$('vias_pct').value=d.bruta>0?+(num($('vias').value)/d.bruta*100).toFixed(2):'';
 $('k_db').textContent=fm(L[1][1],0);$('k_av').textContent=fm(L[7][1],2);$('k_cb').textContent=fm(L[5][1],2);
 const tot=d.bruta||1;
 $('bar').innerHTML=SEG.filter(s=>d[s[0]]>0).map(s=>`<div style="flex:0 0 ${d[s[0]]/tot*100}%;background:${s[2]}" title="${s[1]}"></div>`).join('');
 $('legend').innerHTML=SEG.filter(s=>d[s[0]]>0).map(s=>`<span><i style="background:${s[2]}"></i>${s[1]}<b>${fm(d[s[0]],0)} m²</b><em>${fm(d[s[0]]/tot*100,1)}%</em></span>`).join('');
 const nA=A.filter(a=>a.st!=='ok').length,nS=S.filter(s=>s.st==='bad').length,nR=R.filter(s=>s.st==='ok').length;
 if(!d.bruta)$('sum').innerHTML='<p>Ingresa el área bruta del terreno para ver los resultados.</p>';else $('sum').innerHTML=`<p><span class="st ${nA?'bad':'ok'}">${nA?nA+' aporte(s) por resolver':'Aportes completos'}</span> · ${fm(A.reduce((s,a)=>s+a.ex,0),0)} m² exigidos</p><p><span class="st ${nS?'bad':'ok'}">${nS?nS+' estándar(es) no cumplen':'Estándares verificados'}</span> · ${S.filter(s=>s.st==='warn').length} por revisar</p><p>Contraste regional: cumpliría ${nR} de ${R.length} referencias.</p>`;
 $('t_aportes').innerHTML='<thead><tr><th>Aporte</th><th class="n">%</th><th class="n">Exigido (m²)</th><th class="n">Entregado (m²)</th><th>Forma de entrega</th><th>Estado</th></tr></thead><tbody>'+A.map(a=>`<tr><td>${a.nombre}</td><td class="n">${a.p}%</td><td class="n">${fm(a.ex,1)}</td><td class="n">${fm(a.en,1)}</td><td>${a.modo}</td><td><span class="st ${a.st}">${a.txt}</span></td></tr>`).join('')+'</tbody>';
 $('t_std').innerHTML='<thead><tr><th>Verificación</th><th>Exigencia</th><th>Proyecto</th><th>Estado</th><th>Norma</th></tr></thead><tbody>'+S.map(s=>`<tr><td>${s.n}</td><td>${s.req}</td><td>${s.val}</td><td><span class="st ${s.st}">${stx[s.st]}</span></td><td class="f">${s.ref}</td></tr>`).join('')+'</tbody>';
 $('t_ind').innerHTML='<thead><tr><th>Indicador</th><th class="n">Valor</th><th>Unidad</th><th>Fórmula</th></tr></thead><tbody>'+L.map(x=>`<tr><td>${x[0]}</td><td class="n">${fm(x[1],x[4])}</td><td>${x[2]||'—'}</td><td class="f">${x[3]}</td></tr>`).join('')+'</tbody>';
 $('t_reg').innerHTML='<thead><tr><th>País</th><th>Norma o estándar</th><th>Exigiría</th><th>Proyecto</th><th>Lectura</th></tr></thead><tbody>'+R.map(r=>`<tr><td>${r.pais}</td><td>${r.norma}</td><td>${r.exige}</td><td>${r.proy}</td><td><span class="st ${r.st}">${r.st==='ok'?'Alcanza':'No alcanza'}</span></td></tr>`).join('')+'</tbody>';
 LAST=d.bruta?{d,A,S,I,R,E,T}:null;if(!$('pv').hidden)showPv();
 try{localStorage.setItem('rne-hhuu',JSON.stringify(read()))}catch(e){}
}
let saved=null;try{saved=JSON.parse(localStorage.getItem('rne-hhuu'))}catch(e){}
load(saved&&saved.tipo?{...EJEMPLO,...saved}:EJEMPLO);
function tipoDefaults(){
 const d=read(),t=NORMAS.tipos[d.tipo],base=Math.max(d.bruta-d.desc,0);
 for(const k of ['rec','pz','edu','otf']){setv(k,Math.round(base*t.ap[k]/100*100)/100);$('r_'+k).checked=false}
 const d2=read(),E=estimados(d2);
 if(t.lote){setv('lmin',t.lote);$('fmin').value=t.frente;$('fondo').value=+(t.lote/t.frente).toFixed(2);
  $('nlotes').value=Math.max(0,E.maxLotes)}
 
}
$('tipo').addEventListener('change',()=>{manN=false;tipoDefaults()});
$('vis_pct').addEventListener('input',()=>{const b=num($('bruta').value)-num($('desc').value),pc=num($('vis_pct').value);setv('vis',Math.round(b*pc/100*100)/100)});
for(const id of ['lmin','fmin'])$(id).addEventListener('change',()=>{const m=minimos($('tipo').value)[id],el=$(id);if(el.value!==''&&num(el.value)<m)setv(id,m);render()});
$('vias_pct').addEventListener('input',()=>{const b=num($('bruta').value),pc=num($('vias_pct').value);setv('vias',Math.round(b*pc/100*100)/100)});
F.addEventListener('focusout',e=>{const el=e.target;if(el.classList&&el.classList.contains('num')&&el.value!=='')el.value=fin(num(el.value))});
F.addEventListener('input',e=>{const el=e.target;if(!el.classList||!el.classList.contains('num'))return;
 const pos=el.selectionStart??el.value.length,n=el.value.slice(0,pos).replace(/[^0-9.]/g,'').length;
 const raw=el.value.replace(/[^0-9.]/g,''),[i,...r]=raw.split('.'),dec=r.length?'.'+r.join(''):'';
 el.value=(i?Number(i).toLocaleString('en-US'):(dec?'0':''))+dec;
 let c=0,q=0;while(q<el.value.length&&c<n){if(/[0-9.]/.test(el.value[q]))c++;q++}try{el.setSelectionRange(q,q)}catch(_){}
},true);
F.addEventListener('input',e=>{const id=e.target.id;if(id==='nlotes'){const d=read(),E=estimados(d),l=Math.max(d.lmin,minimos(d.tipo).lmin);manN=l?(+e.target.value<Math.floor(Math.max(0,E.dispLotes)/l)):true}if(id==='lmin')manN=false});
F.addEventListener('input',render);F.addEventListener('change',render);
$('reset').addEventListener('click',()=>{manN=false;load(EJEMPLO);render();$('copied').textContent='Se cargó el caso de ejemplo.'});
$('clear').addEventListener('click',()=>{manN=false;const t=$('tipo').value;
 for(const k of KEYS){const el=$(k);if(el.type==='checkbox')el.checked=false;else if(el.tagName!=='SELECT')el.value=''}
 $('tipo').value=t;$('absorbA').value='rec';$('vias_pct').value='';$('vis_pct').value='';render();$('copied').textContent='Formulario vacío. Empieza por el área bruta del terreno.';$('bruta').focus()});
function fitPv(){const W=794,k=Math.min(1,($('pvScroll').clientWidth-24)/W),p=$('pvWrap'),b=$('pvBox');p.style.transform=`scale(${k})`;b.style.width=W*k+'px';b.style.height=p.offsetHeight*k+'px'}
function showPv(){if(!LAST){$('pvWrap').innerHTML='';$('bDl').disabled=true;$('pvMsg').textContent='Ingresa el área bruta del terreno para generar la ficha.';return}$('bDl').disabled=false;$('pvWrap').innerHTML=Ficha.html(LAST,SEG,$('ver').textContent);fitPv()}
$('pdf').addEventListener('click',()=>{$('pv').hidden=false;$('pvMsg').textContent='';showPv();$('bPvX').focus()});
$('bPvX').addEventListener('click',()=>{$('pv').hidden=true;$('pdf').focus()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('pv').hidden)$('bPvX').click()});
addEventListener('resize',()=>{if(!$('pv').hidden)fitPv()});
let dl=null;(async()=>{try{dl=await window.claude?.use?.('downloads')}catch(e){dl=null}})();
$('bDl').addEventListener('click',async()=>{const msg=$('pvMsg'),btn=$('bDl');if(!LAST)return;btn.disabled=true;msg.textContent='Generando PDF…';
 try{const {jsPDF}=window.jspdf;const pdf=new jsPDF({unit:'mm',format:'a4',compress:true});const pages=[...$('pvWrap').querySelectorAll('.page')];
  for(let i=0;i<pages.length;i++){const cv=await html2canvas(pages[i],{scale:2.5,backgroundColor:'#ffffff',logging:false,onclone:doc=>{doc.getElementById('pvWrap').style.transform='none'}});if(i)pdf.addPage();pdf.addImage(cv.toDataURL('image/jpeg',.92),'JPEG',0,0,210,297)}
  const blob=pdf.output('blob'),nm='ficha-hhuu-'+new Date().toISOString().slice(0,10)+'.pdf';
  if(dl){try{await dl.save({filename:nm,data:blob});msg.textContent='PDF listo.'}catch(e){msg.textContent=e&&e.code==='declined'?'Descarga cancelada.':e&&e.code==='rate_limited'?'Hay una descarga pendiente; intenta de nuevo en unos segundos.':'No se pudo guardar el PDF en esta vista ('+(e&&e.code||'error')+').'}}
  else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nm;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);msg.textContent='PDF generado.'}
 }catch(e){msg.textContent='No se pudo generar el PDF: '+(e&&e.message||e)}finally{btn.disabled=false}});
render();
}
fetch('data/normas.json?v=1.2.0').then(r=>r.json()).then(n=>{usarNormas(n);iniciar()},()=>{document.querySelector('.mc-lead,.lead').textContent='No se pudieron cargar los parámetros normativos (data/normas.json). Abre la página desde un servidor web o desde GitHub Pages.'});
