/* rne-hhuu · motor.js
 * Funciones puras de cálculo: aportes (TH.010 Art. 10, Ley 31313 Art. 61),
 * estándares (TH.010 Art. 9, GH.020), indicadores y contraste regional.
 * No toca el DOM. Los parámetros normativos se cargan desde data/normas.json.
 * Licencia MIT.
 */
let NORMAS=null;
function usarNormas(n){NORMAS=n}
function fm(x,dec){return Number.isFinite(x)?x.toLocaleString('es-PE',{minimumFractionDigits:dec,maximumFractionDigits:dec}):'–'}
const sum=(...a)=>a.reduce((s,x)=>s+(+x||0),0);
const div=(a,b)=>b>0?a/b:NaN;
function aportes(d){
 const t=NORMAS.tipos[d.tipo],base=Math.max(d.bruta-d.desc,0),pmin=NORMAS.parque.min;
 return Object.entries(t.ap).map(([k,p])=>{
  const ex=base*p/100,en=d[k]||0;let st='ok',txt='Cumple',modo='En terreno';
  if(p===0){st='ok';txt='No exigido';modo='—'}
  else{
   const minimo=k==='rec'?pmin:(t.lote||90);
   if(ex<minimo){modo=k==='rec'&&d.deficit?'Permuta obligatoria (no redimible por déficit)':'Permuta; redención en dinero si no cabe permuta';}
   if(d['r_'+k]){modo='Redención en dinero (no se contabiliza como área)';
    if(k==='rec'&&d.deficit){st='bad';txt='No procede: zona con déficit'}
    else if(ex>=minimo){st='bad';txt='No procede: alcanza el mínimo ('+fm(minimo,0)+' m²)'}
    else{st='warn';txt='Redención, solo si no cabe permuta'}}
   else if(en+0.5>=ex){if(k==='rec'&&en<minimo){st='warn';txt='Cumple el '+p+' %, pero no alcanza el área mínima de '+fm(minimo,0)+' m²: '+(d.deficit?'cabe permuta (no redimible en zona con déficit)':'cabe permuta; redención en dinero solo si no cabe')}else{st='ok';txt='Cumple'}}
   else if(en===0&&ex<minimo){st='warn';txt=k==='rec'&&d.deficit?'Por permutar (no redimible en zona con déficit)':'Por permutar; redención solo si no cabe'}
   else{st='bad';txt='Falta '+fm(ex-en,0)+' m²'}
  }
  return{k,nombre:NORMAS.aporteNombre[k],p,ex,en,st,txt,modo};
 });
}
function estandares(d){
 const t=NORMAS.tipos[d.tipo],r=[],P=NORMAS.parque,pmin=P.min;
 const add=(n,req,val,ok,ref)=>r.push({n,req,val,st:ok===null?'warn':ok?'ok':'bad',ref});
 const balance=sum(d.lotes,d.remSL,d.vias,d.rec,d.pz,d.edu,d.otf,d.otros,d.desc);
 if(d.remSL>0)add('Remanente sin lotizar','Asignar a lotes, aportes o vías',fm(d.remSL,0)+' m²',null,'Control interno');
 add('Cuadro de áreas cuadra con el área bruta','= '+fm(d.bruta,0)+' m²',fm(balance,0)+' m²',Math.abs(balance-d.bruta)<=1,'Control interno');
 if(t.lote){add('Lote mínimo','≥ '+t.lote+' m²',fm(d.lmin,1)+' m²',d.lmin>=t.lote,'TH.010 Art. 9');
  add('Frente mínimo','≥ '+t.frente+' m',fm(d.fmin,2)+' m',d.fmin>=t.frente,'TH.010 Art. 9');}
 if(d.fondo&&d.fmin){add('Fondo medio del lote','≥ '+NORMAS.lote.fondoMin+' m y ≤ 4 × frente ('+fm(4*d.fmin,1)+' m)',fm(d.fondo,1)+' m',d.fondo>=NORMAS.lote.fondoMin&&d.fondo<=4*d.fmin,'GH.020');}
 if(d.manz)add('Lado mayor de manzana','≤ '+NORMAS.manzana.max+' m',fm(d.manz,0)+' m',d.manz<=NORMAS.manzana.max,'GH.020');
 if(d.rec>0){
  add('Distancia de lotes a un parque','≤ '+P.dist+' m',d.d300?'Declarado':'No declarado',d.d300,'GH.020 Art. 28');
  if(d.bruta>P.concHa*1e4){const req=(d.bruta-d.desc)*(t.ap.rec||0)/100;add('Área concentrada de recreación (habilitación > '+P.concHa+' ha)','Un área ≥ '+P.concPct+'% del aporte exigido ('+fm(req*P.concPct/100,0)+' m²)','Por verificar en plano',null,'GH.020 Art. 30')}}
 for(const [id,v] of Object.entries(NORMAS.vias)){
  const ve=d[`v${id}_ver`],es=d[`v${id}_est`],ca=d[`v${id}_cal`];if(!ve&&!es&&!ca)continue;
  const ok=ve>=v.ver&&es>=v.est&&ca>=v.cal,tot=id==='p'?2*ve+2*es+2*ca:2*ve+es+2*ca,min=id==='p'?2*v.ver+2*v.est+2*v.cal:2*v.ver+v.est+2*v.cal;
  add('Vía local '+v.n+': módulos','vereda '+fm(v.ver,2)+' · estac. '+fm(v.est,2)+' · carril '+fm(v.cal,2)+' (sección '+fm(min,2)+' m)','sección '+fm(tot,2)+' m',ok,'GH.020 Art. 5');}
 if(t.club){const vh=div(d.nviv,d.bruta/1e4);add('Tipo club: área bruta mínima','≥ 1 ha',fm(d.bruta/1e4,2)+' ha',d.bruta>=NORMAS.club.areaMin,'TH.010 Art. 24');
  add('Tipo club: viviendas por hectárea bruta','≤ 25 viv/ha',fm(vh,1)+' viv/ha',vh<=NORMAS.club.vivHa,'TH.010 Art. 25');}
 if(['t3','t4','t5','t6'].includes(d.tipo)){const pv=div(d.vis,d.bruta-d.desc)*100;add('Lotes para vivienda de interés social','≥ 10% del área habilitada (lo fija el plan)',d.vis?fm(pv,1)+'%':'No declarado',d.vis?pv>=NORMAS.vis:null,'Ley 31313 Art. 49');}
 return r;
}
function indicadores(d){
 const P=d.nviv*d.hpv,ha=d.bruta/1e4,han=d.lotes/1e4,epe=sum(d.rec,d.pz);
 return{P,list:[
 ['Población estimada',P,'hab','viviendas × hab/vivienda',0],
 ['Densidad poblacional bruta',div(P,ha),'hab/ha','población ÷ área bruta',0],
 ['Densidad poblacional neta',div(P,han),'hab/ha','población ÷ área de lotes de vivienda',0],
 ['Densidad habitacional bruta',div(d.nviv,ha),'viv/ha','viviendas ÷ área bruta',1],
 ['Densidad habitacional neta',div(d.nviv,han),'viv/ha','viviendas ÷ área de lotes de vivienda',1],
 ['Coeficiente de edificabilidad bruto',div(d.techada,d.bruta),'','área techada ÷ área bruta',2],
 ['Coeficiente de edificabilidad neto',div(d.techada,d.lotes),'','área techada ÷ área de lotes',2],
 ['Recreación pública por habitante',div(d.rec,P),'m²/hab','recreación pública ÷ población',2],
 ['Espacio público efectivo por habitante',div(epe,P),'m²/hab','(recreación + parques zonales) ÷ población',2],
 ['Equipamiento por habitante',div(sum(d.edu,d.otf),P),'m²/hab','(educación + otros fines) ÷ población',2],
 ['Suelo para vías',div(d.vias,d.bruta)*100,'%','vías locales ÷ área bruta',1],
 ['Suelo de espacio público abierto',div(epe,d.bruta)*100,'%','(recreación + parques zonales) ÷ área bruta',1],
 ['Área de lote por vivienda',div(d.lotes,d.nviv),'m²/viv','lotes de vivienda ÷ viviendas',1]]};
}
function regional(d,I){
 const P=I.P,D=div(P,d.bruta/1e4),verde=sum(d.rec,d.pz),equip=sum(d.edu,d.otf),r=[];
 const row=(pais,norma,exige,proy,ok)=>r.push({pais,norma,exige,proy,st:ok?'ok':'bad'});
 row('Colombia','Decreto 1077/2015, espacio público efectivo','≥ 15 m²/hab',fm(div(verde,P),2)+' m²/hab',div(verde,P)>=15);
 const cv=D<=70?0.1*D:Math.min(0.003*D+6.79,10),ce=D<=70?0.03*D:Math.min(0.002*D+1.86,4);
 row('Chile','OGUC Art. 2.2.5, cesión de áreas verdes (densidad '+fm(D,0)+' hab/ha)',fm(cv,2)+'% = '+fm(d.bruta*cv/100,0)+' m²',fm(div(verde,d.bruta)*100,2)+'% = '+fm(verde,0)+' m²',verde>=d.bruta*cv/100);
 row('Chile','OGUC Art. 2.2.5, cesión para equipamiento',fm(ce,2)+'% = '+fm(d.bruta*ce/100,0)+' m²',fm(div(equip,d.bruta)*100,2)+'% = '+fm(equip,0)+' m²',equip>=d.bruta*ce/100);
 row('Chile','CNDU/SIEDU, plazas y parques','≥ 10 m²/hab',fm(div(verde,P),2)+' m²/hab',div(verde,P)>=10);
 const ar=P<=2000?[3.5,1]:P<=3000?[4,1]:P<=4000?[4.5,1]:P<=5000?[5,1.5]:[6,2];
 row('Argentina','DL 8912/77 Art. 56, áreas verdes en ampliación urbana ('+fm(P,0)+' hab)',ar[0]+' m²/hab = '+fm(ar[0]*P,0)+' m²',fm(verde,0)+' m²',verde>=ar[0]*P);
 row('Argentina','DL 8912/77 Art. 56, reserva para equipamiento',ar[1]+' m²/hab = '+fm(ar[1]*P,0)+' m²',fm(equip,0)+' m²',equip>=ar[1]*P);
 row('Argentina','DL 8912/77 Art. 45, FOT residencial','≤ 2.5',fm(div(d.techada,d.lotes),2)+' (neto)',div(d.techada,d.lotes)<=2.5);
 const util=d.bruta-d.desc-d.vias,ces=sum(verde,equip),pc=div(ces,util)*100,tot=div(ces+d.vias,d.bruta-d.desc)*100;
 row('Ecuador','COOTAD Art. 424, verde y comunal sobre área útil','15% a 25%, mitad verde',fm(pc,1)+'%, verde '+fm(div(verde,ces)*100,0)+'%',pc>=15&&verde>=ces/2);
 row('Ecuador','COOTAD Art. 424, verde + comunal + vías','≤ 35% del predio',fm(tot,1)+'%',tot<=35);
 row('ONU-Hábitat','Cinco principios, densidad','≥ 150 hab/ha',fm(D,0)+' hab/ha',D>=150);
 row('ONU-Hábitat','Cinco principios, suelo para calles','≥ 30%',fm(div(d.vias+d.desc,d.bruta)*100,1)+'%',div(d.vias+d.desc,d.bruta)>=0.3);
 row('ONU-Hábitat','Cinco principios, espacio público abierto','15% a 20%',fm(div(verde,d.bruta)*100,1)+'%',div(verde,d.bruta)>=0.15);
 return r;
}

function estimados(d){
 const t=NORMAS.tipos[d.tipo],base=Math.max(d.bruta-d.desc,0);
 const apT=Object.entries(t.ap).reduce((s,[k,p])=>s+(d['r_'+k]?0:Math.max(base*p/100,d[k]||0)),0);
 const libre=base-apT-(d.otros||0),viasEst=d.lotes>0?libre-d.lotes:NaN,dispLotes=libre-(d.vias||0);
 return{base,apT,libre,viasEst,dispLotes,maxLotes:t.lote?Math.floor(Math.max(dispLotes,0)/t.lote):NaN,t};
}

if(typeof module!=='undefined')module.exports={usarNormas,fm,sum,div,aportes,estandares,indicadores,regional,estimados};
