'use strict';

const $=selector=>document.querySelector(selector);
const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STORAGE_KEY='guia-investigacion-v4';
const initialState=()=>({identity:null,pi:{},catalog:{query:'',scope:'all',audience:'mine'},origin:'explorar'});
let state=initialState();
try { const stored=JSON.parse(sessionStorage.getItem(STORAGE_KEY)||'null'); if(stored&&typeof stored==='object')state={...state,...stored}; } catch {}
state.pi=state.pi&&typeof state.pi==='object'?state.pi:{};
if(state.identity!=='visitor'&&!audienceFor(state.identity))state.identity=null;
state.catalog={...initialState().catalog,...state.catalog};
let pendingIdentity=state.identity==='visitor'?null:state.identity;
let audienceReturn='home';
let inputMethod='pointer',toastTimer,previousView='',lastChoiceAt=-Infinity;
const save=()=>{try{sessionStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch{}};
const currentRoute=()=>location.hash.slice(1)||'home';
const date=value=>value?new Intl.DateTimeFormat('es-CL',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T12:00:00Z')):'Por confirmar';

function go(route,{replace=false}={}){
  if(currentRoute()===route){render();return;}
  if(replace){history.replaceState(null,'','#'+route);render();}else location.hash=route;
}
const external=(url,text,className='inline-link')=>`<a class="${className}" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${text}${className.includes('button')?'':' ↗'}<span class="sr-only"> (abre en otra pestaña)</span></a>`;
const btn=(text,action,secondary=false,attributes='')=>`<button class="${secondary?'text-button':'button'}" data-action="${action}" ${attributes}>${text}${secondary?'':' <span class="arr" aria-hidden="true">→</span>'}</button>`;
const arrowLink=(href,text)=>`<a class="button" href="${href}">${text} <span class="arr" aria-hidden="true">→</span></a>`;
const crumb=(...items)=>`<nav class="crumbs" aria-label="Ruta"><a href="#orientacion">Orientación</a>${items.map(i=>Array.isArray(i)?`<span aria-hidden="true">/</span><a href="#${i[1]}">${i[0]}</a>`:`<span aria-hidden="true">/</span><span>${i}</span>`).join('')}</nav>`;
const W=html=>`<div class="wrap">${html}</div>`;
const pageHead=(meta,title,lead='')=>`<section class="page-head"><p class="meta">${meta}</p><h1>${title}</h1>${lead?`<p class="lead">${lead}</p>`:''}</section>`;
const DOMAINS={pi:['d-pi','Propiedad intelectual'],etica:['d-etica','Ética en investigación'],vinc:['d-vinc','Colaboración con organizaciones'],opor:['d-opor','Financiamiento y concursos']};
const tag=d=>`<span class="${DOMAINS[d][0]}"><span class="sq" aria-hidden="true"></span>${DOMAINS[d][1]}</span>`;
function stepList(names,index,answers=[]){return `<ol class="steps" aria-label="Pasos">${names.map((name,i)=>`<li class="${i===index?'current':i<index?'complete':''}" ${i===index?'aria-current="step"':''}>${name}${answers[i]?`<small>${escapeHTML(answers[i])}</small>`:''}</li>`).join('')}</ol>`;}
function flowAside(domain,title,description,names,index,answers=[]){return `<aside class="flow-aside"><p class="meta">${tag(domain)}</p><p class="aside-title">${title}</p>${stepList(names,index,answers)}<p class="meta">${description}</p></aside>`;}
function routeChoices(options,selected,action,key){return options.map(o=>`<button type="button" class="choice choice-advance${selected===o[0]?' is-selected':''}" data-action="${action}" data-key="${key}" data-value="${o[0]}"><span class="radio" aria-hidden="true"></span><span class="choice-title">${o[1]}${selected===o[0]?'<span class="sr-only"> (respuesta actual)</span>':''}</span>${o[2]?`<span class="choice-desc">${o[2]}</span>`:''}<span class="choice-next" aria-hidden="true">→</span></button>`).join('');}
function startCta(){return state.identity?`<a class="button" href="#orientacion">Continuar <span class="arr" aria-hidden="true">→</span></a>`:`<a class="button" href="#perfil">Comenzar <span class="arr" aria-hidden="true">→</span></a>`;}
function welcome(){
  const topic=(d,desc)=>`<li class="welcome-topic ${DOMAINS[d][0]}"><h3>${DOMAINS[d][1]}</h3><p>${desc}</p></li>`;
  return W(`<section class="home-head welcome-head"><p class="meta">Subdirección de Investigación y Transferencia · Escuela de Diseño UC</p><h1 class="display">Un punto de partida para investigar, crear y transferir.</h1><p class="lead gap-s">Una guía de orientación inicial para estudiantes, egresados y profesores que tienen un proyecto, una idea o una duda: ayuda a entender la situación y a saber cómo seguir.</p><div class="actions gap-s">${startCta()}</div></section>
  <section class="gap-l" aria-labelledby="welcome-topics-title"><h2 id="welcome-topics-title" class="welcome-h2">Qué vas a encontrar</h2><ul class="welcome-topics gap-s">${topic('pi','A quién pertenece una creación, cómo compartir la autoría y qué revisar antes de publicarla o protegerla.')}${topic('vinc','Qué hacer para mostrar un proyecto a una empresa, continuarlo con ella o desarrollarlo con la UC.')}${topic('opor','Fondos internos UC, de la Facultad y concursos externos para desarrollar o mostrar un proyecto.')}</ul><p class="hint gap-s">¿Primera vez con estos temas? <a class="link" href="#conceptos">Revisa los conceptos básicos</a>: qué es la propiedad intelectual, el derecho de autor o una patente.</p></section>
  <section class="grid gap-l welcome-how"><div><h2 class="welcome-h2">Cómo funciona</h2></div><div class="content"><ol class="next-steps"><li><strong>Indica tu vínculo con la UC</strong><p>Estudiante, egresado/a o profesor/a. Así se muestra lo que aplica a tu caso.</p></li><li><strong>Elige la situación</strong><p>Por ejemplo, saber a quién pertenece un proyecto o buscar financiamiento.</p></li><li><strong>Sal con un próximo paso</strong><p>Qué revisar, qué preparar y, si lo necesitas, a quién consultar.</p></li></ol><p class="hint gap-s">No necesitas iniciar sesión. Es una orientación inicial: no reemplaza la revisión de un caso por la unidad responsable.</p><div class="actions gap-s">${startCta()}${state.identity?'':btn('Explorar sin elegir un perfil','skip-audience',true)}</div></div></section>`);
}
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
    <div class="actions gap-s">${state.identity?`<a class="link" href="#${audienceReturn}">Volver sin cambiar</a>`:'<a class="link" href="#home">← Volver al inicio</a>'}${btn('Explorar sin seleccionar un perfil','skip-audience',true)}</div>
  </div></section>`);
}
function setAudience(id){
  if(id!=='visitor'&&!audienceFor(id))return;
  if(state.identity!==id){
    state.identity=id;state.pi={};
    state.catalog={query:'',scope:'all',audience:'mine'};
  }
  pendingIdentity=id==='visitor'?null:id;
  save();go('orientacion');
}
function intellectualProperty(){
  return W(crumb('Propiedad intelectual')+pageHead(tag('pi'),'¿A quién pertenece una creación y qué se puede hacer con ella?',`La ${term('propiedad-intelectual','propiedad intelectual')} son los derechos sobre lo que se crea. Incluye el ${term('derecho-autor','derecho de autor')}, que protege obras, y la ${term('propiedad-industrial','propiedad industrial')}, que protege invenciones, diseños de productos y marcas.`)+`<p class="keywords-inline gap-s"><span class="meta">Palabras clave</span> ${term('autoria','Autoría')} ${term('titularidad','Titularidad')} ${term('uso-significativo','Uso significativo de medios UC')} ${term('dtd','DTD')} <a class="link" href="#conceptos">Ver todos los conceptos</a></p><div class="gap-m">${situationList(SITUATIONS.filter(s=>s[3]==='pi'))}</div>`);
}
const motif=()=>'<div class="route-motif" aria-hidden="true"><i></i><i></i><i></i><span>01 / 02 / 03</span></div>';
function doiNotice(){return state.identity==='academic'?`<a class="doi-notice" href="#doi"><span class="doi-mark" aria-hidden="true">↗</span><span><strong>¿La convocatoria pide una DOI?</strong><span>Revisa el formato y el canal de patrocinio de FADEU.</span></span><span aria-hidden="true">→</span></a>`:'';}

function home(){
 const audience=audienceFor(state.identity);
 return W(`<section class="home-head"><p class="meta">Orientación</p><h1 class="display">${audience?.lead||'Orientación para proyectos de investigación y creación.'}</h1></section>
 <section class="gap-m" aria-labelledby="sit-title"><div class="section-intro"><h2 id="sit-title">¿Qué necesitas resolver?</h2><p class="meta">Elige la situación más cercana a tu caso.</p></div>${situationList(situationsFor(state.identity))}</section>
 <aside class="concepts-callout gap-l"><p><strong>¿Primera vez con estos temas?</strong> Revisa qué significan propiedad intelectual, derecho de autor, patente y otros términos de la guía. También puedes tocar cualquier término subrayado para ver su definición.</p><a class="button" href="#conceptos">Ver conceptos básicos <span class="arr" aria-hidden="true">→</span></a></aside>`);
}
const SITUATIONS=[
 ['pi','Saber a quién pertenece un proyecto','Según el contexto en que se desarrolló.','pi'],
 ['coautoria','Compartir la autoría de un proyecto','Cómo se decide entre estudiante y profesor.','pi'],
 ['publicar','Publicar o exhibir un trabajo','Qué revisar antes de mostrarlo.','pi'],
 ['proteger','Proteger una creación o un producto','Derecho de autor, diseño industrial, patente o marca.','pi'],
 ['empresa','Colaborar con una empresa o institución','Mostrar un proyecto, continuarlo o desarrollarlo con la UC.','vinc'],
 ['oportunidades','Buscar financiamiento o concursos','Fondos internos UC, de la Facultad y concursos externos.','opor']
];
const TOPICS=SITUATIONS;
const situationsFor=id=>id==='academic'?[...SITUATIONS,['doi','Solicitar una DOI para una postulación','Documento de patrocinio que piden algunas convocatorias.','opor']]:SITUATIONS;
function situationList(list){return `<div class="situation-list">${list.map(([href,label,desc,d])=>`<a class="situation-row ${DOMAINS[d][0]}" href="#${href}"><span class="situation-text"><span class="situation-title">${label}</span><span class="situation-desc">${desc}</span></span><span class="situation-tag">${DOMAINS[d][1]}</span><span class="situation-arrow" aria-hidden="true">→</span></a>`).join('')}</div>`;}
function topicRows(topics){return `<div class="index">${topics.map(o=>`<a class="row" href="#${o[0]}"><span class="row-title">${o[1]}</span><span class="row-desc">${o[3]?`<span class="row-tag">${tag(o[3])}</span>`:''}${o[2]}</span><span class="row-arrow" aria-hidden="true">→</span></a>`).join('')}</div>`;}
const piCrumb=last=>crumb(['Propiedad intelectual','propiedad-intelectual'],...(last?[['A quién pertenece','pi'],last]:['A quién pertenece']));
const piContexts=()=>PI_CONTEXTS.filter(o=>o[0]!=='work'||!['undergrad','postgrad','graduate'].includes(state.identity));
function piContext(){
  return W(piCrumb()+pageHead(tag('pi'),'Indica en qué contexto desarrollaste tu trabajo.')+`<div class="options gap-s" role="group" aria-label="Contexto del trabajo">${routeChoices(piContexts(),state.pi.context,'pi-context','context')}</div>`);
}
const SIGNIFICANT_USE=['El proyecto tuvo financiamiento de la UC, o fondos obtenidos a través de la UC.','Se usaron espacios especializados, como laboratorios o talleres, equipamiento o materiales específicos, información confidencial o resultados de investigación de la UC.','Participaron personas contratadas por la UC, dentro de sus funciones.','Se usó el nombre, la marca o el logo de la UC con su autorización, por ejemplo con su auspicio, patrocinio o respaldo.'];
const PI_ANSWERS={
  course:{title:'Lo que creas en tus cursos, talleres y tesis es tuyo.',body:`Siempre que no hayas hecho ${term('uso-significativo','uso significativo de medios de la UC')}.`,list:SIGNIFICANT_USE,considerLabel:'Quién lo evalúa',consider:`No hay un mínimo definido: cada caso lo evalúa tu profesor o profesora a cargo. Si crees que tu proyecto calza con alguna de estas situaciones, convérsalo con tu profesor al inicio y déjenlo por escrito. Si no llegan a una respuesta, consulta a la ${term('dtd','DTD')}.`,extra:`La ${term('titularidad')} también puede ser de la UC si firmaste un acuerdo para participar en un proyecto de un académico o para postular a un fondo. Ser titular te permite ser reconocido como autor y decidir si publicas, reproduces, ${term('licenciar','cedes o licencias')} tu trabajo.`,next:'publicar'},
  investigation:{title:'Las condiciones las definen los acuerdos y las bases del proyecto.',body:'Conversa con los investigadores a cargo para aclarar tu rol como autor.',consider:'Antes de empezar, pide el acuerdo de participación del proyecto: ahí se define cómo se reparte la propiedad intelectual. Si postulas a un fondo como VIU, FONDEF o Patentar para Transferir, revisa sus bases antes de postular.',next:'dtd'},
  independent:{title:'Si hiciste tu proyecto fuera del marco UC, los derechos son tuyos.',body:'Puedes usarlo sin mencionar a la universidad.',list:SIGNIFICANT_USE,listLabel:'Revisa que no se dé ninguna de estas situaciones, porque cuentan como uso de medios UC:',next:'proteger'},
  work:{title:'Lo que creas como parte de tus funciones en la UC puede pertenecer a la universidad.',body:`Revisa tus funciones y los acuerdos del proyecto, y consulta a la ${term('dtd','DTD')} antes de usarlo o difundirlo.`,next:'dtd'}
};
function earlyResponse(){
  const c=state.pi.context,a=PI_ANSWERS[c],label=PI_CONTEXTS.find(o=>o[0]===c)?.[3];
  const primary={dtd:external(BRUJULA_SOURCES.dtd,'Consultar a la DTD','button'),publicar:arrowLink('#publicar','Qué revisar antes de publicar o exhibir'),proteger:arrowLink('#proteger','Cómo proteger tu proyecto')}[a.next];
  const related=[['publicar','Publicar o exhibir'],['proteger','Proteger una creación'],['coautoria','Compartir la autoría']].filter(r=>r[0]!==a.next);
  return W(piCrumb(label)+`<section class="page-head pi-answer"><p class="meta">${tag('pi')} · ${escapeHTML(label)}</p><h1>${a.title}</h1>${a.body?`<p class="lead">${a.body}</p>`:''}</section>${a.list?`<section class="usage gap-s"><p class="consider-label">${a.listLabel||'Se considera uso significativo de medios UC cuando:'}</p><ul class="checklist">${a.list.map(t=>`<li>${t}</li>`).join('')}</ul></section>`:''}${c==='course'&&state.identity==='postgrad'?`<p class="note gap-s"><b>Nota</b><span>Los lineamientos de la Escuela se refieren a trabajos de pregrado. Si es una tesis de postgrado, confirma con tu profesor guía o con la DTD.</span></p>`:''}${a.consider?`<aside class="consider gap-s"><p class="consider-label">${a.considerLabel||'Ten en consideración'}</p><p>${a.consider}</p></aside>`:''}${a.extra?`<p class="body gap-s">${a.extra}</p>`:''}${nextBlock(primary,related)}<div class="utility-row gap-s">${btn('Copiar este resumen','copy-pi',true)}<a class="link" href="#pi">Cambiar el contexto</a></div><p class="footnote gap-m">Orientación general basada en los Lineamientos de Propiedad Intelectual de la Escuela de Diseño UC, aprobados en septiembre de 2026, y el ${external(BRUJULA_SOURCES.regulation,'Reglamento de Propiedad Intelectual UC')}. La revisión de un caso corresponde a la DTD.</p>`);
}
function nextBlock(primary,related=[]){return `<section class="next-action gap-m" aria-label="Siguiente paso"><p class="meta">Siguiente paso</p><div class="actions">${primary}</div>${related.length?`<p class="related">También te puede servir: ${related.map(([h,t])=>`<a class="link" href="#${h}">${t}</a>`).join(' · ')}</p>`:''}</section>`;}
function publishing(){return W(crumb(['Propiedad intelectual','propiedad-intelectual'],'Publicar o exhibir')+pageHead(tag('pi'),'Antes de mostrar un proyecto, revisa estos cuatro puntos.')+`<div class="gap-m">${numberedSteps([['Identifica a todos los autores','Verifica los compromisos del proyecto y pide autorización para difundirlo.'],['Revisa la confidencialidad','Confirma si hay información confidencial o autorizaciones pendientes.'],['Evalúa si es una invención o un diseño nuevo',`Si quieres protegerlo con una ${term('patente')} o como ${term('diseno-industrial','diseño industrial')}, consulta a la ${term('dtd','DTD')} antes de mostrar detalles: difundirlo antes puede impedir su registro.`],['Lee las condiciones del concurso',`Si lo presentas a un concurso, revisa las condiciones sobre ${term('licenciar','cesión de derechos y licencias')}.`]])}</div>${nextBlock(external(BRUJULA_SOURCES.dtd,'Consultar a la DTD','button'),[['pi','Saber a quién pertenece un proyecto'],['proteger','Proteger una creación']])}`);}
function coauthorship(){return W(crumb(['Propiedad intelectual','propiedad-intelectual'],'Coautoría')+pageHead(tag('pi'),'La coautoría se acuerda entre el estudiante y el profesor.',`No hay una regla fija: la ${term('autoria')} depende de lo que aportó creativamente cada persona durante el proceso, y queda a criterio de ambos.`)+`<div class="gap-m">${numberedSteps([['Conversen los aportes','Revisen qué aportó creativamente cada persona durante el desarrollo del proyecto.'],['Déjenlo por escrito','Acuerden quiénes figuran como autores y, si corresponde, cómo se reparten los eventuales ingresos.'],['Compartir la autoría no cambia la propiedad',`Aunque figuren ambos como autores, si el proyecto es un trabajo formativo sin ${term('uso-significativo','uso significativo de medios UC')}, la ${term('titularidad')} sigue siendo del estudiante.`],['Si lo registras o comercializas a través de la UC','Consulta las condiciones a la DTD antes de enviar la documentación: el Reglamento UC define cómo se reparten los ingresos entre autores y universidad.']])}${state.identity==='academic'?`<p class="note gap-s"><b>Para profesores</b><span>Para publicar un trabajo en el que un estudiante tuvo participación significativa, se necesita su autorización previa y por escrito.</span></p>`:''}</div>${nextBlock(external(BRUJULA_SOURCES.dtd,'Consultar a la DTD','button'),[['pi','Saber a quién pertenece un proyecto']])}<p class="footnote gap-m">Referencia: ${external(BRUJULA_SOURCES.regulation,'Reglamento de Propiedad Intelectual UC')}.</p>`);}
function protecting(){
 const kinds=[['Una obra','Gráfica, ilustración, fotografía, texto o software.',`Se protege con ${term('derecho-autor','derecho de autor')}. Existe desde que la creas; puedes registrarla en el ${term('ddi','DDI')} como prueba.`],
  ['La forma de un producto','Su apariencia: líneas, contorno, volumen o textura.',`Se protege como ${term('diseno-industrial','diseño industrial')}. Se registra en ${term('inapi','INAPI')} y debe ser nuevo.`],
  ['Una invención','Una solución técnica a un problema.',`Se protege con una ${term('patente')}. Se registra en ${term('inapi','INAPI')} y debe ser nueva.`],
  ['Un nombre o logo','Lo que identifica un producto o servicio.',`Se protege como ${term('marca')}. Se registra en ${term('inapi','INAPI')}.`]];
 return W(crumb(['Propiedad intelectual','propiedad-intelectual'],'Proteger una creación')+pageHead(tag('pi'),'La protección depende de lo que creaste.','Cada tipo de creación se protege de una forma distinta. Elige el caso más cercano.')+`<ul class="protect-kinds gap-m">${kinds.map(([t,ex,how])=>`<li><h2>${t}</h2><p class="protect-ex">${ex}</p><p>${how}</p></li>`).join('')}</ul><section class="gap-l"><h2 class="welcome-h2">Antes de mostrar un diseño o una invención</h2><div class="gap-s">${numberedSteps([['Revisa el estado del arte',`Busca si ya existe algo similar: es el ${term('estado-arte','estado del arte')}.`],['No lo muestres todavía','Mostrarlo antes de solicitar su registro puede impedir protegerlo.'],['Pide orientación a la DTD','Ayuda a evaluar si se puede proteger y cómo.'],['Postula a Patentar para Transferir','Concurso de la DTD, con una versión para estudiantes y otra para académicos.']])}</div></section>${nextBlock(external(BRUJULA_SOURCES.dtd,'Consultar a la DTD','button'),[['oportunidades/protect','Ver Patentar para Transferir'],['conceptos','Conceptos básicos']])}`);
}
const numberedSteps=steps=>`<ol class="next-steps">${steps.map(s=>`<li><strong>${s[0]}</strong><p>${s[1]}</p></li>`).join('')}</ol>`;
const SCOPE_LABEL={fadeu:'Facultad (FADEU)',uc:'Fondo interno UC',external:'Externo'};
const ROLE_SHORT={undergrad:'Pregrado',postgrad:'Postgrado',graduate:'Egresados',academic:'Profesores'};
const audienceText=roles=>(roles||[]).map(r=>ROLE_SHORT[r]).filter(Boolean).join(' · ');
const CATEGORIES=[
  {id:'develop',title:'Financiamiento para continuar el desarrollo de mi proyecto',intro:'Fondos para investigar, crear o emprender.',groups:[['Investigación',['OPP-025','OPP-022','OPP-018','OPP-023','OPP-024','OPP-026','OPP-027','OPP-014','OPP-016','OPP-015','OPP-017']],['Creación',['OPP-012','OPP-028']],['Emprendimiento e innovación',['OPP-007','OPP-010','OPP-011']],['Proyectos estudiantiles',['OPP-013']]]},
  {id:'show',title:'Participar en concursos o exhibiciones',intro:'Concursos y muestras donde presentar tu trabajo.',groups:[['',['OPP-003','OPP-004','OPP-029','OPP-020','OPP-021']]]},
  {id:'protect',title:'Proteger una creación',intro:'Si tienes un producto novedoso que no existe en el mercado, puedes postular a Patentar para Transferir.',groups:[['',['OPP-008','OPP-009']]]},
  {id:'mentor',title:'Validar una idea o modelo de negocio con expertos',intro:'Acompañamiento y mentorías.',groups:[['',['OPP-006','OPP-010','OPP-011']]]},
  {id:'mobility',title:'Participar en congresos',intro:'Apoyo para presentar tu trabajo en congresos.',groups:[['',['OPP-030','OPP-019','OPP-018']]]}
];
const categoryItems=(c,all=false)=>c.groups.map(([label,ids])=>{const list=ids.map(i=>OPPORTUNITIES.find(o=>o.id===i)).filter(Boolean);return [label,all?list:opportunitiesForAudience(list,state.identity)];}).filter(g=>g[1].length);
function openCalls(){return `<section class="open-calls gap-l" aria-labelledby="open-calls-title"><h2 id="open-calls-title">¿Qué convocatorias están abiertas hoy?</h2><p class="body">Estas páginas oficiales publican cada convocatoria con sus fechas y bases, y se actualizan constantemente.</p><ul class="open-calls-list"><li>${external(BRUJULA_SOURCES.dtdFunding,'Convocatorias y calendario · Transferencia y Desarrollo UC')}</li><li>${external(BRUJULA_SOURCES.internal,'Concursos de investigación · Vicerrectoría de Investigación UC')}</li><li>${external(BRUJULA_SOURCES.dirip,'Fondos DIRIP · FADEU')}</li><li>${external(BRUJULA_SOURCES.arts,'Concursos · Artes y Cultura UC')}</li></ul></section>`;}
function funding(){
  const rows=CATEGORIES.map(c=>{const n=categoryItems(c).reduce((s,g)=>s+g[1].length,0);return ['oportunidades/'+c.id,c.title,c.intro,'',n];}).filter(r=>r[4]);
  return W(crumb('Financiamiento y concursos')+pageHead(tag('opor'),'¿Qué quieres hacer con el proyecto?',`Fondos internos de la UC, de la ${term('fadeu','Facultad')} y concursos externos. Elige una opción para ver los que corresponden a tu perfil.`)+`<div class="gap-m">${topicRows(rows)}</div>${['undergrad','postgrad','graduate'].includes(state.identity)?`<p class="note gap-s"><b>Antes de postular</b><span>Si quieres postular a un fondo como VIU, contacta primero a la Dirección de la Escuela: te apoya con la Vicerrectoría y revisan juntos las bases y las condiciones de propiedad intelectual.</span></p>`:''}${openCalls()}${doiNotice()}<div class="actions gap-m">${arrowLink('#explorar','Ver todos los fondos')}</div>`);
}
function category(id){
  const c=CATEGORIES.find(c=>c.id===id);if(!c)return notFound();
  const audience=audienceFor(state.identity),groups=categoryItems(c);
  return W(crumb(['Financiamiento y concursos','oportunidades'],c.title)+pageHead(tag('opor'),c.title,c.intro)+(audience?`<p class="hint gap-s">Fondos para tu perfil: <strong>${audience.label}</strong> · <a class="link" href="#explorar">Ver todos los fondos</a></p>`:'')+groups.map(([label,items])=>`<section class="gap-m">${label?`<div class="section-label"><b>${label}</b><span>${items.length} ${items.length===1?'opción':'opciones'}</span></div>`:''}<div class="opp-list">${items.map(o=>opportunityCard(o)).join('')}</div></section>`).join('')+(groups.length?'':`<p class="lead gap-m">No hay fondos de esta categoría para tu perfil. <a class="link" href="#explorar">Ver todos los fondos</a></p>`)+`<p class="hint gap-m">Las fechas, montos y requisitos cambian en cada convocatoria. Revísalos siempre en la fuente oficial.</p>${openCalls()}${doiNotice()}`);
}
function opportunityCard(o){
  const r=OPPORTUNITY_RULES[o.id];
  return `<article class="opp opp-simple"><div class="opp-main"><p class="opp-category">${escapeHTML(SCOPE_LABEL[o.scope]||'Fuente externa')} <span> / ${escapeHTML(r.kind)}</span></p><h2><a href="${escapeHTML(o.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(r.title)} <span aria-hidden="true">↗</span><span class="sr-only"> (abre la fuente oficial en otra pestaña)</span></a></h2><p class="opp-goal">${escapeHTML(o.goal)}</p><p class="opp-org">Organiza: ${escapeHTML(o.organizer)}</p></div><p class="opp-audience"><span class="lbl">Dirigido a</span>${escapeHTML(audienceText(r.roles))}</p><span class="opp-arrow" aria-hidden="true">↗</span></article>`;
}
function details(id){
 const o=OPPORTUNITIES.find(o=>o.id===id);if(!o)return notFound();
 const r=OPPORTUNITY_RULES[id],from=state.origin&&state.origin!=='oportunidad/'+id?state.origin:'explorar';
 const fromLabel=from.startsWith('oportunidades/')?(CATEGORIES.find(c=>'oportunidades/'+c.id===from)?.title||'Financiamiento y concursos'):'Todos los fondos';
 return W(crumb(['Financiamiento y concursos','oportunidades'],[fromLabel,from],escapeHTML(r.title))+`<div class="grid gap-s"><aside class="case"><p class="meta">${tag('opor')}</p><dl><div><dt>Organiza</dt><dd>${escapeHTML(o.organizer)}</dd></div><div><dt>Origen</dt><dd>${escapeHTML(SCOPE_LABEL[o.scope])}</dd></div><div><dt>Dirigido a</dt><dd>${escapeHTML(audienceText(r.roles))}</dd></div></dl></aside><section class="content"><p class="meta">${escapeHTML(r.kind)}</p><h1 style="margin-top:14px;max-width:17em">${escapeHTML(r.title)}</h1><p class="lead" style="margin-top:22px">${escapeHTML(o.goal)}</p><div class="official-source gap-s"><p>${o.catalogStatus==='automatic'?'Este apoyo no tiene una postulación directa. Revisa cómo funciona en la fuente oficial.':'Las fechas, montos y requisitos cambian en cada convocatoria. Revísalos en la fuente oficial antes de postular.'}</p>${external(o.url,'Ver bases y fechas en la fuente oficial','button')}</div>${state.identity==='academic'&&(r.roles||[]).includes('academic')?`<section class="doi-inline gap-m"><h2>¿La convocatoria pide una DOI?</h2><p>Revisa el formato que corresponde y el canal de patrocinio de FADEU.</p><a class="link" href="#doi">Qué es y cómo tramitarla →</a></section>`:''}</section></div>`);
}
function catalog(){return W(crumb(['Financiamiento y concursos','oportunidades'],'Todos los fondos')+pageHead(tag('opor'),'Todos los fondos y concursos.','Fondos internos UC y FADEU, concursos externos y acompañamiento.')+`<div class="actions gap-s">${arrowLink('#oportunidades','Elegir por categoría')}</div>${canFilterAudience(state.identity)?`<fieldset class="catalog-scope gap-s"><legend>Qué quieres ver</legend><label><input type="radio" name="catalog-scope" value="mine" ${state.catalog.audience!=='all'?'checked':''}> Para mi perfil</label><label><input type="radio" name="catalog-scope" value="all" ${state.catalog.audience==='all'?'checked':''}> Todos los fondos</label></fieldset>`:''}<div class="catalog-toolbar gap-m"><div><label for="search">Buscar por nombre o tema</label><input type="search" id="search" placeholder="Ej. FADEU, creación, congresos" value="${escapeHTML(state.catalog.query)}"></div><div><label for="scope-filter">Origen</label><select id="scope-filter"><option value="all">Todos los orígenes</option><option value="fadeu">FADEU · DIRIP</option><option value="uc">Otros fondos internos UC</option><option value="external">Externos</option></select></div></div><p class="catalog-count" id="catalog-count" aria-live="polite"></p><div class="opp-list gap-s" id="catalog-list"></div>${openCalls()}${doiNotice()}`);}
function filterCatalog(){
 const normalize=s=>String(s||'').toLocaleLowerCase('es').normalize('NFD').replace(/[̀-ͯ]/g,'');
 const query=normalize(state.catalog.query),base=state.catalog.audience==='all'?OPPORTUNITIES:opportunitiesForAudience(OPPORTUNITIES,state.identity);
 const list=base.filter(o=>OPPORTUNITY_RULES[o.id]&&normalize([o.name,o.goal,o.area,o.type,o.tags,o.organizer].join(' ')).includes(query)&&(state.catalog.scope==='all'||o.scope===state.catalog.scope)).sort((a,b)=>['fadeu','uc','external'].indexOf(a.scope)-['fadeu','uc','external'].indexOf(b.scope));
 $('#catalog-list').innerHTML=list.length?list.map(o=>opportunityCard(o)).join(''):`<section class="empty"><h2>No encontramos fondos con estos filtros.</h2><p>Prueba con otro nombre o amplía la búsqueda.</p><div class="actions gap-s">${btn('Limpiar filtros','clear-search',true)}</div></section>`;
 $('#catalog-count').textContent=`${list.length} ${list.length===1?'apoyo':'apoyos'} ${state.catalog.audience!=='all'&&canFilterAudience(state.identity)?'para tu perfil':'en el directorio'}`;save();
}
function company(){
 const situations=[
  ['Mostrar un proyecto de taller a una empresa',[`Antes de mostrarlo, decide si te interesa proteger tu invento o diseño. Si es así, consulta primero a la ${term('dtd','DTD')}.`,'Revisa las condiciones de difusión de los proyectos de tu taller.','Ten claro quiénes son los autores y si existen antecedentes de propiedad intelectual.','Si la empresa participa en tu taller, la Escuela firma con ella un acuerdo de participación y te pedirán firmar una declaración de confidencialidad. La empresa solo evalúa los resultados: no se le entregan y siguen siendo tuyos.']],
  ['La organización quiere continuar el proyecto',['Revisa con tu profesor guía las condiciones de tu taller para los proyectos que surgen del curso.','Revisa si existen acuerdos previos entre la Escuela de Diseño UC y la organización <strong>antes</strong> de aceptar una solicitud o enviar detalles de tu proyecto.','Aclara con la organización las condiciones de la colaboración. Si no necesitan a la UC, pueden acordarlo directamente: el desarrollo posterior lo haces fuera de la universidad, sin académicos ni recursos UC.','Considera quiénes crearon el proyecto, si hubo uso significativo de recursos UC, qué propone la organización y si lo que ofrece es justo para ambas partes.']],
  ['Continuar el proyecto con la organización a través de la UC',['Identifica el equipo, los objetivos y los recursos previstos.','Revisa las condiciones de tu rol como autor.',`La Dirección de la Escuela facilita el contacto con la ${term('vrip','Vicerrectoría de Investigación y Postgrado')}. Antes de iniciar cualquier trabajo se firma un ${term('acuerdo-id','acuerdo de I+D')}.`,'Deja por escrito los acuerdos entre ambas partes.']]
 ];
 return W(crumb('Colaboración con organizaciones')+pageHead(tag('vinc'),'Colaborar con una empresa o institución.','Elige la situación más cercana: mostrar un proyecto, continuarlo con la organización o desarrollarlo a través de la UC.')+`<ul class="situations gap-m">${situations.map(([title,items],i)=>`<li><div><p class="situation-number" aria-hidden="true">0${i+1}</p><h2>${title}</h2></div><ul class="checklist">${items.map(t=>`<li>${t}</li>`).join('')}</ul></li>`).join('')}</ul>${nextBlock(external(BRUJULA_SOURCES.dtd,'Consultar a la DTD','button'),[['pi','Saber a quién pertenece un proyecto'],['proteger','Proteger una creación']])}`);
}
function doi(){return W(crumb(['Orientación','dudas'],'DOI y patrocinio')+pageHead('Para profesores e investigadores','¿La convocatoria te pide una DOI?','DOI significa Declaración Obligatoria Interna. Se utiliza en solicitudes de patrocinio o firma institucional, cuando la convocatoria la exige.')+`<div class="grid gap-m"><aside><p class="meta">${tag('opor')}<br>Canal de FADEU</p></aside><section class="content">${numberedSteps([['Revisa la convocatoria','Identifica si solicita DOI, qué formato corresponde y qué antecedentes pide.'],['Prepara el formato correspondiente','Descárgalo desde la ficha oficial del concurso. Los formatos pueden variar según la convocatoria y tu participación.'],['Tramita la solicitud en FADEU','Usa el formulario de DOI y otros documentos de patrocinio de la Dirección de Investigación y Postgrado.']])}<div class="actions gap-s">${external(BRUJULA_SOURCES.doi,'Tramitar DOI en FADEU','button')}${external(BRUJULA_SOURCES.internal,'Buscar el formato de mi convocatoria')}</div><p class="footnote gap-s">El canal oficial de FADEU informa los antecedentes y firmas que debes presentar. La guía no recibe ni aprueba solicitudes.</p></section></div>`);}
function feedback(){return W(crumb('Comentarios')+pageHead('Ayúdanos a mejorar la guía','¿Qué información te hizo falta?','Puedes proponer una pregunta, sugerir una mejora o avisar si un enlace necesita revisión.')+`<div class="grid gap-m"><aside><p class="meta">Antes de escribir</p><p class="body gap-s">Tal vez encuentres tu ruta en alguno de estos temas.</p><div class="feedback-routes">${TOPICS.map(([href,label])=>`<a class="link" href="#${href}">${label} →</a>`).join('')}</div></aside><section class="content"><form id="feedback-form"><label for="feedback-kind">Quiero compartir</label><select id="feedback-kind" required><option value="">Selecciona una opción</option><option>Una pregunta que falta</option><option>Una sugerencia</option><option>Un enlace o información por revisar</option></select><label for="feedback-message">Tu comentario</label><textarea id="feedback-message" rows="5" minlength="10" maxlength="1500" required placeholder="Cuéntanos qué buscabas o qué mejorarías."></textarea><p class="hint">Comparte tu comentario sin incluir información confidencial de tu proyecto.</p><div class="actions gap-s"><button class="button" type="submit">Preparar comentario <span aria-hidden="true">↗</span></button></div><p class="hint gap-s">Se abrirá un borrador en tu aplicación de correo para que puedas revisarlo y enviarlo. Esta versión no envía formularios directamente.</p><p id="feedback-status" role="status" class="hint gap-s"></p></form></section></div>`);}
function sources(){return W(crumb('Fuentes y alcance')+pageHead('Sobre la guía','Orientación y fuentes oficiales.','Un punto de partida para identificar qué revisar y dónde continuar.')+`<div class="grid gap-m"><aside><p class="meta">Diseño UC<br>Diciembre de 2026</p></aside><section class="content prose"><h2>Propiedad intelectual y colaboración</h2><p>La orientación se apoya en los Lineamientos de Propiedad Intelectual de la Escuela de Diseño UC, aprobados en septiembre de 2026, el ${external(BRUJULA_SOURCES.regulation,'Reglamento de Propiedad Intelectual UC')} y los servicios de ${external(BRUJULA_SOURCES.dtd,'Transferencia y Desarrollo UC')}. La revisión de un caso corresponde a las unidades responsables.</p><h2>Financiamiento y concursos</h2><p>La guía reúne programas para explorar según tu proyecto. No muestra fechas ni montos: cada ficha lleva a la fuente oficial, donde se publican las bases de cada convocatoria.</p><p>${external(BRUJULA_SOURCES.dtdFunding,'Convocatorias y calendario · Transferencia y Desarrollo UC')}<br>${external(BRUJULA_SOURCES.internal,'Concursos de investigación · Vicerrectoría de Investigación UC')}<br>${external(BRUJULA_SOURCES.dirip,'Fondos DIRIP FADEU')}<br>${external(BRUJULA_SOURCES.arts,'Artes y Cultura UC')}</p><h2>DOI y patrocinio</h2><p>El ${external(BRUJULA_SOURCES.doi,'canal de solicitudes de FADEU')} informa cómo presentar DOI y documentos que requieren patrocinio o firma institucional.</p><h2>Tu recorrido</h2><p>Tu perfil se guarda solo en esta pestaña del navegador. Puedes cambiarlo o reiniciar el recorrido desde el pie de página. La selección de perfil no es un inicio de sesión.</p><p class="footnote">Revisión de contenidos y enlaces: 2 de diciembre de 2026.</p></section></div>`);}
function notFound(){return W(pageHead('Guía para la investigación','Volvamos a encontrar una ruta.','Esta página no está disponible.')+`<div class="actions gap-s">${arrowLink('#orientacion','Ir a orientación')}</div>`);}

function guardRoute(route){
  if(['etica','dudas','partir'].includes(route))return 'orientacion';
  if(route==='bienvenida')return 'home';
  if(route==='orientacion'&&!state.identity)return 'perfil';
  if(['resultados','rol-postulacion'].includes(route))return 'oportunidades';
  if(route.startsWith('oportunidades/')&&!CATEGORIES.some(c=>'oportunidades/'+c.id===route))return 'oportunidades';
  if(['pi-revision','pi-resultado'].includes(route))route='pi-respuesta';
  if(route==='pi-respuesta'&&!PI_CONTEXTS.some(o=>o[0]===state.pi.context))return 'pi';
  return route;
}
function contextualReturn(route){
 if(['home','perfil'].includes(route))return '';
 let href='orientacion',label='Volver a orientación';
 if(['orientacion','conceptos','fuentes','comentarios'].includes(route)){href='home';label='Volver al inicio';}
 if(['pi','publicar','proteger','coautoria'].includes(route)){href='propiedad-intelectual';label='Volver a propiedad intelectual';}
 if(route==='pi-respuesta'){href='pi';label='Volver';}
 if(route.startsWith('oportunidades/')||route==='explorar'){href='oportunidades';label='Volver a financiamiento y concursos';}
 if(route.startsWith('oportunidad/')){href=state.origin&&state.origin!==route?state.origin:'explorar';label='Volver a la lista de fondos';}
 if(route==='doi'&&state.doiOrigin&&state.doiOrigin!=='doi'){href=state.doiOrigin;label='Volver';}
 if(route==='comentarios'&&state.feedbackOrigin&&state.feedbackOrigin!=='comentarios'){href=state.feedbackOrigin;label='Volver';}
 return W(`<div class="return-bar"><a class="back-link" href="#${href}"><span aria-hidden="true">←</span> ${label}</a>${href!=='orientacion'&&route!=='orientacion'?'<a class="return-home" href="#orientacion">Orientación</a>':''}</div>`);
}
function render({preserveFocus=false}={}){
  let route=currentRoute(),guarded=guardRoute(route);
  if(guarded!==route){history.replaceState(null,'','#'+guarded);route=guarded;}
  const pages={home:welcome,orientacion:home,perfil:chooseAudience,conceptos:concepts,'propiedad-intelectual':intellectualProperty,doi,comentarios:feedback,pi:piContext,'pi-respuesta':earlyResponse,publicar:publishing,proteger:protecting,coautoria:coauthorship,oportunidades:funding,explorar:catalog,empresa:company,fuentes:sources};
  const oldY=window.scrollY,active=document.activeElement?.dataset,focus=active?.action?{...active}:null;
  const html=route.startsWith('oportunidad/')?details(route.split('/')[1]):route.startsWith('oportunidades/')?category(route.split('/')[1]):(pages[route]||notFound)();
  const domain=['propiedad-intelectual','pi','pi-respuesta','publicar','proteger','coautoria'].includes(route)?'d-pi':route==='empresa'?'d-vinc':(route==='explorar'||route.startsWith('oportunida'))?'d-opor':'';
  const rule=!!domain;
  $('#main').className='site-main '+domain+(route==='perfil'?' profile-screen':'');
  $('#main').innerHTML=`${rule?'<div class="domain-rule"></div>':''}<div class="view">${contextualReturn(route)}${html}</div>`;
  const audience=audienceFor(state.identity);
  $('#audience-bar').hidden=route==='perfil'||(route==='home'&&!state.identity);
  $('#audience-bar').innerHTML=W(`<span>${audience?`Tu perfil: <strong>${audience.label}</strong>`:'Estás explorando sin un perfil'}</span><button class="text-button" data-action="change-audience">${audience?'Cambiar perfil':'Elegir perfil'}</button>`);
  const navSection=(route.startsWith('oportunida')||route==='explorar')?'oportunidades':['propiedad-intelectual','pi','pi-respuesta','publicar','proteger','coautoria'].includes(route)?'propiedad-intelectual':route==='empresa'?'empresa':route==='conceptos'?'conceptos':route==='home'?'home':route==='orientacion'?'orientacion':'';
  document.querySelectorAll('.site-nav a').forEach(a=>{if(a.hash==='#'+navSection)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  document.title=(`${$('#main h1')?.innerText.replace(/\s+/g,' ').trim()||'Orientación'} · Guía para la investigación`);
  if(route==='explorar'){$('#scope-filter').value=state.catalog.scope;filterCatalog();}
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
function piSummary(){const c=state.pi.context,a=PI_ANSWERS[c]||{},plain=v=>v?String(v).replace(/<[^>]+>/g,''):'';return ['Guía para la investigación · Propiedad intelectual','Contexto: '+(PI_CONTEXTS.find(o=>o[0]===c)?.[1]||''),plain(a.title),plain(a.body),a.list?(a.listLabel||'Se considera uso significativo de medios UC cuando:')+'\n- '+a.list.join('\n- '):'',a.consider?(a.considerLabel||'Ten en consideración')+': '+plain(a.consider):'',plain(a.extra),'Dirección de Transferencia y Desarrollo UC: '+BRUJULA_SOURCES.dtd].filter(Boolean).join('\n');}
document.addEventListener('pointerdown',()=>inputMethod='pointer');
document.addEventListener('keydown',e=>{
  inputMethod='keyboard';
  if(e.target.matches('[role="radio"]')&&['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','Home','End'].includes(e.key)){
    e.preventDefault();const radios=Array.from(e.target.closest('[role="radiogroup"]').querySelectorAll('[role="radio"]')),i=radios.indexOf(e.target);const next=e.key==='Home'?0:e.key==='End'?radios.length-1:(i+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)+radios.length)%radios.length;radios[next].focus();radios[next].click();
  }
});
document.addEventListener('input',e=>{if(e.target.id==='search'){state.catalog.query=e.target.value;filterCatalog();}if(e.target.id==='feedback-message'){state.feedbackMessage=e.target.value;save();}});
document.addEventListener('change',e=>{if(e.target.id==='feedback-kind'){state.feedbackKind=e.target.value;save();}if(e.target.id==='scope-filter'){state.catalog.scope=e.target.value;filterCatalog();}if(e.target.name==='catalog-scope'){state.catalog.audience=e.target.value;filterCatalog();}});
document.addEventListener('click',e=>{
  const link=e.target.closest('a');
  if(link?.classList.contains('skip')){e.preventDefault();$('#main').focus();return;}
  if(link?.dataset.origin){state.origin=link.dataset.origin;save();}
  if(link?.hash==='#doi'&&currentRoute()!=='doi'){state.doiOrigin=currentRoute();save();}
  if(link?.hash==='#comentarios'&&currentRoute()!=='comentarios'){state.feedbackOrigin=currentRoute();save();}
  const b=e.target.closest('[data-action]');if(!b||b.disabled)return;
  if(b.classList.contains('choice-advance')){
    const now=performance.now();if(e.detail>1||now-lastChoiceAt<220)return;
    lastChoiceAt=now;
  }
  switch(b.dataset.action){
    case 'reset':state=initialState();pendingIdentity=null;save();go('home');toast('Listo. Puedes comenzar un nuevo recorrido.');break;
    case 'audience':setAudience(b.dataset.value);break;
    case 'skip-audience':setAudience('visitor');break;
    case 'change-audience':audienceReturn=currentRoute()==='home'?'orientacion':currentRoute();pendingIdentity=audienceFor(state.identity)?.id||null;go('perfil');break;
    case 'pi-context':if(PI_CONTEXTS.some(o=>o[0]===b.dataset.value)){if(state.pi.context!==b.dataset.value)state.pi={context:b.dataset.value};save();go('pi-respuesta');}break;
    case 'copy-pi':copyText(piSummary());break;
    case 'clear-search':state.catalog={query:'',scope:'all',audience:'all'};render();$('#search').focus();break;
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
