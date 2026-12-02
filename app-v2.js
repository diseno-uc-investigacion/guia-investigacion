'use strict';

const $=selector=>document.querySelector(selector);
const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STORAGE_KEY='brujula-v3-direccion';
const initialState=()=>({identity:null,profile:{},pi:{},skipRole:false,catalog:{query:'',filter:'all',scope:'all',audience:'mine'},origin:'explorar'});
let state=initialState();
try { const stored=JSON.parse(sessionStorage.getItem(STORAGE_KEY)||'null'); if(stored&&typeof stored==='object')state={...state,...stored}; } catch {}
state.profile=state.profile&&typeof state.profile==='object'?state.profile:{};
state.pi=state.pi&&typeof state.pi==='object'?state.pi:{};
if(state.identity!=='visitor'&&!audienceFor(state.identity))state.identity=null;
state.catalog={...initialState().catalog,...state.catalog};
let pendingIdentity=state.identity==='visitor'?null:state.identity;
let pendingRole=state.profile.role||'',roleReturn='oportunidades/goal',audienceReturn='home';
let inputMethod='pointer',toastTimer,previousView='',lastChoiceAt=-Infinity;
const save=()=>{try{sessionStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch{}};
const currentRoute=()=>location.hash.slice(1)||'home';
const flowQuestions=()=>QUESTIONS.filter(q=>!(q.key==='role'&&state.skipRole&&state.profile.role));
const fullProfile=()=>QUESTIONS.every(q=>q.options.some(o=>o[0]===state.profile[q.key]));
const date=value=>value?new Intl.DateTimeFormat('es-CL',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T12:00:00Z')):'Por confirmar';

function go(route,{replace=false}={}){
  if(currentRoute()===route){render();return;}
  if(replace){history.replaceState(null,'','#'+route);render();}else location.hash=route;
}
function beginOpportunities(preset={}){
  Object.assign(state.profile,preset);
  state.skipRole=!!questionLabel('role',state.profile.role);
  save();go('oportunidades/goal');
}
const external=(url,text,className='inline-link')=>`<a class="${className}" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${text}${className.includes('button')?'':' ↗'}<span class="sr-only"> (abre en otra pestaña)</span></a>`;
const btn=(text,action,secondary=false,attributes='')=>`<button class="${secondary?'text-button':'button'}" data-action="${action}" ${attributes}>${text}${secondary?'':' <span class="arr" aria-hidden="true">→</span>'}</button>`;
const arrowLink=(href,text)=>`<a class="button" href="${href}">${text} <span class="arr" aria-hidden="true">→</span></a>`;
const crumb=(...items)=>`<nav class="crumbs" aria-label="Ruta"><a href="#home">Inicio</a>${items.map(i=>Array.isArray(i)?`<span aria-hidden="true">/</span><a href="#${i[1]}">${i[0]}</a>`:`<span aria-hidden="true">/</span><span>${i}</span>`).join('')}</nav>`;
const W=html=>`<div class="wrap">${html}</div>`;
const pageHead=(meta,title,lead='')=>`<section class="page-head"><p class="meta">${meta}</p><h1>${title}</h1>${lead?`<p class="lead">${lead}</p>`:''}</section>`;
const DOMAINS={pi:['d-pi','Propiedad intelectual'],etica:['d-etica','Ética en investigación'],vinc:['d-vinc','Colaboración con organizaciones'],opor:['d-opor','Financiamiento y concursos']};
const tag=d=>`<span class="${DOMAINS[d][0]}"><span class="sq" aria-hidden="true"></span>${DOMAINS[d][1]}</span>`;
function stateText(o){
  const s=opportunityState(o);
  if(o.catalogStatus==='automatic')return [s.label,'No tiene postulación directa'];
  return s.closed?[s.label,'Nueva edición por confirmar']:[s.label,'Bases y disponibilidad en la fuente oficial'];
}
const stateLine=o=>stateText(o).join(' · ');
const WHY={role:{undergrad:'eres estudiante de pregrado UC',postgrad:'eres estudiante de postgrado UC',graduate:'eres egresado/a o joven diseñador/a',academic:'eres académico/a o investigador/a UC',startup:'participas desde una startup o empresa constituida',other:'participas desde un equipo mixto'},stage:{idea:'tienes una idea o concepto',research:'tienes resultados de investigación',prototype:'tienes un prototipo o prueba de concepto',validated:'tienes una solución probada o validada',sales:'ya tienes ventas',unsure:'aún estás definiendo la etapa de tu proyecto'},goal:{develop:'quieres seguir desarrollándolo',show:'quieres mostrar tu trabajo',protect:'quieres proteger tu creación',mentor:'buscas acompañamiento',experience:'quieres vincularte con empresas',mobility:'quieres participar en congresos'}};
const GOAL_FOCUS={develop:'desarrollar proyectos',show:'mostrar o difundir resultados',protect:'proteger creaciones',mentor:'acompañar emprendimientos',experience:'vincularse con empresas',mobility:'participar en congresos'};
function whyShown(p,near=false,o=null){
  const rule=o&&OPPORTUNITY_RULES[o.id],g=rule?.goals?.[0];
  if(near){
    const differences=[];
    if(g&&g!==p.goal)differences.push(`Su objetivo principal es ${GOAL_FOCUS[g]}.`);
    if(rule?.stages&&!rule.stages.includes(p.stage))differences.push('Requiere una etapa de desarrollo distinta de la que indicaste.');
    if(rule?.areas&&!rule.areas.includes(p.area))differences.push('Su área de trabajo es distinta de la que elegiste.');
    return `${differences.join(' ')} Puede servir como referencia; revisa si sus requisitos y el apoyo que ofrece responden a lo que buscas.`;
  }
  return `Indicaste que ${WHY.role[p.role]}, ${WHY.stage[p.stage]} y ${WHY.goal[p.goal]}.`;
}
function nearOpportunities(p){
  const fits=(o,keys)=>{const r=OPPORTUNITY_RULES[o.id];return r&&!r.referenceOnly&&keys.every(k=>!r[k]||r[k].includes(p[{roles:'role',stages:'stage',areas:'area',goals:'goal'}[k]]));};
  let list=OPPORTUNITIES.filter(o=>fits(o,['roles','stages','goals']));
  if(!list.length)list=OPPORTUNITIES.filter(o=>fits(o,['roles','goals']));
  return list.sort((a,b)=>Number(opportunityState(a).closed)-Number(opportunityState(b).closed)).slice(0,2);
}

function stepList(names,index,answers=[]){return `<ol class="steps" aria-label="Pasos">${names.map((name,i)=>`<li class="${i===index?'current':i<index?'complete':''}" ${i===index?'aria-current="step"':''}>${name}${answers[i]?`<small>${escapeHTML(answers[i])}</small>`:''}</li>`).join('')}</ol>`;}
function flowAside(domain,title,description,names,index,answers=[]){return `<aside class="flow-aside"><p class="meta">${tag(domain)}</p><p class="aside-title">${title}</p>${stepList(names,index,answers)}<p class="meta">${description}</p></aside>`;}
function routeChoices(options,selected,action,key){return options.map(o=>`<button type="button" class="choice choice-advance${selected===o[0]?' is-selected':''}" data-action="${action}" data-key="${key}" data-value="${o[0]}"><span class="radio" aria-hidden="true"></span><span class="choice-title">${o[1]}${selected===o[0]?'<span class="sr-only"> (respuesta actual)</span>':''}</span>${o[2]?`<span class="choice-desc">${o[2]}</span>`:''}<span class="choice-next" aria-hidden="true">→</span></button>`).join('');}
function segments(options,selected,key,action='exception'){return `<div class="segments" role="radiogroup" aria-label="${key==='agreementKind'?'Tipo de acuerdo':PI_EXCEPTIONS.find(q=>q.key===key)?.title||key}">${options.map(o=>`<button type="button" class="segment" role="radio" aria-checked="${selected===o[0]}" data-action="${action}" data-key="${key}" data-value="${o[0]}"><span class="radio" aria-hidden="true"></span>${o[1]}</button>`).join('')}</div>`;}

function chooseAudience(){
  const options=AUDIENCES.map(a=>[a.id,a.label,a.description]);
  return W(`<section class="home-head profile-head">
    <p class="meta">Guía para la comunidad de Diseño UC</p>
    <h1 class="display" id="audience-title">¿Cuál es tu vínculo con la UC?</h1>
    <p class="lead gap-s">Selecciona una opción para comenzar.</p>
  </section><section class="grid gap-m"><aside>
    <p class="meta"><b>Bienvenido/a</b><br>Información para investigar, crear y desarrollar proyectos.</p>
    <div class="profile-palette" aria-hidden="true"><i class="d-pi"></i><i class="d-vinc"></i><i class="d-opor"></i></div>
  </aside><div class="content">
    <div class="options audience-options" role="group" aria-labelledby="audience-title">${routeChoices(options,pendingIdentity,'audience','identity')}</div>
    ${state.identity?'<p class="hint gap-s">Si eliges un perfil distinto, comenzarás un nuevo recorrido.</p>':''}
    <div class="actions gap-s">${state.identity?`<a class="link" href="#${audienceReturn}">Volver sin cambiar</a>`:''}${btn('Explorar sin seleccionar un perfil','skip-audience',true)}</div>
  </div></section>`);
}
function setAudience(id){
  if(id!=='visitor'&&!audienceFor(id))return;
  if(state.identity!==id){
    state.identity=id;state.pi={};state.profile={};
    if(canFilterAudience(id))state.profile.role=audienceRole(id);
    state.skipRole=!!state.profile.role;
    state.catalog={query:'',filter:'all',scope:'all',audience:'mine'};
  }
  pendingIdentity=id==='visitor'?null:id;
  save();go('home');
}
function chooseApplicationRole(){
  const q=QUESTIONS.find(q=>q.key==='role');
  return W(crumb(['Financiamiento','oportunidades'],'Rol de postulación')+pageHead(tag('opor'),'¿Desde qué rol postularías?','Puede ser distinto de tu perfil personal. Indica quién lideraría la postulación para orientar la búsqueda.')+`<div class="options gap-m" role="group" aria-label="Rol de postulación">${routeChoices(q.options,pendingRole,'application-role','role')}</div><div class="actions gap-s"><a class="back-link" href="#${roleReturn}">← Volver sin cambiar</a></div>`);
}
function intellectualProperty(){
  return W(crumb('Propiedad intelectual')+pageHead(tag('pi'),'¿Qué necesitas saber sobre tu creación?','Autoría, uso y protección de proyectos, trabajos de título y resultados de investigación.')+`<div class="gap-m">${topicRows([
    ['pi','Aclarar a quién pertenece','Revisa el contexto del trabajo y si existen acuerdos, fondos o recursos que considerar.','pi'],
    ['proteger','Publicar, exhibir o proteger un resultado','Revisa autorizaciones, confidencialidad y protección antes de compartirlo.','pi'],
    ['empresa','Acordar su uso con una organización','Distingue una evaluación de taller, un uso comercial y una colaboración con la UC.','vinc']
  ])}</div>`);
}
function schoolContact(){return '';}
const motif=()=>'<div class="route-motif" aria-hidden="true"><i></i><i></i><i></i><span>01 / 02 / 03</span></div>';
function doiNotice(){return state.identity==='academic'?`<a class="doi-notice" href="#doi"><span class="doi-mark" aria-hidden="true">↗</span><span><strong>¿La convocatoria pide una DOI?</strong><span>Revisa el formato y el canal de patrocinio de FADEU.</span></span><span aria-hidden="true">→</span></a>`:'';}

function home(){
 const audience=audienceFor(state.identity),frequent=audience?.frequent||[['pi','¿A quién pertenece mi creación?','pi'],['empresa','Una empresa está interesada en mi proyecto','vinc'],['oportunidades','Busco financiamiento o un concurso','opor']];
 const amb=(d,href,n,kicker,desc)=>`<a class="amb ${DOMAINS[d][0]}" href="${href}"><span class="amb-top"><span>${n} · ${kicker}</span><span class="amb-arrow" aria-hidden="true">↗</span></span><span><span class="amb-name">${DOMAINS[d][1]}</span><span class="amb-desc">${desc}</span></span><span class="amb-bottom">Explorar este tema <span aria-hidden="true">→</span></span></a>`;
 return W(`<section class="home-head home-composition"><div><p class="meta">Orientación para la comunidad de Diseño UC</p><h1 class="display">Un punto de partida para investigar, crear y transferir.</h1><p class="lead gap-s">${audience?.lead||'Propiedad intelectual, colaboración y apoyos para tus proyectos.'}</p></div>${motif()}</section>
 <section class="gap-m" aria-labelledby="topics-title"><div class="section-intro"><h2 id="topics-title">¿Qué necesitas para avanzar?</h2><p class="meta">Tres temas. Un próximo paso.</p></div><nav class="ambitos home-topics" aria-label="Temas de la guía">${amb('pi','#propiedad-intelectual','01','Autoría y uso','Qué revisar sobre tu creación antes de compartirla.')}${amb('vinc','#empresa','02','Acuerdos y proyectos','Una empresa u organización está interesada en tu proyecto.')}${amb('opor','#oportunidades','03','Fondos y apoyos','Encuentra fondos internos UC, FADEU y concursos externos.')}</nav><a class="helper-link" href="#partir"><span class="muted">¿No tienes claro el tema?</span> <span class="u">Comienza desde una situación →</span></a></section>
 ${doiNotice()}<section class="grid gap-l"><div><p class="meta"><b>Situaciones frecuentes</b><br>Comienza por una pregunta.</p></div><div class="content"><div class="frequent-list">${frequent.map(([href,label,d])=>`<a class="list-row" href="#${href}"><span class="q">${label}</span><span class="meta">${tag(d)} <span aria-hidden="true">→</span></span></a>`).join('')}</div></div></section>`);
}

const TOPICS=[['pi','¿A quién pertenece lo que creé?','Revisa el contexto y los compromisos del proyecto.','pi'],['empresa','Una empresa está interesada en mi proyecto','Prepara los antecedentes para una posible colaboración.','vinc'],['proteger','Quiero mostrar o proteger mi proyecto','Revisa divulgación, autorizaciones y protección.','pi'],['oportunidades','Busco financiamiento o un concurso','Encuentra fondos y apoyos según tu proyecto.','opor']];

function topicRows(topics){return `<div class="index">${topics.map(o=>`<a class="row" href="#${o[0]}"><span class="row-title">${o[1]}</span><span class="row-desc"><span class="row-tag">${tag(o[3])}</span>${o[2]}</span><span class="row-arrow" aria-hidden="true">→</span></a>`).join('')}</div>`;}
function orientation(){return W(crumb('Temas de orientación')+pageHead('Propiedad intelectual · Colaboración · Financiamiento','Una pregunta concreta, un próximo paso.','Elige la situación más cercana a lo que necesitas.')+`<div class="gap-m">${topicRows(TOPICS)}</div>${doiNotice()}`);}
function starting(){return W(crumb('Encuentra tu ruta')+pageHead('Orientación para tu proyecto','Partamos por lo que te está pasando.','Puedes comenzar aunque todavía no tengas un proyecto definido.')+`<div class="gap-m">${topicRows(TOPICS)}</div>`);}

const PI_STEPS=['Tu contexto','Respuesta inicial','Revisar tu caso'];
const piCrumb=last=>crumb(['Propiedad intelectual','propiedad-intelectual'],...(last?[['Titularidad','pi'],last]:['Titularidad']));
function piContext(){
  return W(piCrumb()+`<div class="grid gap-s">${flowAside('pi','¿De quién es mi creación?','Autoría, acuerdos y uso de recursos.',PI_STEPS,0)}<section class="content"><h1 id="context-title">¿Cómo desarrollaste el trabajo?</h1><p class="body" style="margin-top:16px">Elige el contexto principal. Después podremos revisar acuerdos y recursos.</p><div class="options gap-s" role="group" aria-labelledby="context-title">${routeChoices(PI_CONTEXTS,state.pi.context,'pi-context','context')}</div><div class="actions gap-s"><a class="back-link" href="#propiedad-intelectual">← Volver a propiedad intelectual</a></div></section></div>`);
}
const EARLY_TITLES={course:'Partamos por tu trabajo formativo.',investigation:'Revisemos los compromisos del proyecto.',work:'Tu vínculo laboral es parte de la respuesta.',independent:'El punto de partida es quien crea.'};
function earlyResponse(){
  const c=state.pi.context;
  const text={course:'El derecho de autor sobre trabajos formativos corresponde a estudiantes. Si hay resultados de investigación, acuerdos o uso significativo de medios UC, debemos revisar esas condiciones.',investigation:'La titularidad puede estar definida por los acuerdos, las bases del fondo y los recursos utilizados. Participar en una investigación requiere mirar ese contexto.',work:'Los resultados creados como parte de funciones contratadas pueden estar sujetos a titularidad institucional. Necesitamos revisar las funciones, los acuerdos y el tipo de resultado.',independent:'Los derechos de una creación independiente parten de su autoría. Para orientarte, revisaremos si existen compromisos o recursos institucionales relacionados.'}[c];
  return W(piCrumb('Respuesta inicial')+`<div class="grid gap-s">${flowAside('pi','¿De quién es mi creación?','Autoría, acuerdos y uso de recursos.',PI_STEPS,1,[PI_CONTEXTS.find(o=>o[0]===c)?.[3]])}<section class="content"><p class="meta">Respuesta inicial · con lo que sabemos hasta aquí<span class="fn">1</span></p><h1 style="margin-top:14px;max-width:13em">${EARLY_TITLES[c]}</h1><p class="lead" style="margin-top:24px">${text}</p><dl class="defs gap-s"><dt>Autoría</dt><dd>Es el reconocimiento de quien crea.</dd><dt>Titularidad</dt><dd>Se refiere a quién tiene los derechos para usar, licenciar o transferir el resultado.</dd></dl><div class="gap-l" style="padding-top:28px;border-top:1px solid var(--ink)"><h2>¿Hay algo que pueda cambiar esta respuesta?</h2><p class="body" style="margin-top:12px">Un acuerdo, un fondo o el uso de recursos UC puede cambiar las condiciones de uso del resultado.</p><div class="actions" style="margin-top:28px">${btn('Revisar mi caso','pi-screen')}<a href="#pi" class="link">Cambiar contexto</a></div></div><p class="footnote gap-m"><span class="fn" style="margin:0 4px 0 0">1</span>Orientación basada en el ${external(BRUJULA_SOURCES.regulation,'Reglamento de PI UC')}. Complementan los Lineamientos de Propiedad Intelectual de Diseño UC.</p></section></div>`);
}
const ANSWERS=[['yes','Sí'],['no','No'],['unknown','No estoy seguro/a']];
function piScreen(){
  return W(piCrumb('Revisar tu caso')+`<div class="grid gap-s">${flowAside('pi','¿De quién es mi creación?','Si no conoces un antecedente, puedes indicarlo.',PI_STEPS,2,[PI_CONTEXTS.find(o=>o[0]===state.pi.context)?.[3]])}<section class="content"><h1>Revisemos tu caso.</h1><p class="body" style="margin-top:16px">Tres situaciones pueden cambiar la respuesta inicial. Responde según lo que sabes del proyecto.</p><div class="check-list gap-s">${PI_EXCEPTIONS.map(q=>`<fieldset class="check-item"><legend>${q.title}</legend><p class="help">${q.help}</p>${segments(ANSWERS,state.pi[q.key],q.key)}${state.pi[q.key]==='unknown'?`<p class="note"><b>Nota</b><span>${q.unknown}</span></p>`:''}${q.key==='agreement'&&state.pi.agreement==='yes'?`<div class="followup"><p class="meta" style="color:var(--ink)">¿Qué tipo de acuerdo es?</p>${segments(AGREEMENT_KINDS,state.pi.agreementKind,'agreementKind','agreement-kind')}</div>`:''}</fieldset>`).join('')}</div><div class="actions split gap-s"><a href="#pi-respuesta" class="link">Volver</a><div class="actions" style="gap:18px">${!piReady(state.pi)?'<span class="hint">Completa las situaciones para ver tu orientación.</span>':''}${btn('Ver mi orientación','pi-result',false,piReady(state.pi)?'':'disabled')}</div></div></section></div>`);
}
function piSteps(){
  const pi=state.pi,steps=[];
  if(pi.agreement!=='no')steps.push(['Reúne el acuerdo o convenio','Busca las cláusulas sobre uso de resultados, licencias y confidencialidad.']);
  if(pi.fund!=='no'||pi.context==='investigation')steps.push(['Identifica el proyecto y sus bases','Reúne el nombre del fondo, responsable y acuerdo de participación.']);
  if(pi.resources!=='no')steps.push(['Describe los medios que utilizaste','Anota equipos, materiales o servicios especializados y cómo se usaron.']);
  if(pi.context==='work')steps.push(['Reúne los antecedentes de tus funciones','Identifica qué resultados se desarrollaron dentro de tu vínculo laboral.']);
  if(piNeedsReview(pi))steps.push(['Solicita una revisión con estos antecedentes','La Escuela puede orientarte y articular la revisión de PI con DTD.']);
  else steps.push(['Conserva los antecedentes de tu creación','Registra tus aportes y los de quienes trabajaron contigo.'],['Acuerda las condiciones antes de autorizar usos','Si una empresa está interesada, revisa el alcance de la colaboración y los acuerdos existentes.'],['Revisa antes de divulgar','Considera autorizaciones, confidencialidad y opciones de protección.']);
  return steps;
}
const numberedSteps=steps=>`<ol class="next-steps">${steps.map(s=>`<li><strong>${s[0]}</strong><p>${s[1]}</p></li>`).join('')}</ol>`;
function piReasons(pi){
  const r=[],kind=pi.agreementKind&&pi.agreementKind!=='unknown'?` (${AGREEMENT_KINDS.find(o=>o[0]===pi.agreementKind)?.[1].toLowerCase()})`:'';
  if(pi.context==='investigation')r.push('Desarrollaste el trabajo en un proyecto de investigación o con un fondo: sus bases y acuerdos pueden definir la titularidad.');
  if(pi.context==='work')r.push('Lo desarrollaste como parte de tus funciones laborales UC, que pueden implicar titularidad institucional.');
  if(pi.agreement==='yes')r.push(`Indicaste que hay un acuerdo o convenio relacionado${kind}.`);
  if(pi.agreement==='unknown')r.push('No sabes si hay un acuerdo o convenio relacionado.');
  if(pi.fund==='yes')r.push('El resultado pertenece a una investigación o fondo.');
  if(pi.fund==='unknown')r.push('No sabes si el resultado pertenece a una investigación o fondo.');
  if(pi.resources==='yes')r.push('Se usaron medios UC de manera significativa.');
  if(pi.resources==='unknown')r.push('No sabes si los medios UC se usaron de manera significativa.');
  return r;
}
const ANSWER_LABEL={yes:'Sí',no:'No',unknown:'No estoy seguro/a'};
const EXCEPTION_SHORT={agreement:'Acuerdo o convenio',fund:'Investigación o fondo',resources:'Medios UC significativos'};
function piResult(){
  const pi=state.pi,review=piNeedsReview(pi),type=pi.agreementKind;
  const title=review?'Hay antecedentes que necesitan revisión.':'No identificamos condiciones adicionales.';
  const lead=review?'Para aclarar a quién pertenece el resultado y cómo puede utilizarse, conviene revisar los antecedentes que identificamos antes de autorizar su uso o transferencia.':'Según las respuestas que nos diste, no identificamos condiciones adicionales que cambien esta orientación inicial.';
  const reasons=piReasons(pi);
  const note=type==='workshop'?'Si el acuerdo es de participación en taller, distingue la evaluación interna de los resultados de su uso comercial. Los Lineamientos de PI de Diseño UC contemplan esa diferencia.':type==='commercial'?'Un acuerdo de uso comercial requiere revisar qué derechos se autorizan, por cuánto tiempo y bajo qué condiciones.':'';
  const kind=type?' · '+AGREEMENT_KINDS.find(o=>o[0]===type)?.[1].toLowerCase():'';
  return W(piCrumb('Tu orientación'))+`<section class="band d-pi gap-s"><div class="wrap grid"><div><p class="meta"><b>Propiedad intelectual</b><br>Resultado · ${review?'Hay antecedentes por revisar':'Según tus respuestas'}<span class="fn">1 2</span></p></div><div class="content"><h1>${title}</h1><p class="lead" style="margin-top:24px">${lead}</p></div></div></section>`+W(`<div class="grid gap-m"><aside class="case"><p class="meta"><b>Tu caso</b></p><dl><div><dt>Contexto</dt><dd>${PI_CONTEXTS.find(o=>o[0]===pi.context)?.[3]}</dd></div>${PI_EXCEPTIONS.map(q=>`<div><dt>${EXCEPTION_SHORT[q.key]||q.title}</dt><dd>${ANSWER_LABEL[pi[q.key]]}${q.key==='agreement'?kind:''}</dd></div>`).join('')}</dl><a class="link" href="#pi-revision" style="font-size:14px">Revisar mis respuestas</a><div class="sources"><p><span class="fn">1</span>Base institucional: ${external(BRUJULA_SOURCES.regulation,'Reglamento PI UC')}</p><p><span class="fn">2</span>Escuela de Diseño: ${external(BRUJULA_SOURCES.proposal,'Lineamientos de Propiedad Intelectual de Diseño UC')}</p></div></aside><section class="content">${review?`<p class="meta">Por qué necesita revisión</p><ul class="reasons">${reasons.map(r=>`<li>${r}</li>`).join('')}</ul>${note?`<p class="note"><b>Nota</b><span>${note}</span></p>`:''}<div class="gap-m"></div>`:`<p class="body" style="margin-bottom:clamp(40px,5vw,64px)">${pi.context==='independent'?'Los derechos de una creación independiente parten de su autoría.':'El derecho de autor sobre trabajos formativos corresponde a quien los desarrolla.'} Esta orientación depende de las respuestas que nos diste y del alcance real del resultado.</p>`}<p class="meta">Tu próximo paso</p><h2 style="margin:10px 0 26px">${review?'Prepara una consulta concreta.':'Cuida lo que ya creaste.'}</h2>${numberedSteps(piSteps())}<div class="actions" style="margin-top:30px">${btn('Copiar resumen de mi caso','copy-pi')}${external(BRUJULA_SOURCES.dtd,'Consultar a Transferencia y Desarrollo UC')}</div></section></div>`)+`<section class="band compact d-opor gap-l"><div class="wrap grid"><div><p class="meta"><b>Financiamiento y concursos</b><br>Continúa desde aquí</p></div><div class="content"><h2 style="max-width:20em">Tu proyecto puede tener un siguiente capítulo.</h2><p class="lead" style="margin-top:12px">Encuentra apoyo para desarrollarlo, mostrarlo o protegerlo.</p><div class="actions" style="margin-top:26px">${arrowLink('#oportunidades','Buscar financiamiento y concursos')}</div></div></div></section>`;
}

function wizard(key){
  const qs=flowQuestions(),index=Math.max(0,qs.findIndex(q=>q.key===key)),q=qs[index];
  return W(crumb('Buscar financiamiento y concursos')+`<div class="grid gap-s">${flowAside('opor','Un apoyo para tu momento.','Partimos por tu proyecto. Al final verás hasta tres opciones.',qs.map(q=>q.short),index,qs.map(q=>questionLabel(q.key,state.profile[q.key],true)))}<section class="content"><p class="question-position">Pregunta ${index+1} de ${qs.length}</p><h1 id="question-title">${q.title}</h1><p class="body" style="margin-top:16px">${q.help}</p>${state.skipRole?`<p class="answered-summary">Rol de postulación: <strong>${escapeHTML(questionLabel('role',state.profile.role))}</strong> · <button class="text-button" data-action="change-role">Cambiar rol</button></p>`:''}<div class="options gap-s" role="group" aria-labelledby="question-title">${routeChoices(q.options,state.profile[q.key],'profile',q.key)}</div><div class="actions split gap-s">${index?`<a class="back-link" href="#oportunidades/${qs[index-1].key}">← Pregunta anterior</a>`:'<a class="back-link" href="#home">← Volver al inicio</a>'}<span class="hint">${index===qs.length-1?'Al elegir, verás las opciones para tu proyecto.':'Elige una opción para seguir.'}</span></div></section></div>`);
}
const SCOPE_LABEL={fadeu:'FADEU · DIRIP',uc:'Interno UC',external:'Externo'};
const OPP_HEAD='';
function opportunityCard(o,matched=false,near=false){
  const r=OPPORTUNITY_RULES[o.id],st=stateText(o);
 return `<article class="opp"><div class="opp-main"><p class="opp-category">${escapeHTML(SCOPE_LABEL[o.scope]||'Fuente externa')} <span> / ${escapeHTML(r.kind)}</span></p><h2><a href="#oportunidad/${o.id}" data-origin="${matched?'resultados':'explorar'}">${escapeHTML(r.title)}</a></h2><p class="opp-goal">${escapeHTML(o.goal)}</p>${matched&&near?`<p class="opp-why">${escapeHTML(whyShown(state.profile,near,o))}</p>`:''}</div><div class="opp-state"><span class="state-label ${opportunityState(o).closed?'state-reference':''}">${escapeHTML(st[0])}</span><p>${escapeHTML(st[1])}</p></div><span class="opp-arrow" aria-hidden="true">→</span></article>`;
}

function profileSummary(){return `<section class="profile-line" aria-label="Tu perfil de proyecto"><dl>${QUESTIONS.map(q=>`<div><dt>${q.short}</dt><dd>${escapeHTML(questionLabel(q.key,state.profile[q.key],true))}</dd></div>`).join('')}</dl><button class="text-button" data-action="edit-profile">Editar respuestas</button></section>`;}
const NUM=['','una','dos','tres'];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function resultsTitle(n,m){
  if(n&&m)return `${cap(NUM[n])} ${n===1?'opción para revisar':'opciones para revisar'} y ${NUM[m]} de referencia.`;
  if(n)return `${cap(NUM[n])} ${n===1?'opción':'opciones'} para revisar con tu proyecto.`;
  if(m)return `${cap(NUM[m])} ${m===1?'convocatoria cerrada':'convocatorias cerradas'} para conocer.`;
  return 'No encontramos una coincidencia completa.';
}
function resultSelection(){
  const list=matchOpportunities(state.profile);
  const offGoal=o=>state.profile.goal==='develop'&&OPPORTUNITY_RULES[o.id].goals?.[0]!=='develop';
  return {exact:list.filter(o=>!offGoal(o)),near:list.length?list.filter(offGoal):nearOpportunities(state.profile),list};
}
function results(){
 const {exact,near}=resultSelection(),closed=exact.filter(o=>opportunityState(o).closed),pending=exact.filter(o=>!opportunityState(o).closed);
 const group=(label,items,isNear=false)=>items.length?`<section class="gap-m"><div class="section-label"><b>${label}</b><span>${items.length} ${items.length===1?'opción':'opciones'}</span></div><div class="opp-list">${items.map(o=>opportunityCard(o,true,isNear)).join('')}</div></section>`:'';
 return W(crumb('Opciones para tu proyecto'))+`<section class="band d-opor gap-s"><div class="wrap grid"><div><p class="meta"><b>Financiamiento y concursos</b><br>Tu búsqueda</p></div><div class="content"><h1>${exact.length?'Apoyos para explorar con tu proyecto.':near.length?'Encontramos algunas alternativas.':'Ampliemos la búsqueda.'}</h1><p class="lead" style="margin-top:22px">${exact.length?'Hasta tres opciones según tus respuestas. La convocatoria y sus condiciones se consultan en la fuente oficial.':'Puedes ajustar tus respuestas o recorrer el directorio completo.'}</p></div></div></section>`+W(`${profileSummary()}${group('Consulta las convocatorias',pending)}${group('Ediciones de referencia',closed)}${group('Alternativas con un foco distinto',near,true)}${!exact.length&&!near.length?'<p class="lead gap-m">La base aún no reúne un apoyo para esta combinación. Prueba otra etapa o revisa todos los fondos.</p>':''}<div class="actions gap-m">${arrowLink('#explorar','Ver todos los fondos y concursos')}${btn('Copiar mi recorrido','copy-opp',true)}</div>${doiNotice()}<details class="disclosure gap-m"><summary>¿Qué significa esta selección?</summary><p>La guía relaciona tu objetivo, perfil, etapa y foco con programas conocidos. La unidad que organiza cada convocatoria define la disponibilidad y admisibilidad.</p></details>`);
}

function details(id){
 const o=OPPORTUNITIES.find(o=>o.id===id);if(!o)return notFound();
 const r=OPPORTUNITY_RULES[id],s=opportunityState(o),from=state.origin==='resultados'&&fullProfile()?'resultados':'explorar';
 return W(crumb([from==='resultados'?'Mi búsqueda':'Fondos y concursos',from],escapeHTML(r.title))+`<div class="grid gap-s"><aside class="case"><p class="meta">${tag('opor')}</p><dl><div><dt>Organiza</dt><dd>${escapeHTML(o.organizer)}</dd></div><div><dt>Origen</dt><dd>${escapeHTML(SCOPE_LABEL[o.scope])}</dd></div><div><dt>Enlace revisado</dt><dd>${date(o.verified)}</dd></div></dl></aside><section class="content"><p class="meta">${escapeHTML(r.kind)}</p><h1 style="margin-top:14px;max-width:17em">${escapeHTML(r.title)}</h1><p class="lead" style="margin-top:22px">${escapeHTML(o.goal)}</p><div class="official-source gap-s"><span class="state-label ${s.closed?'state-reference':''}">${escapeHTML(s.label)}</span><p>${o.catalogStatus==='automatic'?'Este apoyo no tiene una postulación directa. Consulta cómo funciona en la fuente oficial.':s.closed?'Esta ficha sirve como referencia. Una nueva edición debe confirmarse con la unidad organizadora.':'Consulta en la fuente oficial las bases, disponibilidad y condiciones de participación.'}</p>${external(o.url,'Ir a la fuente oficial','button')}${o.pending?`<p class="hint">${escapeHTML(o.pending)}</p>`:''}</div>${state.identity==='academic'&&r.roles.includes('academic')?`<section class="doi-inline gap-m"><h2>¿La convocatoria solicita una DOI?</h2><p>Revisa el formato que corresponde y el canal de patrocinio de FADEU.</p><a class="link" href="#doi">Qué es y cómo tramitarla →</a></section>`:''}<div class="actions gap-m"><a href="#${from}" class="back-link">← ${from==='resultados'?'Volver a mi búsqueda':'Volver a fondos y concursos'}</a></div></section></div>`);
}
function catalog(){return W(crumb('Fondos y concursos')+pageHead('Financiamiento y concursos','Encuentra apoyo para tu proyecto.','Fondos internos UC y FADEU, concursos externos y acompañamiento.')+`<div class="actions gap-s">${arrowLink('#oportunidades','Buscar según mi proyecto')}</div>${canFilterAudience(state.identity)?`<fieldset class="catalog-scope gap-s"><legend>Qué quieres ver</legend><label><input type="radio" name="catalog-scope" value="mine" ${state.catalog.audience!=='all'?'checked':''}> Para mi perfil</label><label><input type="radio" name="catalog-scope" value="all" ${state.catalog.audience==='all'?'checked':''}> Todos los fondos</label></fieldset>`:''}<div class="catalog-toolbar gap-m"><div><label for="search">Buscar por nombre o tema</label><input type="search" id="search" placeholder="Ej. FADEU, creación, congresos" value="${escapeHTML(state.catalog.query)}"></div><div><label for="scope-filter">Origen</label><select id="scope-filter"><option value="all">Todos los orígenes</option><option value="fadeu">FADEU · DIRIP</option><option value="uc">Otros fondos internos UC</option><option value="external">Externos</option></select></div><div><label for="filter">Tipo de consulta</label><select id="filter"><option value="all">Todos</option><option value="open">Consultar convocatoria</option><option value="closed">Ediciones de referencia</option></select></div></div><p class="catalog-count" id="catalog-count" aria-live="polite"></p><div class="opp-list gap-s" id="catalog-list"></div><details class="disclosure gap-m"><summary>También puedes consultar los directorios oficiales</summary><p>${external(BRUJULA_SOURCES.dirip,'Fondos DIRIP FADEU')}<br>${external(BRUJULA_SOURCES.internal,'Concursos de Investigación UC')}<br>${external(BRUJULA_SOURCES.arts,'Artes y Cultura UC')}</p></details>${doiNotice()}`);}
function filterCatalog(){
 const normalize=s=>s.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const query=normalize(state.catalog.query),base=state.catalog.audience==='all'?OPPORTUNITIES:opportunitiesForAudience(OPPORTUNITIES,state.identity);
 const list=base.filter(o=>normalize([o.name,o.goal,o.area,o.type,o.tags,o.organizer].join(' ')).includes(query)&&(state.catalog.scope==='all'||o.scope===state.catalog.scope)&&(state.catalog.filter==='all'||(state.catalog.filter==='closed')===opportunityState(o).closed)).sort((a,b)=>Number(opportunityState(a).closed)-Number(opportunityState(b).closed)||['fadeu','uc','external'].indexOf(a.scope)-['fadeu','uc','external'].indexOf(b.scope));
 $('#catalog-list').innerHTML=list.length?list.map(o=>opportunityCard(o)).join(''):`<section class="empty"><h2>No encontramos fondos con estos filtros.</h2><p>Prueba con otro nombre o amplía la búsqueda.</p><div class="actions gap-s">${btn('Limpiar filtros','clear-search',true)}</div></section>`;
 $('#catalog-count').textContent=`${list.length} ${list.length===1?'apoyo':'apoyos'} ${state.catalog.audience!=='all'&&canFilterAudience(state.identity)?'para explorar con tu perfil':'en el directorio'}`;save();
}

function company(){
 const situations=[
  ['Quieren conocer una propuesta de taller','Identifica si se trata de una presentación, una evaluación o una conversación inicial. Revisa el acuerdo del taller antes de compartir material.','El contexto del taller y los documentos de participación.'],
  ['Hay interés en continuar el proyecto','Describe qué colaboración se propone y qué resultados ya existen. Los lineamientos de Diseño UC son el punto de partida para revisar las condiciones.','Quiénes crearon el proyecto, qué propone la organización y qué acuerdos existen.'],
  ['El trabajo se desarrollaría con la UC','Identifica el equipo, los objetivos y los recursos previstos. Revisa los canales institucionales antes de asumir compromisos.','La organización interesada, el equipo UC y una descripción de la colaboración.']
 ];
 return W(crumb(['Orientación','dudas'],'Colaboración')+pageHead(tag('vinc'),'Una empresa está interesada en tu proyecto.','También puede ser una institución u otra organización. Comienza por identificar qué colaboración se propone.')+`<ul class="situations gap-m">${situations.map(([title,body,prepare],i)=>`<li><div><p class="situation-number" aria-hidden="true">0${i+1}</p><h2>${title}</h2></div><div><p>${body}</p><p class="situation-action"><strong>Qué reunir:</strong> ${prepare}</p></div></li>`).join('')}</ul><div class="actions gap-m">${arrowLink('#pi','Revisar el contexto de mi creación')}${external(BRUJULA_SOURCES.proposal,'Leer los lineamientos de Diseño UC')}</div>`);
}

function protection(){return W(crumb(['Orientación','dudas'],'Protección y divulgación')+pageHead(tag('pi'),'Antes de mostrarlo, revisa lo importante.','Publicar, exhibir o postular puede tener implicancias para tu proyecto.')+`<div class="grid gap-m"><div><p class="meta"><b>Antes de divulgar</b><br>Cuatro revisiones, en este orden.</p></div><section class="content">${numberedSteps([['Identifica autores y compromisos','Reúne los acuerdos, antecedentes y aportes de quienes participaron.'],['Revisa confidencialidad y autorizaciones','El reglamento UC contempla autorización para comunicar públicamente trabajos formativos.'],['Consulta si hay una invención','Si existe una solución técnica con potencial de patente, consulta a DTD antes de divulgarla.'],['Lee las condiciones de la convocatoria','Revisa cesiones, licencias y condiciones de difusión o exhibición.']])}<div class="actions" style="margin-top:30px">${arrowLink('#pi','Revisar mi titularidad')}${external(BRUJULA_SOURCES.dtd,'Consultar protección de resultados en la UC')}</div><p class="footnote gap-m">Referencia: ${external(BRUJULA_SOURCES.regulation,'Reglamento de Propiedad Intelectual UC')} y ${external(BRUJULA_SOURCES.dtd,'servicio de protección intelectual DTD')}.</p></section></div>`);}
function doi(){return W(crumb(['Orientación','dudas'],'DOI y patrocinio')+pageHead('Para profesores e investigadores','¿La convocatoria te pide una DOI?','DOI significa Declaración Obligatoria Interna. Se utiliza en solicitudes de patrocinio o firma institucional, cuando la convocatoria la exige.')+`<div class="grid gap-m"><aside><p class="meta">${tag('opor')}<br>Canal de FADEU</p></aside><section class="content">${numberedSteps([['Revisa la convocatoria','Identifica si solicita DOI, qué formato corresponde y qué antecedentes pide.'],['Prepara el formato correspondiente','Descárgalo desde la ficha oficial del concurso. Los formatos pueden variar según la convocatoria y tu participación.'],['Tramita la solicitud en FADEU','Usa el formulario de DOI y otros documentos de patrocinio de la Dirección de Investigación y Postgrado.']])}<div class="actions gap-s">${external(BRUJULA_SOURCES.doi,'Tramitar DOI en FADEU','button')}${external(BRUJULA_SOURCES.internal,'Buscar el formato de mi convocatoria')}</div><p class="footnote gap-s">El canal oficial de FADEU informa los antecedentes y firmas que debes presentar. La guía no recibe ni aprueba solicitudes.</p></section></div>`);}
function feedback(){return W(crumb('Comentarios')+pageHead('Ayúdanos a mejorar la guía','¿Qué información te hizo falta?','Puedes proponer una pregunta, sugerir una mejora o avisar si un enlace necesita revisión.')+`<div class="grid gap-m"><aside><p class="meta">Antes de escribir</p><p class="body gap-s">Tal vez encuentres tu ruta en alguno de estos temas.</p><div class="feedback-routes">${TOPICS.map(([href,label])=>`<a class="link" href="#${href}">${label} →</a>`).join('')}</div></aside><section class="content"><form id="feedback-form"><label for="feedback-kind">Quiero compartir</label><select id="feedback-kind" required><option value="">Selecciona una opción</option><option>Una pregunta que falta</option><option>Una sugerencia</option><option>Un enlace o información por revisar</option></select><label for="feedback-message">Tu comentario</label><textarea id="feedback-message" rows="5" minlength="10" maxlength="1500" required placeholder="Cuéntanos qué buscabas o qué mejorarías."></textarea><p class="hint">Comparte tu comentario sin incluir información confidencial de tu proyecto.</p><div class="actions gap-s"><button class="button" type="submit">Preparar comentario <span aria-hidden="true">↗</span></button></div><p class="hint gap-s">Se abrirá un borrador en tu aplicación de correo para que puedas revisarlo y enviarlo. Esta versión no envía formularios directamente.</p><p id="feedback-status" role="status" class="hint gap-s"></p></form></section></div>`);}
function sources(){return W(crumb('Fuentes y alcance')+pageHead('Sobre la guía','Orientación y fuentes oficiales.','Un punto de partida para identificar qué revisar y dónde continuar.')+`<div class="grid gap-m"><aside><p class="meta">Diseño UC<br>Octubre de 2026</p></aside><section class="content prose"><h2>Propiedad intelectual y colaboración</h2><p>La orientación se apoya en los ${external(BRUJULA_SOURCES.proposal,'Lineamientos de PI de Diseño UC')}, el ${external(BRUJULA_SOURCES.regulation,'Reglamento PI UC')} y los servicios de ${external(BRUJULA_SOURCES.dtd,'Transferencia y Desarrollo UC')}. La revisión de un caso corresponde a las unidades responsables.</p><h2>Financiamiento y concursos</h2><p>La guía reúne programas para explorar según tu proyecto. Los montos, plazos, requisitos y decisiones de admisibilidad se consultan directamente en cada convocatoria.</p><p>${external(BRUJULA_SOURCES.dirip,'Fondos DIRIP FADEU')}<br>${external(BRUJULA_SOURCES.internal,'Concursos de Investigación UC')}<br>${external(BRUJULA_SOURCES.arts,'Artes y Cultura UC')}</p><h2>DOI y patrocinio</h2><p>El ${external(BRUJULA_SOURCES.doi,'canal de solicitudes de FADEU')} informa cómo presentar DOI y documentos que requieren patrocinio o firma institucional.</p><h2>Tu recorrido</h2><p>Tu perfil y tus respuestas se conservan en esta pestaña del navegador. Puedes copiarlas o reiniciar el recorrido desde el pie de página. La selección de perfil no es un inicio de sesión.</p><p class="footnote">Los enlaces incorporados en esta revisión se consultaron el 16 de octubre de 2026. Los registros anteriores conservan su fecha de revisión. La actualización de la guía es manual.</p></section></div>`);}

function notFound(){return W(pageHead('Guía para la investigación','Volvamos a encontrar una ruta.','Esta página no está disponible.')+`<div class="actions gap-s">${arrowLink('#home','Volver al inicio')}</div>`);}

function guardRoute(route){
  if(route==='etica')return 'dudas';
  if(route==='home'&&!state.identity)return 'perfil';
  if(route==='oportunidades'){state.skipRole=!!questionLabel('role',state.profile.role);return 'oportunidades/goal';}
  if(['pi-respuesta','pi-revision','pi-resultado'].includes(route)&&!PI_CONTEXTS.some(o=>o[0]===state.pi.context))return 'pi';
  if(route==='pi-resultado'&&!piReady(state.pi))return 'pi-revision';
  if(route==='resultados'&&!fullProfile())return 'oportunidades/'+(flowQuestions().find(q=>!state.profile[q.key])?.key||'goal');
  if(route.startsWith('oportunidades/')){
    const key=route.split('/')[1],qs=flowQuestions(),index=qs.findIndex(q=>q.key===key);
    if(index<0)return 'oportunidades/goal';
    const unanswered=qs.slice(0,index).find(q=>!state.profile[q.key]);if(unanswered)return 'oportunidades/'+unanswered.key;
  }
  return route;
}
function contextualReturn(route){
 if(['home','perfil'].includes(route)||route.startsWith('oportunidades/'))return '';
 let href='home',label='Volver al inicio';
 if(route==='pi'){href='propiedad-intelectual';label='Volver a propiedad intelectual';}
 if(route==='pi-respuesta'){href='pi';label='Volver al contexto';}
 if(route==='pi-revision'){href='pi-respuesta';label='Volver a la respuesta inicial';}
 if(route==='pi-resultado'){href='pi-revision';label='Revisar mis respuestas';}
 if(route==='resultados'){href='oportunidades/area';label='Volver a la última pregunta';}
 if(route.startsWith('oportunidad/')){href=state.origin==='resultados'&&fullProfile()?'resultados':'explorar';label=href==='resultados'?'Volver a mi búsqueda':'Volver a fondos y concursos';}
 if(route==='doi'&&state.doiOrigin&&state.doiOrigin!=='doi'){href=state.doiOrigin;label=href.startsWith('oportunidad/')?'Volver a la ficha':'Volver a mi recorrido';}
 if(route==='comentarios'&&state.feedbackOrigin&&state.feedbackOrigin!=='comentarios'){href=state.feedbackOrigin;label='Volver a mi recorrido';}
 return W(`<div class="return-bar"><a class="back-link" href="#${href}"><span aria-hidden="true">←</span> ${label}</a>${href!=='home'?'<a class="return-home" href="#home">Inicio</a>':''}</div>`);
}
function render({preserveFocus=false}={}){
  let route=currentRoute(),guarded=guardRoute(route);
  if(guarded!==route){history.replaceState(null,'','#'+guarded);route=guarded;}
  const pages={home,perfil:chooseAudience,'propiedad-intelectual':intellectualProperty,'rol-postulacion':chooseApplicationRole,doi,comentarios:feedback,dudas:orientation, partir:starting,pi:piContext,'pi-respuesta':earlyResponse,'pi-revision':piScreen,'pi-resultado':piResult,resultados:results,explorar:catalog,empresa:company,proteger:protection,fuentes:sources};
  const oldY=window.scrollY,active=document.activeElement?.dataset,focus=active?.action?{...active}:null;
  const html=route.startsWith('oportunidad/')?details(route.split('/')[1]):route.startsWith('oportunidades/')?wizard(route.split('/')[1]):(pages[route]||notFound)();
  const domain=['propiedad-intelectual','pi','pi-respuesta','pi-revision','pi-resultado','proteger'].includes(route)?'d-pi':route==='empresa'?'d-vinc':(route==='resultados'||route==='explorar'||route==='rol-postulacion'||route.startsWith('oportunida'))?'d-opor':'';
  const rule=domain&&!['pi-resultado','resultados'].includes(route);
  $('#main').className='site-main '+domain+(route==='perfil'?' profile-screen':'');
  $('#main').innerHTML=`${rule?'<div class="domain-rule"></div>':''}<div class="view">${contextualReturn(route)}${html}</div>`;
  const audience=audienceFor(state.identity);
  $('#audience-bar').hidden=route==='perfil';
  $('#audience-bar').innerHTML=W(`<span>${audience?`Tu perfil: <strong>${audience.label}</strong>`:'Estás explorando sin un perfil'}</span><button class="text-button" data-action="change-audience">${audience?'Cambiar perfil':'Elegir perfil'}</button>`);
  const navSection=route==='resultados'||route==='rol-postulacion'||route.startsWith('oportunida')?'oportunidades':['propiedad-intelectual','pi','pi-respuesta','pi-revision','pi-resultado','empresa','proteger','dudas','doi'].includes(route)?'dudas':route==='explorar'?'explorar':'';
  document.querySelectorAll('.site-nav a').forEach(a=>{if(a.hash==='#'+navSection)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  document.title=(`${$('#main h1')?.innerText.replace(/\s+/g,' ').trim()||'Orientación'} · Guía para la investigación`);
  if(route==='explorar'){$('#filter').value=state.catalog.filter;$('#scope-filter').value=state.catalog.scope;filterCatalog();}
  if(route==='comentarios'){$('#feedback-kind').value=state.feedbackKind||'';$('#feedback-message').value=state.feedbackMessage||'';}
  if(preserveFocus){
    if(focus){const selector=`[data-action="${focus.action}"]${focus.key?`[data-key="${focus.key}"]`:''}${focus.value?`[data-value="${focus.value}"]`:''}`;$(selector)?.focus({preventScroll:true});}
    window.scrollTo(0,oldY);
  }else{
    window.scrollTo(0,0);$('#main').focus({preventScroll:true});
    if(previousView&&previousView!==route&&inputMethod==='pointer'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const surface=$('.view');surface?.animate([{opacity:.55,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:180,easing:'cubic-bezier(.23,1,.32,1)'});}
  }
  previousView=route;save();
}
function toast(message){clearTimeout(toastTimer);$('#toast').textContent=message;$('#toast').classList.add('visible');toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),3400);}
async function copyText(text){try{await navigator.clipboard.writeText(text);toast('Resumen copiado. Ya puedes pegarlo en tu consulta.');}catch{const el=document.createElement('textarea');el.value=text;el.className='sr-only';document.body.append(el);el.select();const copied=document.execCommand('copy');el.remove();toast(copied?'Resumen copiado.':'No fue posible copiar. Puedes imprimir esta página desde tu navegador.');}}
function piSummary(){return ['Guía para la investigación · Resumen de mi caso','Contexto: '+PI_CONTEXTS.find(o=>o[0]===state.pi.context)?.[1],...PI_EXCEPTIONS.map(q=>q.title+' '+({yes:'Sí',no:'No',unknown:'No estoy seguro/a'}[state.pi[q.key]])),state.pi.agreementKind?'Tipo de acuerdo: '+AGREEMENT_KINDS.find(o=>o[0]===state.pi.agreementKind)?.[1]:'','Orientación: '+(piNeedsReview(state.pi)?'La titularidad necesita una revisión específica. '+piReasons(state.pi).join(' '):'No identificamos condiciones adicionales con estas respuestas. Consulta los lineamientos y las fuentes institucionales para la revisión del caso.'),'Próximos pasos:',...piSteps().map((s,i)=>`${i+1}. ${s[0]}. ${s[1]}`),'Referencia: '+BRUJULA_SOURCES.regulation].filter(Boolean).join('\n');}
function opportunitySummary(){
  const {exact,near}=resultSelection();
  const describe=o=>[OPPORTUNITY_RULES[o.id].title+' · '+stateLine(o),OPPORTUNITY_RULES[o.id].critical,o.url].join('\n');
  return ['Guía para la investigación · Mi proyecto',...QUESTIONS.map(q=>q.short+': '+questionLabel(q.key,state.profile[q.key])),
    exact.length?'Opciones para revisar:':'No encontramos una coincidencia completa.',...exact.map(describe),
    near.length?'Alternativas con requisitos por revisar:':'',...near.map(o=>describe(o)+'\n'+whyShown(state.profile,true,o)),
    'Consulta las bases, disponibilidad y requisitos en la fuente oficial de cada programa.'].filter(Boolean).join('\n\n');
}

document.addEventListener('pointerdown',()=>inputMethod='pointer');
document.addEventListener('keydown',e=>{
  inputMethod='keyboard';
  if(e.target.matches('[role="radio"]')&&['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','Home','End'].includes(e.key)){
    e.preventDefault();const radios=Array.from(e.target.closest('[role="radiogroup"]').querySelectorAll('[role="radio"]')),i=radios.indexOf(e.target);const next=e.key==='Home'?0:e.key==='End'?radios.length-1:(i+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)+radios.length)%radios.length;radios[next].focus();radios[next].click();
  }
});
document.addEventListener('input',e=>{if(e.target.id==='search'){state.catalog.query=e.target.value;filterCatalog();}if(e.target.id==='feedback-message'){state.feedbackMessage=e.target.value;save();}});
document.addEventListener('change',e=>{if(e.target.id==='feedback-kind'){state.feedbackKind=e.target.value;save();}if(e.target.id==='scope-filter'){state.catalog.scope=e.target.value;filterCatalog();}if(e.target.id==='filter'){state.catalog.filter=e.target.value;filterCatalog();}if(e.target.name==='catalog-scope'){state.catalog.audience=e.target.value;filterCatalog();}});
document.addEventListener('click',e=>{
  const link=e.target.closest('a');
  if(link?.classList.contains('skip')){e.preventDefault();$('#main').focus();return;}
  if(link?.dataset.origin){state.origin=link.dataset.origin;save();}
  if(link?.hash==='#doi'&&currentRoute()!=='doi'){state.doiOrigin=currentRoute();save();}
  if(link?.hash==='#comentarios'&&currentRoute()!=='comentarios'){state.feedbackOrigin=currentRoute();save();}
  if(link?.hash==='#oportunidades'){e.preventDefault();beginOpportunities(link.dataset.preset==='title'?{goal:'develop'}:{});return;}
  const b=e.target.closest('[data-action]');if(!b||b.disabled)return;
  if(b.classList.contains('choice-advance')){
    const now=performance.now();if(e.detail>1||now-lastChoiceAt<220)return;
    lastChoiceAt=now;
  }
  switch(b.dataset.action){
    case 'reset':state=initialState();pendingIdentity=null;save();go('home');toast('Listo. Puedes comenzar un nuevo recorrido.');break;
    case 'audience':setAudience(b.dataset.value);break;
    case 'skip-audience':setAudience('visitor');break;
    case 'change-audience':audienceReturn=currentRoute();pendingIdentity=audienceFor(state.identity)?.id||null;go('perfil');break;
    case 'pi-context':if(PI_CONTEXTS.some(o=>o[0]===b.dataset.value)){if(state.pi.context!==b.dataset.value)state.pi={context:b.dataset.value};save();go('pi-respuesta');}break;
    case 'pi-screen':go('pi-revision');break;
    case 'exception':state.pi[b.dataset.key]=b.dataset.value;if(b.dataset.key==='agreement'&&b.dataset.value!=='yes')delete state.pi.agreementKind;render({preserveFocus:true});break;
    case 'agreement-kind':state.pi.agreementKind=b.dataset.value;render({preserveFocus:true});break;
    case 'pi-result':if(piReady(state.pi))go('pi-resultado');break;
    case 'profile':{const q=QUESTIONS.find(q=>q.key===b.dataset.key);if(!q?.options.some(o=>o[0]===b.dataset.value))break;state.profile[q.key]=b.dataset.value;const qs=flowQuestions(),index=qs.findIndex(x=>x.key===q.key);save();go(index===qs.length-1?'resultados':'oportunidades/'+qs[index+1].key);break;}
    case 'change-role':pendingRole=state.profile.role||'';roleReturn=currentRoute();go('rol-postulacion');break;
    case 'application-role':if(questionLabel('role',b.dataset.value)){pendingRole=b.dataset.value;state.profile.role=pendingRole;state.skipRole=true;save();go(roleReturn);}break;
    case 'edit-profile':state.skipRole=!!questionLabel('role',state.profile.role);save();go('oportunidades/goal');break;
    case 'copy-pi':copyText(piSummary());break;
    case 'copy-opp':copyText(opportunitySummary());break;
    case 'clear-search':state.catalog={query:'',filter:'all',scope:'all',audience:'all'};render();$('#search').focus();break;
  }
});
document.addEventListener('submit',e=>{
 if(e.target.id!=='feedback-form')return;
 e.preventDefault();
 const kind=$('#feedback-kind').value,message=$('#feedback-message').value.trim();
 if(message.length<10){$('#feedback-status').textContent='Agrega un poco más de detalle para preparar el comentario.';return;}
 const subject='Comentario sobre la guía · '+kind;
 const body=kind+'\n\n'+message+'\n\nGuía para la investigación · Diseño UC';
 location.href='mailto:investigacion.diseno@uc.cl?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
 $('#feedback-status').textContent='Revisa el borrador en tu aplicación de correo. El envío lo completas desde allí.';
});
window.addEventListener('hashchange' ,()=>render());
render();
