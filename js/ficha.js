/* rne-hhuu · ficha.js
 * Ficha A4 (2 páginas) a partir del último cálculo. Solo arma HTML; la descarga
 * a PDF (jsPDF + html2canvas) la hace ui.js. Licencia MIT.
 */
const Ficha=(()=>{
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STX={ok:'Cumple',warn:'Revisar',bad:'No cumple'};
const st=(s,t)=>`<span class="st ${s}">${E(t||STX[s])}</span>`;
function html(L,SEG,ver){
 const {d,A,S,I,R,E:Es,T}=L,Li=I.list,tot=d.bruta||1;
 const hoy=new Date().toLocaleDateString('es-PE',{day:'2-digit',month:'2-digit',year:'numeric'});
 const foot=n=>`<div class="foot"><span>Ficha generada con hhuu. · ${E(ver)} · ${hoy}</span><span>Resultados orientativos: no reemplazan el certificado de parámetros ni la revisión municipal · ${n}/2</span></div>`;
 const head=`<div class="hd"><div><b class="br">hhuu.</b> <span>Ficha de habilitación urbana residencial</span></div><span>RNE TH.010 y GH.020 · Ley 31313</span></div>`;
 const seg=SEG.filter(s=>d[s[0]]>0);
 const kv=(k,v,c)=>`<div class="kv${c?' '+c:''}"><span>${k}</span><b>${v}</b></div>`;
 const nA=A.filter(a=>a.st!=='ok').length,nS=S.filter(s=>s.st==='bad').length,nW=S.filter(s=>s.st==='warn').length,nR=R.filter(r=>r.st==='ok').length;
 const p1=`<div class="page">${head}
 <h1>Del cuadro de áreas a la <i>ciudad habitable.</i></h1>
 <div class="g2">
  <section><h2>Datos del terreno</h2>
   ${kv('Área bruta',fm(d.bruta,0)+' m²','key')}${kv('Afectaciones y reservas',fm(d.desc,0)+' m²')}${kv('Base de cálculo de aportes',fm(Es.base,0)+' m²')}
   ${kv('Tipo de habilitación',E(T.n))}${kv('Lote y frente mínimos',T.lote?T.lote+' m² · '+T.frente+' m':'según proyecto')}
   ${kv('Zona con déficit de recreación',d.deficit?'Sí':'No')}${kv('Habitantes por vivienda',fm(d.hpv,0))}</section>
  <section><h2>Lotes y edificación</h2>
   ${kv('Lotes de vivienda',fm(d.nlotes,0)+' × '+fm(d.lmin,0)+' m² = '+fm(d.lotes,0)+' m²','key')}${kv('Remanente sin lotizar',d.absorbed?'0 m² (absorbido)':fm(d.remSL||0,0)+' m²')}
   ${kv('Lotes VIS',fm(d.vis,0)+' m² ('+fm(d.vis/(Es.base||1)*100,1)+'%)')}${kv('Frente · fondo de lote',fm(d.fmin,2)+' m · '+fm(d.fondo,1)+' m')}${kv('Distancia entre intersecciones',fm(d.manz,0)+' m')}
   ${kv('Área libre · pisos',fm(d.alib,0)+'% · '+fm(d.pisos,0))}${kv('Área techada por vivienda',fm(d.atv,0)+' m²')}${kv('Viviendas · habitantes',fm(d.nviv,0)+' · '+fm(I.P,0),'key')}</section>
 </div>
 <section><h2>Resumen</h2><div class="kpi">
  <div><b>${fm(Li[1][1],0)}</b><span>hab/ha, densidad bruta</span></div><div><b>${fm(Li[2][1],0)}</b><span>hab/ha, densidad neta</span></div>
  <div><b>${fm(Li[7][1],2)}</b><span>m²/hab de recreación pública</span></div><div><b>${fm(Li[5][1],2)}</b><span>coef. de edificabilidad bruto</span></div></div>
  <p class="sm">${st(nA?'bad':'ok',nA?nA+' aporte(s) por resolver':'Aportes completos')} · ${st(nS?'bad':'ok',nS?nS+' estándar(es) no cumplen':'Estándares verificados')}${nW?' · '+nW+' por revisar':''} · Contraste regional: alcanza ${nR} de ${R.length} referencias.</p></section>
 <section><h2>Reparto del suelo</h2><div class="bar">${seg.map(s=>`<div style="width:${d[s[0]]/tot*100}%;background:${s[2]}"></div>`).join('')}</div>
  <table><thead><tr><th>Uso</th><th class="n">m²</th><th class="n">%</th></tr></thead><tbody>${seg.map(s=>`<tr><td><i class="sw" style="background:${s[2]}"></i>${s[1]}</td><td class="n">${fm(d[s[0]],0)}</td><td class="n">${fm(d[s[0]]/tot*100,1)}</td></tr>`).join('')}<tr class="tt"><td>Área bruta</td><td class="n">${fm(d.bruta,0)}</td><td class="n">100.0</td></tr></tbody></table></section>
 <section><h2>Aportes reglamentarios</h2><table><thead><tr><th>Aporte</th><th class="n">%</th><th class="n">Exigido m²</th><th class="n">Entregado m²</th><th>Forma de entrega</th><th>Estado</th></tr></thead><tbody>${A.map(a=>`<tr><td>${E(a.nombre)}</td><td class="n">${a.p}</td><td class="n">${fm(a.ex,0)}</td><td class="n">${fm(a.en,0)}</td><td>${E(a.modo)}</td><td>${st(a.st,a.txt)}</td></tr>`).join('')}</tbody></table></section>
 ${foot(1)}</div>`;
 const p2=`<div class="page">${head}
 <section><h2>Estándares de diseño urbano</h2><table><thead><tr><th>Verificación</th><th>Exigencia</th><th>Proyecto</th><th>Estado</th><th>Norma</th></tr></thead><tbody>${S.map(s=>`<tr><td>${E(s.n)}</td><td>${E(s.req)}</td><td>${E(s.val)}</td><td>${st(s.st)}</td><td class="mu">${E(s.ref)}</td></tr>`).join('')}</tbody></table></section>
 <section><h2>Indicadores de habitabilidad</h2><table><thead><tr><th>Indicador</th><th class="n">Valor</th><th>Unidad</th><th>Fórmula</th></tr></thead><tbody>${Li.map(x=>`<tr><td>${E(x[0])}</td><td class="n"><b>${fm(x[1],x[4])}</b></td><td>${E(x[2]||'—')}</td><td class="mu">${E(x[3])}</td></tr>`).join('')}</tbody></table></section>
 <section><h2>Contraste regional</h2><table><thead><tr><th>País</th><th>Norma o estándar</th><th>Exigiría</th><th>Proyecto</th><th>Lectura</th></tr></thead><tbody>${R.map(r=>`<tr><td>${E(r.pais)}</td><td>${E(r.norma)}</td><td>${E(r.exige)}</td><td>${E(r.proy)}</td><td>${st(r.st,r.st==='ok'?'Alcanza':'No alcanza')}</td></tr>`).join('')}</tbody></table>
 <p class="sm mu">Referencias de la región para leer los indicadores; no son obligatorias en el Perú.</p></section>
 ${foot(2)}</div>`;
 return p1+p2;
}
return{html};
})();
