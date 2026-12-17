// Workspace · decisiones locales, unidades y consulta de fuentes
(function(root){
'use strict';
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const vocab={agua:'water',deshumidificador:'dehumidifier',deshumidificadores:'dehumidifiers',secado:'drying',humedad:'moisture',inundacion:'flood',inundaciones:'flood',seguro:'insurance',cobertura:'coverage',sotano:'basement',pared:'wall',alfombra:'carpet',aislamiento:'insulation',madera:'wood',hormigon:'concrete',moho:'mold',medidor:'meter',seguridad:'safety',limpieza:'cleanup',generador:'generadores',ventiladores:'fans',contencion:'containment',filtros:'filters',equipos:'equipment',reclamo:'claim',presion:'pressure',vapor:'vapor',relativa:'relative',escombros:'debris',ventilacion:'ventilation',techo:'ceiling',electricidad:'electrical',desecante:'desiccant',tuberias:'pipes',ventanas:'windows',polvo:'dust',respirador:'respirator',materiales:'materials',registros:'logs',temperatura:'temperature'};
Object.assign(vocab,{
 libros:'books',libro:'books',papeles:'papers',documentos:'papers',mojados:'wet',mojadas:'wet',mojado:'wet',mojada:'wet',empapado:'wet',muebles:'furniture',tapiceria:'upholstered',tapizado:'upholstered',cortinas:'drapes',fibras:'fibers',suelos:'flooring',piso:'flooring',paredes:'walls',concreto:'concrete',vinilo:'vinyl',ceramica:'ceramic',baldosas:'tiles',subpiso:'subfloor',subsuelo:'subfloor',metal:'metals',yeso:'gypsum',vidrio:'fiberglass',celulosa:'cellulose',impermeable:'waterproof',perdida:'loss',perdidas:'losses',edificio:'building',contenido:'contents',danos:'damage',dano:'damage',hogar:'home',casas:'homes',escuelas:'schools',comercial:'commercial',calefaccion:'heating',poliza:'policy',siniestro:'claim',asegurado:'insured',aseguradora:'insurer',deducible:'deductible',depreciacion:'depreciation',vivienda:'dwelling',reparaciones:'repairs',limpiar:'clean',secar:'dry',secadores:'dryers',desinfeccion:'disinfectant',desinfectante:'disinfectant',detergente:'detergent',filtro:'filter',guantes:'gloves',mascara:'mask',proteccion:'protection',aspiradora:'vacuum',extraccion:'extraction',riesgos:'hazards',plomo:'lead',asbesto:'asbestos',aire:'air',esporas:'spores',peligros:'hazards',negativa:'negative',aislante:'insulation',biocidas:'biocides',escaleras:'stairs',tejas:'shingles',cimientos:'foundation',rastrero:'crawlspace',techos:'ceilings',regla:'rule',contaminada:'contaminated',contaminado:'contaminated',residuales:'sewage',salud:'health',mediciones:'readings',lecturas:'readings',capacidad:'capacity',instrumentos:'instruments',galones:'gallons',temperaturas:'temperatures',medidores:'meters',monitoreo:'monitoring',estandar:'standard',meta:'goal'
});
const stop=new Set('lumi biblioteca busca buscar consulta de campo pregunta en una para por como con sobre necesito puede puedo que hacer tengo cual donde dime segun debo hacer manejar debo tratar recomienda necesito tengo puedo hacer hacerle sobre manuales manual las los del hay son una esta eso usar pagina pdf page pages field guide library search book find what how why can may should the and for from with are this use about does after'.split(' '));
let index;
function search(text){
 const lib=root.LumiIndice;if(!lib)return [];
 const q=norm(text);
 const direct=q.match(/\b(fema|epa|hud|tabla|guia|iicrc) (?:p |pagina |page |pdf )?(\d+)\b/);
 if(direct)return Number(direct[2])>=1&&Number(direct[2])<=lib.docs[direct[1]][2]?[{key:direct[1],page:Number(direct[2])}]:[];
 if(!index){
   index=new Map();
   for(const [key,page,length,counts] of lib.pages)for(const [term,count] of counts){
     if(!index.has(term))index.set(term,[]);
     index.get(term).push({key,page,length,count});
   }
 }
 const terms=[...new Set(q.split(' ').filter(t=>t.length>2&&!stop.has(t)&&!Object.hasOwn(lib.docs,t)))].slice(0,20);
 const source=q.match(/\b(fema|epa|hud|iicrc|tabla|guia)\b/)?.[1];
 const scores=new Map();
 for(const term of terms){
   const hits=new Map();
   for(const word of new Set([term,Object.hasOwn(vocab,term)?vocab[term]:term])){
     const found=index.get(word)||[];
     for(const {key,page,length,count} of found){
       if(source&&key!==source)continue;
       const id=key+':'+page,weight=Math.log(1+(393-found.length+.5)/(found.length+.5))*count*2.2/(count+1.2*(.25+.75*length/350));
       if(!hits.has(id)||hits.get(id).weight<weight)hits.set(id,{key,page,weight});
     }
   }
   for(const [id,{key,page,weight}] of hits){
     const entry=scores.get(id)||{key,page,score:0,hits:0};
     entry.score+=weight;entry.hits++;scores.set(id,entry);
   }
 }
 return [...scores.values()].filter(x=>x.hits>=Math.ceil(terms.length/2)).sort((a,b)=>b.hits-a.hits||b.score-a.score).slice(0,4);
}
const ref=x=>root.LumiIndice.docs[x.key][0]+' · PDF p. '+x.page;
function citedPages(reply){
 const lib=root.LumiIndice;
 if(!lib)return [];
 const results=[];
 for(const line of reply.split('\n')){
   const m=line.match(/PDF pp?\. (\d+)(?:[–-](\d+))?/);
   if(!m)continue;
   const k=Object.keys(lib.docs).find(k=>line.startsWith(lib.docs[k][0]))||
    (/^FEMA/.test(line)?'fema':/^EPA/.test(line)?'epa':null);
   if(!k)continue;
   for(let n=+m[1];n<=Math.min(+m[2]||+m[1],lib.docs[k][2])&&results.length<4;n++){
     if(n>0&&!results.some(x=>x.key===k&&x.page===n))results.push({key:k,page:n});
   }
 }
 return results;
}
function excerpt(body,text){
 if(!body)return '';
 const keywords=norm(text).split(' ').filter(t=>t.length>2&&!stop.has(t));
 const terms=new Set(keywords.flatMap(t=>[t,Object.hasOwn(vocab,t)?vocab[t]:t]));
 const lines=body.split(/\n+/);let best=-1,score=0;
 lines.forEach((line,i)=>{
   const hit=new Set(norm(line).split(' ').filter(w=>terms.has(w))).size;
   if(hit>score){best=i;score=hit}
 });
 return best<0?'':lines.slice(Math.max(0,best-1),best+2).join(' ').slice(0,420);
}
const fmt=n=>Number(n.toFixed(2)).toString();
function calc(text,en){
 const t=text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/(\d),(\d)/g,'$1.$2').replace(/×/g,'x').replace(/(\d)(ft|m|pies|feet)\b/g,'$1 $2').replace(/\b(ft|m)([23])\b/g,'$1');
 const say=(es,eng)=>en?eng:es;
 const values=[...t.matchAll(/-?\d+(?:\.\d+)?/g)].map(m=>Number(m[0]));
 const ask=say('Confirma las dimensiones y usa una sola unidad. No mezcles medidas ni incluyas desperdicio.','Confirm dimensions in one unit. Do not mix units or include waste.');
 const gpp=/\b(gpp|granos por libra|grains per pound|depresion de granos|grain depression)\b/.test(t);
 if(gpp&&/\b(entrada|inlet)\b/.test(t)&&/\b(salida|outlet)\b/.test(t)){
   const a=t.match(/\b(?:entrada|inlet)\s*[:=]?\s*(\d+(?:\.\d+)?)/),b=t.match(/\b(?:salida|outlet)\s*[:=]?\s*(\d+(?:\.\d+)?)/);
   if(!a||!b||values.length!==2||/%/.test(t))return say('Indica entrada y salida en GPP.','Provide inlet and outlet in GPP.');
   return say('Diferencia de granos','Grain depression')+' = '+a[1]+' − '+b[1]+' = '+fmt(+a[1]-b[1])+' GPP. '+say('Compara lecturas simultáneas.','Compare simultaneous readings.');
 }
 if(gpp&&values.length){
   const temp=t.match(/(-?\d+(?:\.\d+)?)\s*°?\s*([fc])\b/),rh=t.match(/(\d+(?:\.\d+)?)\s*%/),press=t.match(/(\d+(?:\.\d+)?)\s*kpa\b/);
   const c=temp&&(temp[2]==='c'?+temp[1]:(+temp[1]-32)*5/9),p=press?+press[1]:101.325;
   if(!temp||!rh||c<0||c>50||+rh[1]>100||p<60||p>110||values.length!==(press?3:2)||/-\s*\d/.test(t))return say('Necesito 0–50 °C o 32–122 °F y HR de 0–100 %. Presión opcional en kPa (60–110).','Provide 0–50 °C or 32–122 °F and 0–100% RH. Optional pressure in kPa (60–110).');
   // ASHRAE Fundamentals, saturation pressure over liquid water, Pa.
   const k=c+273.15;
   const sat=Math.exp(-5800.2206/k+1.3914993-.048640239*k+.000041764768*k*k-.000000014452093*k**3+6.5459673*Math.log(k))/1000;
   const pv=sat*Number(rh[1])/100;
   return '≈ '+fmt(7000*.621945*pv/(p-pv))+' GPP · '+(press?say('presión','pressure'):say('presión supuesta','assumed pressure'))+' '+p+' kPa. '+say('Estimación psicrométrica, no certifica el secado.','Psychrometric estimate, not proof of drying.');
 }
 const dims=/\b(?:por|by|x)\b|\d\s*x\s*\d/.test(t);
 const area=/\b(?:area|superficie|drywall|corte|square feet|pies cuadrados|ft2|ft²|pared|wall|alfombra|carpet|plastico|plastic|aislamiento|insulation|flooring)\b/.test(t);
 const volume=/\b(?:volumen?|cubicos|cubic feet|ft3|cuarto|room)\b/.test(t);
 if(values.length<2||!dims||(!area&&!volume&&!/\b(?:zocalo|rodapie|baseboard|perimetro|perimeter)\b/.test(t))||/\b(?:fans?|ventiladores|dehus?|dehumidifiers?|deshumidificadores|air movers|equipos|hours?|horas?|dias|days|precio|cost|pago)\b/.test(t))return null;
 if(values.some(v=>!Number.isFinite(v)||v<=0||v>10000)||/[/'"′″%]|\b(?:menos|minus|excepto|except|puertas?|ventanas?|windows?|doors?|pulgadas?|inches|in|cm|mm|yardas?|yards?)\b/.test(t))return ask;
 const m=/\b(?:m|m2|m3|metros?|meters?)\b/.test(t),f=/\b(?:ft|ft2|ft3|feet|foot|pie|pies|lf|sf)\b/.test(t);
 if(/\b(?:zocalo|rodapie|baseboard|perimetro|perimeter)\b/.test(t)&&!area&&values.length===2&&m!==f){
   const perimeter=2*(values[0]+values[1]);
   return say('Si es rectangular, perímetro bruto','If rectangular, gross perimeter')+' = 2 × ('+values.join(' + ')+') = '+fmt(perimeter)+(m?' m ≈ '+fmt(perimeter/.3048)+' ft':' ft')+'. '+say('Falta descontar las aberturas.','Deduct openings separately.');
 }
 const power=volume&&values.length===3?3:area&&values.length===2?2:0;
 if(!power||m===f)return ask;
 const value=values.reduce((a,b)=>a*b,1),unit=power===2?'²':'³';
 return values.join(' × ')+' = '+fmt(value)+' '+(m?'m':'ft')+unit+(m?' ≈ '+fmt(value/.3048**power)+' ft'+unit:'')+'. '+say('Medida bruta, sin descuentos.','Gross measurement before deductions.');
}
function explain(text,en){
 const q=norm(text),say=(a,b)=>en?b:a;
 if(/\b(s500|s 500|iicrc)\b/.test(q))return null;
 if(/\b(hepa)\b/.test(q)&&/\b(que es|para que|what|purpose)\b/.test(q))return say('HEPA identifica un filtro de aire de alta eficiencia para partículas. La EPA describe aspiradoras HEPA para limpieza final tras el secado y el retiro de material contaminado.','HEPA means high-efficiency particulate air filtration. EPA describes HEPA vacuuming for final cleanup after drying and removal of contaminated material.')+'\nEPA · PDF p. 23';
 if(/\b(lgr|desecante|desiccant)\b/.test(q)&&/\b(diferencia|difference|vs|que es|what|comparar)\b/.test(q))return say('El LGR enfría el aire para condensar humedad. El desecante retiene vapor en un medio absorbente. La selección requiere condiciones y capacidades del equipo.','An LGR cools air to condense moisture. A desiccant uses a moisture-absorbing medium. Selection depends on conditions and equipment capacity.')+'\nFEMA NFIP · PDF pp. 283–284';
 if(/\b(depresion de granos|grain depression)\b/.test(q))return say('Resta los GPP de salida de los GPP de entrada del mismo equipo en el mismo momento. Escribe «entrada 70 salida 48 GPP».','Subtract outlet GPP from inlet GPP at the same time on the same unit. Try “inlet 70 outlet 48 GPP”.')+'\nFEMA NFIP · GPP · PDF p. 284';
 if(/\b(humedad relativa|relative humidity|gpp|punto de rocio|dew point)\b/.test(q))return say('La HR es un porcentaje de saturación a esa temperatura. GPP mide granos de vapor por libra de aire seco. El punto de rocío es la temperatura de saturación. Para estimar GPP necesito temperatura y HR.','RH is percent saturation at that temperature. GPP measures grains of vapor per pound of dry air. Dew point is the saturation temperature. To estimate GPP provide temperature and RH.')+'\nFEMA NFIP · PDF pp. 283–284';
 if(/\b(medidor de pines|moisture meter|pin meter|medidor de humedad)\b/.test(q))return say('Verifica el material y la configuración según el fabricante. Usa la sonda en puntos seguros y comparables. Registra lugar, material, lectura y referencia seca. Repite en los mismos puntos para ver la tendencia.','Check the material and manufacturer settings. Use the probe at safe, comparable locations. Log location, material, reading and dry reference. Repeat at those points to monitor trends.')+'\nEPA · PDF p. 29 · FEMA NFIP · PDF p. 84';
 if(/\b(quitar|retirar|pickup|remove|pick up)\b/.test(q)&&/\b(deshumidificador|dehumidifier|dehu)\b/.test(q))return say('No puedo autorizar el retiro con esta información. Compara las lecturas actuales por material y zona con la meta de secado, registra la tendencia y confirma con el encargado.','I cannot authorize pickup from this alone. Compare readings per material and location with the drying goal, record the trend and confirm with the supervisor.')+'\nFEMA NFIP · PDF p. 84 · '+say('Procedimiento interno','Company procedure');
 if(/\b(clean|limpiar)\b/.test(q)&&/\b(vinyl|vinilo)\b/.test(q))return say('Para agua limpia reciente y sin moho, limpia el vinilo con un paño húmedo, agua y detergente suave. Deja secar y comprueba también el subpiso.','For recent clean water damage without mold, damp wipe vinyl with water and mild detergent. Allow it to dry and check the subfloor too.')+'\nEPA · Water Damage Table 1 · PDF p. 1';
 return null;
}
// Comparisons use only the quantities stated in this turn. No inventory writes.
function fieldChecks(text,en){
 const q=norm(text),say=(es,eng)=>en?eng:es;
 const t=text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/(\d),(\d)/g,'$1.$2');
 const ref=n=>'\nFEMA NFIP · PDF p. '+n;
 const balance=/\b(?:cuadra(?:n|r)?|saldo|balance|reconcile|equipos? en sitio|equipment left)\b/.test(q);
 if(balance&&!/\b(?:moisture map|motion map|mapa de humedad|floor plan)\b/.test(q)&&/\b(?:equipos?|equipment|hepa|fans?|ventiladores|dehus?|deshumidificadores|air movers?|bandejas?|trays?)\b/.test(q)){
   const help=say('Por cada tipo de equipo, usa el saldo inicial más lo instalado menos lo retirado. Compáralo con lo que figura en sitio. Ejemplo para un solo tipo: «Saldo HEPA inicial 0 instalados 3 retirados 2 en sitio 1».','For one equipment type, add installations to the starting count and subtract removals. Compare with the on-site count. Try “HEPA balance initial 0 installed 3 removed 2 on site 1”.');
   const cite='\n'+say('Procedimiento interno','Company procedure');
   const m=t.match(/\b(?:inicial|initial|starting)\s*[:=]?\s*(\d+)[,; ]+(?:instalad[oa]s?|installed)\s*[:=]?\s*(\d+)[,; ]+(?:retirad[oa]s?|removid[oa]s?|removed)\s*[:=]?\s*(\d+)[,; ]+(?:en sitio|on[ -]?site)\s*[:=]?\s*(\d+)\b/);
   const kinds=[/\bhepa\b/,/\b(?:fans?|ventiladores|air movers?)\b/,/\b(?:dehus?|deshumidificadores)\b/,/\b(?:bandejas?|trays?)\b/];
   if(!m||kinds.filter(r=>r.test(q)).length>1||t.match(/\d+/g)?.length!==4||m.slice(1).some(x=>x.length>5))return help+cite;
   const [start,added,removed,onSite]=m.slice(1).map(Number),left=start+added-removed;
   if(left<0)return say('Se retiraron más equipos de los disponibles. Revisa el saldo inicial y las visitas anteriores.','More equipment was removed than available. Check the initial count and previous visits.')+cite;
   const diff=onSite-left;
   return start+' + '+added+' − '+removed+' = '+left+say(' esperados en sitio. ',' expected on site. ')+
    (diff===0?say('El conteo cuadra.','Counts match.'):say('La hoja muestra ','The sheet shows ')+onSite+say('. Diferencia: ','. Difference: ')+(diff>0?'+':'')+diff+'.')+
    say(' Verifica fecha, dirección y constancia de retiro antes de cerrar.',' Verify date, address and pickup record before closing.')+cite;
 }
 if(/\b(?:ach|renovaciones de aire|cambios de aire por hora|air changes per hour)\b/.test(q)){
   const flow=t.match(/\b(\d+(?:\.\d+)?)\s*cfm\b/),volume=t.match(/\b(\d+(?:\.\d+)?)\s*(?:ft[³3]|pies cubicos|cubic feet)(?!\w)/);
   const cite='\nCDC · Ventilation FAQs · ACH';
   if(!flow||!volume||+volume[1]<=0||+flow[1]<=0||/[-−]\s*\d/.test(t)||t.replace(/ft3/g,'ft³').match(/\d+(?:\.\d+)?/g)?.length!==2||[flow,volume].some(m=>!Number.isFinite(+m[1])||+m[1]>1e8||+m[1]<.01))return say('Renovaciones por hora = caudal de aire limpio en CFM × 60 ÷ volumen en ft³. Ejemplo: «Calcula ACH 80 CFM en 1200 ft³». Usa el caudal efectivo, no la simple recirculación.','Air changes per hour = clean airflow in CFM × 60 ÷ volume in ft³. Try “Calculate ACH 80 CFM in 1200 ft³”. Use effective clean airflow, not simple recirculation.')+cite;
   return flow[1]+' × 60 ÷ '+volume[1]+' ≈ '+fmt(+flow[1]*60/+volume[1])+' ACH. '+say('Supone caudal efectivo de aire limpio. No confirma presión negativa ni seguridad de entrada.','Assumes effective clean airflow. This does not confirm negative pressure or safe entry.')+cite;
 }
 if(/\b(?:lecturas diarias|tendencia de humedad|comparar lecturas|compara lecturas|compare readings|moisture trend|daily readings)\b/.test(q)){
   const m=t.match(/\b(?:ayer|yesterday)\s*[:=]?\s*(\d+(?:\.\d+)?)\s*%[,; ]+(?:hoy|today)\s*[:=]?\s*(\d+(?:\.\d+)?)\s*%[,; ]+(?:meta|goal)\s*[:=]?\s*(\d+(?:\.\d+)?)\s*%/);
   if(!m||m.slice(1).some(x=>+x>100)||t.match(/%/g)?.length!==3||t.match(/\d+(?:\.\d+)?/g)?.length!==3||/\b(?:hr|rh|gpp|humedad relativa|relative humidity)\b/.test(q))return say('Compara el mismo material, punto, medidor y escala. Registra cada lectura y su ubicación. Para porcentajes del material prueba «Compara lecturas ayer 24% hoy 18% meta 15%».','Compare the same material, location, meter and scale. Log each reading and location. For material percentages try “Compare readings yesterday 24% today 18% goal 15%”.')+ref(84);
   const [a,b,g]=m.slice(1).map(Number);
   const units=n=>Math.abs(n)===1?say(' punto',' point'):say(' puntos',' points');
   return say('Cambio desde ayer: ','Change since yesterday: ')+fmt(b-a)+say(units(b-a)+(Math.abs(b-a)===1?' porcentual':' porcentuales')+'. Hoy menos la meta: ',' percentage'+units(b-a)+'. Today minus goal: ')+fmt(b-g)+units(b-g)+say('. Verifica los demás puntos y materiales antes de retirar equipos.','. Verify all other locations and materials before removing equipment.')+ref(84);
 }
 if(/\b(?:clase|class)\b/.test(q)&&/\b(?:categoria|category)\b/.test(q)&&/\b(?:agua|water)\b/.test(q))return say('La categoría describe la contaminación del agua. La clase estima la carga de evaporación según cuánto se mojó y qué materiales absorbieron agua. No asignes una a partir de la otra.','Category describes water contamination. Class estimates evaporation load based on wet areas and affected materials. Do not infer one from the other.')+ref(283)+' · S500 (2015) §10.4.3';
 if(!/\b(?:que es|que significa|que son|para que sirve|explica\w*|diferencia|what|define|explain|meaning|difference)\b/.test(q))return null;
 const lexicon=[
 [/\bcfm\b/,283,'CFM mide caudal en pies cúbicos por minuto. Comprueba qué caudal entrega el equipo en las condiciones reales.','CFM is airflow in cubic feet per minute. Check actual delivered airflow under job conditions.'],
 [/\b(?:camara de secado|drying chamber)\b/,283,'Una cámara de secado es un espacio delimitado para controlar el secado. Identifica el límite y registra los materiales y las lecturas dentro de la zona.','A drying chamber is a space bounded to control drying. Identify the boundary and record materials and readings inside.'],
 [/\b(?:condensacion|condensation)\b/,283,'La condensación ocurre cuando el vapor pasa a líquido. Compara la temperatura superficial con el punto de rocío del aire cercano.','Condensation is vapor turning to liquid. Compare surface temperature with the dew point of nearby air.'],
 [/\b(?:emc|equilibrio higroscopico|humedad de equilibrio|equilibrium moisture content)\b/,284,'EMC es la humedad de equilibrio de un material cuando deja de ganar o perder humedad neta bajo condiciones ambientales estables.','EMC is the moisture content at which a material no longer gains or loses moisture overall under stable conditions.'],
 [/\b(?:porosidad|porosity|permeabilidad|permeability)\b/,284,'La porosidad describe los espacios vacíos de un material. La permeabilidad indica la facilidad con la que la humedad lo atraviesa.','Porosity describes void space in a material. Permeability describes how readily moisture passes through it.'],
 [/\b(?:moisture content|contenido de humedad|mc)\b/,284,'MC indica humedad del material respecto a su peso seco. Confirma si el medidor muestra porcentaje real o una escala relativa.','MC describes moisture relative to dry material weight. Check if the meter displays an actual percentage or a relative scale.'],
 [/\b(?:dano secundario|secondary damage)\b/,285,'Es daño nuevo en un área o material antes intacto. Documenta el cambio con fotos y lecturas comparables, sin atribuir una causa sin verificarla.','It is new damage to previously unaffected areas or materials. Document the change with photos and comparable readings before assigning a cause.'],
 [/\b(?:presion de vapor|vapor pressure)\b/,285,'La presión de vapor es la parte de la presión del aire que ejerce el vapor de agua. Una diferencia de presión de vapor puede impulsar el movimiento de humedad.','Vapor pressure is the part of air pressure exerted by water vapor. A vapor pressure difference can drive moisture movement.'],
 [/\b(?:evaporacion|evaporation)\b/,284,'La evaporación convierte agua líquida en vapor. Que la superficie se vea seca no confirma el secado interior.','Evaporation changes liquid water into vapor. A dry-looking surface does not prove internal dryness.']
 ];
 const hits=lexicon.filter(([r])=>r.test(q)).slice(0,2);
 return hits.length?hits.map(([,n,es,eng])=>say(es,eng)+ref(n)).join('\n\n'):null;
}

let memory=null;
const riskText=/No uses ventiladores|Do not run fans|Detén el trabajo|Stop work|Stay away|agua y del cableado|tabla 2|Table 2|generador portátil|portable generator|HVAC|climatización|presión negativa|negative pressure|S500/;
function reset(){memory=null}
function respond(text,english,owner){
 let q=norm(text);
 if(!owner||!q||q.length>1600)return null;
 const en=/\bbalance\b.*\binitial\b/.test(q)||/^(?:hey lumi |lumi )?(what|how|should|can|when|is|compare|calculate|library|field|why|and if|inlet)\b/.test(q)||english&&!/^(?:lumi )?(que|como|puedo|consulta|biblioteca|calcula|entrada|y si)\b/.test(q);
 const say=(a,b)=>en?b:a;
 const explicit=/^(?:lumi )?(?:biblioteca|library|consulta de campo|pregunta de campo|field question)\b/.test(q);
 const prev=memory?.owner===owner&&Date.now()-memory.at<600000?memory:null;
 if(memory&&owner!==memory.owner)reset();
 memory=null;
 const follow=prev&&/^(?:y si|y en ese|y entonces|y con|y ahora|and if|what if|and with|how about|en ese caso|pero si)\b/.test(q);
 if(follow&&prev.topic){
   text=(en?'What about ':'Qué hago con ')+prev.topic+' '+text+(prev.danger?(en?' contaminated water':' agua contaminada'):prev.mold?(en?' mold':' moho'):'');
   q=norm(text)
 }
 const basic=root.LumiCampo.answer(text,english);
 const guard=basic&&riskText.test(basic)&&(!/S500/.test(basic)||/\b(s ?500|iicrc)\b/.test(q)||/No uses|Do not run|Detén|Stop work|Stay away|Aléjate/.test(basic));
 if(!guard&&!explicit&&/\b(?:manda\w*|envia\w*|abre\w*|borra\w*|guarda(?:me|lo|la|r)?|anota\w*|sube\w*|pon|apunta|agrega\w*|dile|busca\w*|send|show|upload|save|add|delete|open|payroll|nomina|labor log|mensaje\w*|chat|llama\w*|pago|pagaron|instalaron|camioneta|troca|in the truck)\b/.test(q))return null;
 const ask=explicit||follow||/[¿?]/.test(text)||/^(?:(?:lumi|oye|hey) )*(?:que|como|puedo|cuando|explica\w*|calcula\w*|cuant\w*|what|can|how|calculate|compara lecturas|compare readings|saldo|balance|ach|gpp|inlet|entrada|volumen|volume|area)\b/.test(q);
 const topic=q.match(/\b(?:drywall|sheet ?rock|tabla ?roca|alfombra|carpet|concreto|concrete|vinilo|vinyl|madera|wood|dehu|deshumidificador|dehumidifier|hvac|generador|generator)\b/)?.[0];
 let reply=guard?basic:(ask&&(fieldChecks(text,en)||calc(text,en)||explain(text,en)))||basic;
 const direct=/^(?:lumi )?(?:biblioteca|library)\b/.test(q);
 const lookup=ask&&/\b(?:libros?|books?|papeles|papers|tapiceria|upholstery|cortinas|drapes|materiales|materials|escombros|debris|respirador|respirator|floodwater|inundacion|biocidas|biocides|esporas|spores|desinfeccion)\b/.test(q)&&/\b(?:agua|water|mojad\w*|wet|secar|dry|humedad|damp|moho|mold|inundacion|flood|limpieza|cleanup|epa|fema)\b/.test(q);
 const tech=/\b(?:drying|dehu|deshumidificador|psychrometrics|psicrometria|gpp|hepa|lgr|water class|clase de agua|drywall|humedad|desecante|moho|mold|secado|carpet|alfombra|mitigacion|flood damage)\b/.test(q);
 if(!guard&&ask&&/\b(?:que humedad tiene|esta seco ya|ya esta seco|esta seca ya|ya esta seca|is it dry|is .* dry yet|current moisture content)\b/.test(q)&&topic)reply=say('No puedo determinar el secado sin lecturas actuales. Necesito el material, la zona, la lectura y la referencia seca comparable.','I cannot determine dryness without current readings. Provide material, location, reading and a comparable dry reference.')+'\nFEMA NFIP · PDF p. 84';
 if(!reply&&/\b(?:clase|class)\b/.test(q)&&/\b(?:categoria|category)\b/.test(q)&&/\b(?:agua|water)\b/.test(q))reply=say('No tengo una definición verificada de ambas en esta biblioteca. Confirma la clasificación con el supervisor.','I have no verified answer defining both in this library. Check classification with the supervisor.');
 if(!reply&&!explicit&&!lookup&&!(ask&&tech&&/\b(que es|como se|como hago|como seco|puedo secar|what is|what s|how do i|what does|what are)\b/.test(q)))return null;
 if(direct&&!guard)reply=null;
 const pending=!reply||/no tengo una definicion|no tengo una definición|no verified answer|no puedo determinar|cannot determine|no permiten confirmarlo|cannot verify|no incluye el s500|not in this library/i.test(reply);
 const results=(pending||direct)&&!guard?search(text):[];
 if(!reply&&lookup&&results.length)reply=say('Encontré estas referencias. Verifica el material y las condiciones antes de actuar.','I found these references. Verify material and conditions before acting.');
 if(!reply)reply=say('No tengo una respuesta verificada. Consulta al encargado antes de actuar.','I have no verified answer. Check with the supervisor before acting.');
 if(direct&&results.length&&!guard)reply=say('Coincidencias por contenido. Revisa la página original.','Content matches. Review the original page.');
 if(results.length)reply+='\n'+results.map(ref).join('\n');
 if(topic)memory={owner,topic,at:Date.now(),danger:/No uses ventiladores|Do not run fans|Detén el trabajo|Stop work|Stay away/.test(reply),
     urgent:/Detén el trabajo|Stop work|Stay away/.test(reply)?reply:null,
     mold:/tabla 2|Table 2/.test(reply)};
 if(follow&&prev.urgent&&!/Detén el trabajo|Stop work|Stay away/.test(reply)){
   memory=prev;return {reply:prev.urgent,results:[],en};
 }
 if(pending&&!direct){
   const key='lumi.campo.gaps.1.'+owner;
   try{
     const record=JSON.parse(localStorage.getItem(key)||'{}');
     const tag=topic||q.match(/\b(?:gpp|hepa|moho|secado|s500|lgr|drying|flood|mold)\b/)?.[0]||'otro';
     record[tag]=Math.min(99999,(Number(record[tag])||0)+1);
     localStorage.setItem(key,JSON.stringify(record));
   }catch{}
 }
 return {reply,results:results.length?results:citedPages(reply),showExcerpt:!guard&&results.length>0,en}
}
root.LumiTecnica=Object.freeze({respond,search,calc,reset,excerpt});
})(globalThis);
