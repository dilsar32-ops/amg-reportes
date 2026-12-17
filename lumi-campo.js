// Preguntas de campo en Workspace. No consulta expedientes ni envía mensajes.
(function(root){
  'use strict';
  const refs={
  "fema": "FEMA · NFIP Claims Manual (junio 2025)",
  "epa": "EPA · Mold Remediation in Schools and Commercial Buildings",
  "hud": "NCHH / Enterprise · A Field Guide for Flooded Home Cleanup (2019)",
  "tabla": "EPA · Water Damage Table 1",
  "guia": "EPA y colaboradores · Guía de limpieza de moho después de desastres",
  "iicrc": "IICRC · Comunicado sobre agua y clima (2026)"
};
  const cards=[
  [
    "riesgo",
    "aguas? (negras?|servidas?|sucias?|residuales?|contaminadas?|de alcantarilla)|sewage|contaminad[ao]s?|black water|dirty water|cat(egor(y|ia))? ?3|drenaje|inundacion|floodwater|aguas? negras|agua de drenaje|water damage category 3|sewer|wastewater|agua de inodoro|agua del inodoro|agua sin identificar|agua desconocida|unknown water",
    "tabla",
    1,
    "No uses ventiladores hasta confirmar que el agua es limpia. Si sospechas contaminación, aísla el sector y consulta al responsable capacitado sobre contención y protección antes de intervenir.",
    "Do not run fans until the water is confirmed clean. If contamination is suspected, isolate the area and consult a trained supervisor about containment and protection first."
  ],
  [
    "lluvia",
    "lluvia|tormenta|rain|storm|weather",
    "iicrc",
    1,
    "La lluvia por sí sola no determina categoría 3. Evalúa la ruta del agua y las condiciones reales del sitio antes de clasificarla. Esta fuente es un comunicado del IICRC.",
    "Rain alone does not establish Category 3. Evaluate the water path and actual site conditions before classification. This source is an IICRC statement."
  ],
  [
    "generador",
    "generador(es)?|generator(s)?|monoxido",
    "guia",
    4,
    "Usa el generador portátil solo al aire libre, a 20 pies o más de los edificios y lejos de puertas y ventanas. Nunca en el garaje.",
    "Operate a portable generator outdoors only, at least 20 feet from buildings and away from doors and windows. Never inside a garage."
  ],
  [
    "hvac",
    "hvac|aire acondicionado|air conditioning|ductos",
    "epa",
    13,
    "Si sospechas moho en el sistema de climatización, déjalo apagado y solicita una evaluación especializada.",
    "If mold contamination of the HVAC system is suspected, leave it off and request professional assessment."
  ],
  [
    "proteccion",
    "epp|ppe|n ?95|guantes|respirador|proteccion personal|mascarilla|respirator",
    "guia",
    2,
    "La guía doméstica de moho menciona como mínimo N95, gafas y guantes. El responsable de seguridad debe definir la protección profesional según los riesgos del sitio.",
    "The household mold guide lists at least an N95, goggles and gloves. Have the safety lead determine professional protection based on site hazards."
  ],
  [
    "contencion",
    "contencion|containment|presion negativa|negative pressure",
    "epa",
    28,
    "En remediación de moho, mantén la zona contenida a presión negativa respecto a las áreas vecinas para evitar que salga aire contaminado.",
    "For mold remediation, keep the contained zone under negative pressure relative to adjacent areas to prevent contaminated air from escaping."
  ],
  [
    "registro",
    "drying log|dry log|registro de secado|bitacora|documentar el secado|dry standard|drying goal|dry goal|meta de secado|objetivo de secado|referencia seca",
    "fema",
    84,
    "Para el registro NFIP, anota por material la lectura y ubicación de las áreas afectadas y de referencia sin daño. Usa la referencia comparable como meta de secado. Incluye temperatura y humedad relativa interiores, exteriores y de salida de equipos, equipos por día y volumen afectado. Es una guía de reclamaciones por inundación.",
    "For the NFIP drying log, record readings and locations by material in affected and unaffected areas. Use comparable unaffected material as the drying goal. Include indoor, outdoor and equipment output temperature and relative humidity, daily equipment details and affected volume. This is flood claims guidance."
  ],
  [
    "madera",
    "montantes|wood framing|framing|cerrar (la |las )?pared(es)?|enclos(e|ing) walls|madera",
    "hud",
    15,
    "Antes de cerrar paredes o terminar pisos, verifica la humedad de la estructura de madera con el responsable de la restauración. La apariencia sola no demuestra que esté seca.",
    "Before enclosing walls or finishing floors, have the restoration contractor verify wood framing moisture. Appearance alone does not establish dryness."
  ],
  [
    "tiempo",
    "48 (horas|hours|h)|moho|mold|hongos|dos dias|two days",
    "tabla",
    1,
    "Las 24 a 48 horas son una orientación de prevención para agua limpia. Si ya hay moho o pasaron más de 48 horas en mojado, consulta la tabla 2 de la guía EPA y pide evaluación antes de decidir sobre los materiales.",
    "The 24–48 hours are clean-water prevention guidance. If mold is present or materials stayed wet beyond 48 hours, consult EPA Table 2 and request assessment before deciding what to salvage."
  ],
  [
    "drywall",
    "drywall|dry wall|sheetrock|tablaroca|tolaroca|yeso|wallboard",
    "tabla",
    1,
    "Solo con agua limpia, dentro de las primeras 24–48 horas y sin moho, se puede considerar secar el drywall en su sitio si no está hinchado y las juntas siguen intactas. Si está hinchado o hay juntas dañadas, la tabla indica reemplazarlo.",
    "Only for clean water within 24–48 hours and no mold, consider drying drywall in place if there is no swelling and seams are intact. If swollen or seams are damaged, the table recommends replacement."
  ],
  [
    "alfombra",
    "alfombras?|carpet(s)?|carpeta",
    "tabla",
    1,
    "Con agua limpia confirmada y sin moho, extrae el agua y reduce la humedad con deshumidificación. Limpia y seca también la base debajo de la alfombra. La tabla apunta a secar en 24–48 horas.",
    "For confirmed clean water without mold, extract water and dehumidify. Clean and dry the subfloor too. The table targets drying within 24–48 hours."
  ],
  [
    "aislamiento",
    "fiberglass|celulosa|cellulose|fibra de vidrio|ceiling tiles?|losetas de techo",
    "tabla",
    1,
    "Para daños por agua limpia, la tabla indica retirar y reemplazar el aislamiento mojado de celulosa o fibra de vidrio y las losetas de techo afectadas.",
    "For clean water damage, the table recommends discarding and replacing wet cellulose or fiberglass insulation and damaged ceiling tiles."
  ],
  [
    "ventiladores",
    "ventilador(es)?|air movers?|fans?|abanicos",
    "tabla",
    1,
    "Antes de utilizar ventiladores confirma que el agua sea limpia. La tabla no determina cuántos equipos necesita tu caso.",
    "Confirm that the water is clean before using fans. The table does not determine the equipment count for your job."
  ],
  [
    "fotos",
    "foto(s)?|photos?|companycam|evidencia",
    "interna",
    0,
    "Para documentar extracción, guarda fotos del extractor trabajando y del área. Una foto de agua sola no confirma extracción. Verifica los mismos nombres en plano, mapa de humedad y notas. Si falta evidencia, repórtalo.",
    "For extraction, photograph the extractor in use and the area. Standing water alone does not confirm extraction. Match room names across the plan, moisture map and notes. Report evidence gaps."
  ],
  [
    "piso",
    "vinilo|vinyl|linoleo|linoleum|ceramica|ceramic|subfloor|subpiso",
    "tabla",
    1,
    "En las primeras 24–48 horas de un daño por agua limpia sin moho, comprueba el secado debajo del revestimiento de piso. Limpia y seca también el subpiso.",
    "For clean water damage within 24–48 hours without mold, check underneath the flooring. Clean and dry the subfloor too."
  ],
  [
    "concreto",
    "concreto|hormigon|concrete|cinder block",
    "tabla",
    1,
    "Para concreto afectado por agua limpia dentro de las primeras 24–48 horas y sin moho, la tabla indica extraer el agua con equipo de aspiración para líquidos y acelerar el secado con deshumidificación.",
    "For concrete with clean water damage within 24–48 hours and no mold, the table calls for water extraction with a wet vacuum and accelerated drying with dehumidification."
  ],
  [
    "mueble",
    "tapizado|upholstered|tapizados|sofa",
    "tabla",
    1,
    "Un mueble tapizado puede tardar más de 48 horas en secarse incluso con agua limpia. Si tiene valor, consulta a un especialista en restauración de muebles.",
    "Upholstery can take over 48 hours to dry even with clean water damage. Consult a furniture restoration specialist for valuable pieces."
  ],
  [
    "agua",
    "bound water|free water|agua ligada|agua libre",
    "fema",
    280,
    "El apéndice D de NFIP distingue el agua retenida dentro de materiales estructurales recuperables del agua libre superficial o en poros. El alcance de esa póliza es específico para inundaciones.",
    "NFIP Appendix D distinguishes water bound in salvageable structural material from free water on surfaces or in pores. This policy guidance is specific to flood claims."
  ],
  [
    "unidad",
    "pies cuadrados|pies lineales|square feet|linear feet|unidades|baseboard|zocalo",
    "interna",
    0,
    "En nuestras hojas registra drywall y aislamiento por superficie (ft²) y zócalo por longitud (ft). No inventes la altura de un corte para completar el área.",
    "Record drywall and insulation as areas (ft²) and baseboard as length (ft). Never invent a cut height to fill in the area."
  ],
  [
    "mapa",
    "moisture map|motion map|mapa de humedad|floor plan|matterport",
    "interna",
    0,
    "Usa el mismo nivel, contorno y nombres por cuarto en ambas láminas y las notas. Conserva las marcas de humedad en su ubicación comprobada. Reabre las hojas nuevas antes de retirar una versión anterior.",
    "Match floor, outline and room names across both sheets and notes. Preserve verified moisture locations. Reopen new sheets before retiring a prior version."
  ],
  [
    "pickup",
    "pickup|equipment count|retiro de equipo|equipment removal",
    "interna",
    0,
    "Coteja por equipo lo instalado, retirado y lo que sigue en sitio. Comprueba dirección y fecha. Si falta respaldo del retiro, deja ese punto pendiente.",
    "Reconcile installed, removed and on-site counts by equipment type. Check date and address. Flag any unverified pickup."
  ]
].map(([id,keywords,source,page,es,en])=>({
    id, match:new RegExp('\\b(?:'+keywords+')\\b'),source,page,es,en
  }));
  const normalize=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .replace(/[^a-z0-9]+/g,' ').trim().replace(/^(?:(?:hey|hola|oye|ok|lumi|por favor|please) )+/,'');
  // Expandir términos de obra sin convertir dictados o solicitudes de inventario en preguntas.
  const vocabulary=[
    [/\b(?:sheet rock|chiprock|gyprock|durlock|pladur|tabla ?rroca|tabla roca|drai?wo(?:l|ll)|draywall|draibol|dry wall|drai ?wall)\b/g,'drywall'],
    [/\b(?:base boards?|beisbor|rodapies?|molduras? de piso|guardapolvos? del piso|zocalillos?|zoclos?|soclos?|zocalos)\b/g,'baseboard'],
    [/\b(?:air ?muvers?|airmovers?|blowers?|turbinas?|sopladores?|sopladoras?|abanicos?)\b/g,'air movers'],
    [/\b(?:dehus?|de hus?|deshumis?|dehums?)\b/g,'deshumidificador'],
    [/\b(?:planta de luz|planta electrica|generador de luz)\b/g,'generador'],
    [/\b(?:moshur|moistcher|moisture|moister|motion|moistur) map\b/g,'moisture map'],
    [/\b(?:pick up|reco(?:gida|jo) de equipos?|conteo de maquinas|conteo de equipos)\b/g,'pickup'],
    [/\b(?:checo|chequeo|cotejo|cuadro|cuadrar)\b/g,'verifico'],
    [/\b(?:extractora|saco agua|saque agua|sacamos agua)\b/g,'extraccion'],
    [/\b(?:cat|category|categoria) ?(?:tres|three|3)\b/g,'cat 3'],
    [/\b(?:blackwater|aguas? (?:de (?:drenaje|alcantarilla|cloaca)|puercas?|(?:ta |esta )?(?:bien )?cochinas?|esta sucia)|fosa septica|septic|inodoro|toilet|sanitario|wc|cloaca|agua (?:viene )?de la taza|huele a cano|(?:se regreso|se devolvio) (?:el agua|la servida)|caca|popo|poop|no se de donde (?:salio|viene) el agua|no se si esta limpia el agua|idk where the water came from)\b/g,'sewage'],
    [/\b(?:moo|hongo)\b/g,'moho']
  ];
  function fieldTerms(q){
    for(const [pattern,term] of vocabulary)q=q.replace(pattern,term);
    if(/\b(?:mojad\w*|empapad\w*|sec[ao]\w*|sewage|agua|humed\w*)\b/.test(q))q=q.replace(/\bcarpeta\b/g,'alfombra');
    if(/\bextraccion\b/.test(q)&&/\b(?:documento|documentar|compruebo|pruebo)\b/.test(q))q+=' evidencia';
    return q;
  }
  function answer(text,english=false){
    const raw=normalize(text).replace(/^(?:(?:compa|hey|bro|yo bro|yo(?= can)|carnal|jefe|mira|maje|mano|pana|lumi|oiga|vos|oye) )+/,'')
      .replace(/\b(?:q|k|ke)\b/g,'que').replace(/\bago\b/g,'hago');
    if(!raw||raw.length>1600)return null;
    const q=fieldTerms(raw).replace(/\bretiro de equipos\b/g,'retiro de equipo');
    const explicit=/^(?:consulta de campo|pregunta de campo|field guide|field question|guia de campo)\b/.test(q);
    const en=/\b(?:can|should|could) (?:we|i)\b/.test(raw) || /^(what|which|how|when|where|why|can|do|does|should|is|are|may|must|field|tell me)\b/.test(q) ||
      (english&&!/^(que|cual|como|cuando|por que|puedo|debo|es|cuanto\w*|consulta|pregunta|guia)\b/.test(q));
    if(!explicit && /\b(?:troca|en (?:la|el) (?:camioneta|camion|van|bodega)|in (?:the|my) (?:truck|van)|dejo el team|dejo la cuadrilla|dejaron|recogieron|sacaron|me mandaron|mandaste|pagaron|registrame|apunta|subi|retira|pon (?:un|una|dos|tres|\d+)|registra|cambia)\b/.test(raw))return null;
    if(!explicit && /\b(?:manda\w*|envia\w*|mandame|abre\w*|borra\w*|elimina\w*|muestra\w*|ensename|busca\w*|agrega\w*|anota\w*|guarda\w*|llama\w*|dile|preguntale|programa\w*|sube\w*|whatsapp|mensajes?|chat|send|open|show|delete|schedule|save|call|upload|add|reply|payroll|nomina|labor log|clock in)\b/.test(q))return null;
    if(!explicit && /\b(?:donde esta[n]?|where (?:is|are)|who|quien|pagan|pago|pagos|salary|pay|paid|precio|cost|charges|cobro|firmad[oa]s?|signed|subieron|subio|uploaded|retiraron|retiro (?!de equipo)|instalaron|installed|removed|inventario|delivery|entrega|tengo en sitio|comprar|buy|ruta|route)\b/.test(q))return null;

    // Priorizar riesgos aunque no se haya reconocido el material ni la pregunta.
    const electrical=/\b(?:energizad[oa]s?|electrificad[oa]s?|dando toques|corrientazos?|cable vivo|exposed wire[s]?|live power|arcing|chispas?|chispeando|electrocut\w*|cables? (?:con |echando )?chispas?|arco electrico|enchufe mojado|cables? pelados?|corriente en el agua|spark(?:s|ing)?|live wires?|energized water|wet outlet)\b/.test(raw)
    if(electrical)return (en?
      'Stop. Stay away from the water and wiring. Do not enter the water to operate equipment or switches. Notify the supervisor and have an electrician assess the site.':
      'Detén el trabajo. Aléjate del agua y del cableado. No entres al agua para manipular equipos ni interruptores. Avisa al supervisor y pide una evaluación de un electricista.')+
      '\nCDC · Safety Guidelines: Reentering Your Flooded Home';
    const suspect=/\b(?:heces|pozo negro|aguas? cloacales?|aguas? del drenaje|aguas? (?:con|de) alcantarillado|aguas? de inundacion|residuos fecales|desbordamiento de aguas|backed up sewer|sewer overflow|fecales?|excrementos?|excretas|aguas? de desague|huele a (?:desague|drenaje|cloaca)|aguas? residuales|alcantarilla|cat(?:egoria|egory)? ?(?:2|dos|two)|feces|faeces|fecal|backed up drain|drain backup|sewer smell|sewer water|brown water)\b/.test(raw);

    const aliases=(suspect?q+' sewage':q).replace(/\bcategor(?:ia|y) (?:tres|three)\b/g,'cat 3')
      .replace(/\bairmovers?\b/g,'air movers').replace(/\bdrai?wol\b/g,'drywall')
      .replace(/\b(?:agua de alcantarillado|aguas de alcantarilla|agua de cloaca|agua fecal|agua del drenaje|contaminated water|raw sewage|sewage backup|toilet overflow|gray water|grey water|agua gris|aguas grises|agua de inundacion|flood water|no se si el agua es limpia|agua de origen desconocido|fuente desconocida|origen desconocido|agua de origen incierto|agua de bano|aguas de alcantarillado|agua estancada|unknown source|source (?:is )?unknown|origen (?:es )?desconocido|no sabemos si es limpia|unknown origin|not sure if (?:the )?water is clean|don t know (?:the )?water source|flooded|flooding|storm surge|alcantarillado)\b/g,'sewage')
      .replace(/\b(?:n 95|n95)\b/g,'n95').replace(/\b(?:aislante de fibra|insulation fiberglass)\b/g,'fiberglass');
    const hazard=/\b(?:cables? pelados?|corriente en el agua|enchufe mojado|live wires?|asbestos|asbesto|amianto|plomo|lead|electric\w*|shock|quimic\w*|chemical\w*|cloro|lejia|bleach|amoniaco|ammonia|incendio|toxic\w*|gasolina|respirar|mareo|dizzy|breathing)\b/.test(q);
    const materials=/\b(?:concreto|hormigon|concrete|cinder block|vinilo|vinyl|subpiso|subfloor|sofa|tapizado|upholstered|fiberglass|fibra de vidrio|celulosa|cellulose|yeso|wallboard|drywall|dry wall|tablaroca|tolaroca|sheetrock|carpet|alfombra|aislamiento|insulation|moho|mold|agua|water|secado|drying|extraccion|extraction|ventiladores?|fans?|air movers|deshumidificador\w*|dehumidifier\w*|hepa|gpp|s500|iicrc)\b/.test(q);
    const prolonged=materials && (/\b(?:tres|cuatro|cinco|seis|siete|three|four|five|six|seven|varios|several) (?:dias|days)\b|\b(?:semana|week|weeks|semanas)\b/.test(q) ||
      Array.from(q.matchAll(/\b(\d+)\s*(dias?|days?|d|horas?|hrs?|hours?|h)\b/g)).some(m=>Number(m[1])*(m[2][0]==='d'?24:1)>48));
    const matches=cards.filter(c=>c.match.test(aliases)||(c.id==='tiempo'&&prolonged)).filter(c=>{
      if(explicit)return true;
      if(c.id==='fotos')return /\b(?:extraccion|extractor|extraction|extraer)\b/.test(q);
      if(c.id==='pickup'||c.id==='mapa')return /\b(?:verifico|documento|documentar|comprobar|compruebo|debe (?:incluir|tener)|reviso|verify|check|document|include|match)\b/.test(q);
      if(c.id==='unidad')return /\b(?:medir|mido|mide|measure|units|unidades|zocalo|baseboard)\b/.test(q);
      if(c.id==='lluvia')return materials||/\b(?:categoria|category|cat|clasifi\w*)\b/.test(q);
      if(c.id==='tiempo')return materials||/\bhongos\b/.test(q);
      if(c.id==='alfombra'&&/\bcarpeta\b/.test(q))return materials||/mojada/.test(q);
      return true;
    });
    const exact=/\b(?:s ?500|iicrc|gpp|psychrometr\w*|psicrometr\w*)\b/.test(q);
    const quantity=/\b(?:cuant\w*|how many|how much|calculate|calcula\w*|cantidad|formula|number of)\b/.test(q);
    if(!explicit && !matches.length && !exact && !(materials&&(hazard||quantity)))return null;
    const spoken=/\b(?:que (?:hago|hacemos)|se (?:puede|salva|deja)|puedo|prend[oa]|prendemos|le (?:doy|meto|metemos|pongo)|pongo|la (?:seco|dejo|quito)|lo (?:quitamos|quito|dejo|tum[bv]o|saco)|(?:lo |la )?dejo o|va (?:en lf|por pie|por lineal)|can (?:we|i)|should (?:we|i))\b/.test(q);
    if(!explicit && !suspect && !hazard && !spoken && !/[¿?]/.test(text) && !/^(?:que|cual\w*|como|cuando|donde pongo|por que|se puede|puedo|debo|es|cuant\w*|necesito saber|explica\w*|what|which|how|when|where|why|can|do|does|should|is|are|may|must|tell me|dry standard$|drying log$)\b/.test(q))return null;
    const fallback=en?'I cannot verify that from the field guides. Check with the supervisor before acting.':'Las guías de campo no permiten confirmarlo. Consulta al supervisor antes de actuar.';
    if(hazard)return (en?'Stop work and avoid exposure. ':'Detén el trabajo y evita la exposición. ')+fallback;
    if(matches.some(c=>c.id==='tiempo') && /\b(?:sin moho|no hay moho|no tiene moho|without mold|no mold)\b/.test(raw)){
      const remaining=raw.replace(/\b(?:sin moho|no hay moho|no tiene moho|without mold|no mold|menos de 48 horas|less than 48 hours)\b/g,'');
      if(!prolonged && !/\b(?:moho|mold|hongos?|48|pero|but|excepto|except)\b/.test(remaining) && matches.some(c=>c.id==='drywall'||c.id==='alfombra')){
        matches.splice(matches.findIndex(c=>c.id==='tiempo'),1);
      }
    }
    const ids=new Set(matches.map(c=>c.id));
    const restricted=ids.has('riesgo')||ids.has('tiempo')||/\b(?:72|96)\s*(?:h|horas|hours)\b|\b(?:tres dias|three days|varios dias)\b/.test(q);
    let selected=matches.filter(c=>!restricted||['riesgo','lluvia','tiempo','hvac','generador','proteccion','contencion'].includes(c.id));
    if(ids.has('riesgo'))selected=selected.filter(c=>!['tiempo','proteccion'].includes(c.id));
    if(ids.has('hvac')||ids.has('contencion')||ids.has('proteccion'))selected=selected.filter(c=>c.id!=='tiempo');
    if(ids.has('lluvia')&&/\b(?:automatica\w*|always|siempre|automatically)\b/.test(q))selected.sort((a,b)=>Number(b.id==='lluvia')-Number(a.id==='lluvia'));
    const parts=[];
    if(exact)parts.push(en?'The full S500 standard is not in this library.':'La biblioteca no incluye el S500 completo.');
    if(quantity&&(!ids.has('generador')||/\b(?:equipos|fans|air movers|deshumidificadores)\b/.test(q)))parts.push(en?'I cannot determine an exact quantity from this question.':'No puedo determinar una cantidad exacta con esta pregunta.');
    if(!selected.length)parts.push(fallback);
    if((restricted||suspect)&&/\b(?:otro cuarto|otra habitacion|another room|toilet en el bano|por separado)\b/.test(q))parts.push(en?'Check each room separately. Confirm the water source, exposure time and materials for each one with your supervisor.':'Revisa cada cuarto por separado. Confirma con el supervisor la fuente del agua, el tiempo y los materiales de cada zona.');
    for(const c of selected.slice(0,3)){
      const source=c.source==='interna'?(en?'Company procedure':'Procedimiento interno'):refs[c.source]+' · PDF p. '+c.page;
      parts.push((en?c.en:c.es)+'\n'+source);
    }
    return parts.join('\n\n');
  }
  root.LumiCampo=Object.freeze({answer});
})(globalThis);
