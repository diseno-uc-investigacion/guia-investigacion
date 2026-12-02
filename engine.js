'use strict';

const BRUJULA_SOURCES = {
  proposal: 'https://docs.google.com/document/d/1S0n7aP1Yf1QOjHyg_MW-6fdeY78wr4WGCt7z6A4n_-Y/edit',
  faq: 'https://transferenciaydesarrollo.uc.cl/transferencia/preguntas-frecuentes/',
  regulation: 'https://transferenciaydesarrollo.uc.cl/wp-content/uploads/2020/10/NuevoReglamentoPI.pdf',
  dtd: 'https://transferenciaydesarrollo.uc.cl/servicios/proteccion-intelectual/',
  school: 'https://diseno.uc.cl/idt/sobre-la-subdireccion-de-idt/',
  doi: 'https://investigacionypostgrado.fadeu.uc.cl/formulario-doi/',
  dirip: 'https://investigacionypostgrado.fadeu.uc.cl/fondos-concursables-de-investigacion/',
  internal: 'https://investigacion.uc.cl/concursos/',
  arts: 'https://artesycultura.uc.cl/concursos/'
};

const QUESTIONS = [
  {key:'goal',short:'Tu objetivo',title:'¿Qué quieres lograr ahora?',help:'Elige el paso que hoy es más importante para tu proyecto.',options:[
    ['develop','Financiar o desarrollar mi proyecto','Encontrar apoyo para crear, investigar o prototipar.','Desarrollar'],
    ['show','Mostrar o publicar mi trabajo','Participar en concursos o exhibiciones.','Visibilizar'],
    ['protect','Proteger una creación','Explorar protección y transferencia.','Proteger'],
    ['mentor','Recibir acompañamiento','Validar una idea o un modelo de negocio.','Acompañamiento'],
    ['experience','Vincularme con empresas','Resolver desafíos y ganar experiencia.','Vinculación'],
    ['mobility','Participar en congresos','Presentar resultados de investigación o creación.','Congresos']
  ]},
  {key:'role',short:'Tu rol',title:'¿Quién lideraría la postulación?',help:'Algunos apoyos están dirigidos a públicos específicos.',options:[
    ['undergrad','Estudiante de pregrado UC','','Pregrado UC'],
    ['postgrad','Estudiante de postgrado UC','','Postgrado UC'],
    ['graduate','Egresado/a o joven diseñador/a','','Egresado/a'],
    ['academic','Profesor/a o investigador/a UC','','Profesor/a UC']
  ]},
  {key:'stage',short:'Tu etapa',title:'¿Dónde está tu proyecto hoy?',help:'Piensa en lo que ya puedes mostrar, probar o respaldar.',options:[
    ['idea','Una idea o concepto','Aún estoy definiendo la propuesta.','Idea'],
    ['research','Resultados de investigación','Por ejemplo, de una tesis o trabajo de título.','Investigación'],
    ['prototype','Prueba de concepto o prototipo','Ya puedo mostrar cómo funcionaría.','Prototipo'],
    ['validated','Solución probada o validada','Tengo evidencia de su funcionamiento.','Validación'],
    ['sales','En el mercado, con ventas','Busco consolidarlo o escalarlo.','Con ventas'],
    ['unsure','Todavía no lo tengo claro','Prefiero recibir una orientación inicial.','Por definir']
  ]},
  {key:'area',short:'Tu proyecto',title:'¿Qué describe mejor tu proyecto?',help:'Elige su foco principal. En la ficha podrás revisar el calce más específico.',options:[
    ['creative','Creación, arte o comunicación visual','','Creación'],
    ['product','Producto, materiales o mobiliario','','Producto / materiales'],
    ['social','Impacto social o ambiental','','Impacto social / ambiental'],
    ['tech','Tecnología, salud o solución técnica','','Tecnología / salud'],
    ['agro','Agro o alimentos','','Agro / alimentos'],
    ['teaching','Innovación en docencia','','Docencia'],
    ['gov','Servicios públicos y municipios','','Innovación pública']
  ]}
];

// These rules establish contextual fit, not eligibility. Critical requirements stay visible.
const OPPORTUNITY_RULES = {
  "OPP-002": {
    "roles": [
      "academic"
    ],
    "stages": [
      "idea",
      "research"
    ],
    "areas": [
      "teaching"
    ],
    "goals": [
      "develop"
    ],
    "conditional": true,
    "title": "Fondo Semilla JAYMA",
    "kind": "Innovación docente",
    "reason": "Apoyo a proyectos de innovación docente.",
    "critical": "Confirma en la fuente oficial la convocatoria, sus bases y quién puede participar."
  },
  "OPP-003": {
    "roles": [
      "undergrad",
      "postgrad",
      "graduate"
    ],
    "stages": [
      "idea",
      "research",
      "prototype",
      "validated"
    ],
    "areas": [
      "product"
    ],
    "goals": [
      "show",
      "develop"
    ],
    "title": "Biesse International Design Award",
    "kind": "Concurso de diseño",
    "reason": "Premiar propuestas de diseño multimaterial con innovación y sostenibilidad.",
    "critical": "Confirma en la fuente oficial la convocatoria, sus bases y quién puede participar."
  },
  "OPP-004": {
    "roles": [
      "undergrad",
      "postgrad",
      "graduate",
      "academic"
    ],
    "stages": [
      "research",
      "prototype",
      "validated"
    ],
    "areas": [
      "social",
      "tech",
      "agro",
      "product"
    ],
    "goals": [
      "show"
    ],
    "title": "Prototypes for Humanity",
    "kind": "Exhibición e innovación",
    "reason": "Visibilizar y acelerar innovaciones universitarias con impacto.",
    "critical": "Confirma en la fuente oficial la convocatoria, sus bases y quién puede participar."
  },
  "OPP-005": {
    "roles": [
      "undergrad",
      "postgrad"
    ],
    "goals": [
      "experience"
    ],
    "title": "SinLímites",
    "kind": "Desafíos con empresas",
    "reason": "Resolver desafíos reales de empresas en equipos multidisciplinarios.",
    "critical": "Confirma en la fuente oficial la convocatoria, sus bases y quién puede participar."
  },
  "OPP-006": {
    "roles": [
      "undergrad",
      "postgrad",
      "graduate",
      "academic"
    ],
    "goals": [
      "mentor",
      "scale"
    ],
    "title": "Red de Mentores UC",
    "kind": "Mentoría",
    "reason": "Acompañamiento para estructura de negocio y crecimiento.",
    "critical": "Confirma en la fuente oficial la convocatoria, sus bases y quién puede participar."
  },
  "OPP-007": {
    "roles": [
      "undergrad",
      "postgrad"
    ],
    "stages": [
      "research",
      "prototype",
      "validated"
    ],
    "areas": [
      "tech",
      "agro",
      "product"
    ],
    "goals": [
      "develop"
    ],
    "title": "VIU · ANID",
    "kind": "Investigación y emprendimiento",
    "reason": "Investigación estudiantil aplicada con orientación al emprendimiento.",
    "critical": "Confirma en la fuente oficial la convocatoria, sus bases y quién puede participar.",
    "priority": 0
  },
  "OPP-008": {
    "roles": [
      "undergrad"
    ],
    "stages": [
      "research",
      "prototype",
      "validated"
    ],
    "areas": [
      "tech",
      "product",
      "agro"
    ],
    "goals": [
      "protect"
    ],
    "title": "Patentar para Transferir · Estudiantes",
    "kind": "Protección y transferencia",
    "reason": "Apoyar protección y transferencia de invenciones estudiantiles.",
    "critical": "Confirma en la fuente oficial la convocatoria, sus bases y quién puede participar."
  },
  "OPP-009": {
    "roles": [
      "academic"
    ],
    "stages": [
      "research",
      "prototype",
      "validated"
    ],
    "areas": [
      "tech",
      "product",
      "agro"
    ],
    "goals": [
      "protect"
    ],
    "title": "Patentar para Transferir · Académicos",
    "kind": "Protección y transferencia",
    "reason": "Apoyar protección industrial y transferencia al sector productivo.",
    "critical": "Confirma en la fuente oficial la convocatoria, sus bases y quién puede participar."
  },
  "OPP-010": {
    "roles": [
      "undergrad",
      "postgrad",
      "graduate",
      "academic"
    ],
    "stages": [
      "prototype"
    ],
    "areas": [
      "tech",
      "agro",
      "product"
    ],
    "goals": [
      "develop",
      "mentor"
    ],
    "title": "BRAIN ChileX",
    "kind": "Aceleración científico-tecnológica",
    "reason": "Acompañamiento para desarrollar proyectos de base científico-tecnológica.",
    "critical": "Confirma en la fuente oficial la convocatoria, sus bases y quién puede participar.",
    "priority": 0
  },
  "OPP-011": {
    "roles": [
      "undergrad",
      "postgrad"
    ],
    "stages": [
      "idea"
    ],
    "goals": [
      "develop",
      "mentor"
    ],
    "title": "Jump Chile",
    "kind": "Emprendimiento universitario",
    "reason": "Validar idea de negocio y avanzar hacia primer prototipo o MVP.",
    "critical": "Confirma en la fuente oficial la convocatoria, sus bases y quién puede participar."
  },
  "OPP-012": {
    "roles": [
      "undergrad",
      "postgrad"
    ],
    "areas": [
      "creative",
      "product"
    ],
    "goals": [
      "develop"
    ],
    "title": "Creación Artística para Estudiantes UC",
    "kind": "Fondo de creación",
    "reason": "Fomentar creación e investigación artística estudiantil.",
    "critical": "Confirma en la fuente oficial la convocatoria, sus bases y quién puede participar."
  },
  "OPP-013": {
    "roles": [
      "undergrad",
      "postgrad"
    ],
    "stages": [
      "idea",
      "research",
      "prototype"
    ],
    "areas": [
      "social",
      "creative",
      "tech"
    ],
    "goals": [
      "develop"
    ],
    "title": "Fondos Concursables DAE",
    "kind": "Proyectos estudiantiles",
    "reason": "Financiar proyectos con impacto positivo en comunidad UC o sociedad.",
    "critical": "Confirma en la fuente oficial la convocatoria, sus bases y quién puede participar."
  },
  "OPP-014": {
    "roles": [
      "academic"
    ],
    "stages": [
      "validated"
    ],
    "areas": [
      "tech",
      "agro",
      "product"
    ],
    "goals": [
      "develop"
    ],
    "title": "FONDEF · Investigación Tecnológica",
    "kind": "Investigación aplicada",
    "reason": "Investigación aplicada y desarrollo de resultados tecnológicos.",
    "critical": "Confirma en la fuente oficial la convocatoria, sus bases y quién puede participar.",
    "priority": 0
  },
  "OPP-015": {
    "roles": [
      "academic"
    ],
    "stages": [
      "validated"
    ],
    "areas": [
      "gov"
    ],
    "goals": [
      "develop"
    ],
    "conditional": true,
    "title": "Bienes Públicos · RM CORFO",
    "kind": "Innovación pública",
    "reason": "Crear bien público habilitante para desafío específico de patentes municipales con IA.",
    "critical": "Confirma en la fuente oficial la convocatoria, sus bases y quién puede participar."
  },
  "OPP-016": {
    "roles": [
      "academic"
    ],
    "stages": [
      "idea",
      "research"
    ],
    "areas": [
      "tech"
    ],
    "goals": [
      "develop"
    ],
    "title": "Anillos Regulares de Tecnología",
    "kind": "Investigación colaborativa",
    "reason": "Investigación colaborativa de base tecnológica.",
    "critical": "Confirma en la fuente oficial la convocatoria, sus bases y quién puede participar.",
    "priority": 0
  },
  "OPP-017": {
    "roles": [
      "academic"
    ],
    "stages": [
      "prototype",
      "validated"
    ],
    "areas": [
      "agro"
    ],
    "goals": [
      "develop"
    ],
    "title": "FIA · Bienes Públicos para el Agro",
    "kind": "Innovación agroalimentaria",
    "reason": "Innovación y bienes públicos para el sector agroalimentario.",
    "critical": "Confirma en la fuente oficial la convocatoria, sus bases y quién puede participar.",
    "priority": 0
  },
  "OPP-018": {
    "roles": [
      "academic"
    ],
    "goals": [
      "show",
      "mobility",
      "develop"
    ],
    "title": "Impulso FADEU",
    "kind": "Apoyo FADEU",
    "reason": "Publicaciones, exposiciones, viajes y cursos interdisciplinarios.",
    "critical": "Consulta las bases y el proceso en la fuente oficial.",
    "referenceOnly": false,
    "priority": 2
  },
  "OPP-019": {
    "roles": [
      "postgrad"
    ],
    "goals": [
      "show",
      "mobility"
    ],
    "title": "DIRIP · Congresos y eventos de magíster",
    "kind": "Apoyo FADEU",
    "reason": "Apoyo para presentar resultados de investigación o creación en eventos disciplinares.",
    "critical": "Consulta las bases y el proceso en la fuente oficial.",
    "referenceOnly": false,
    "priority": 2
  },
  "OPP-020": {
    "roles": [
      "academic",
      "postgrad"
    ],
    "goals": [
      "show"
    ],
    "title": "DIRIP · Publicaciones de alto impacto",
    "kind": "Apoyo FADEU",
    "reason": "Incentivo a publicaciones de investigación de la comunidad académica y doctoral de FADEU.",
    "critical": "Consulta las bases y el proceso en la fuente oficial.",
    "referenceOnly": false,
    "priority": 2,
    "conditional": true
  },
  "OPP-021": {
    "roles": [
      "academic",
      "postgrad"
    ],
    "goals": [
      "show"
    ],
    "title": "DIRIP · Publicaciones de relevancia disciplinar",
    "kind": "Apoyo FADEU",
    "reason": "Incentivo a publicaciones de investigación o creación relevantes para las disciplinas de FADEU.",
    "critical": "Consulta las bases y el proceso en la fuente oficial.",
    "referenceOnly": false,
    "priority": 2,
    "conditional": true
  },
  "OPP-022": {
    "roles": [
      "academic"
    ],
    "goals": [
      "develop"
    ],
    "title": "Fondo Semilla Interdisciplinario FADEU",
    "kind": "Apoyo FADEU",
    "reason": "Apoyo a la colaboración entre disciplinas para preparar investigación y creación.",
    "critical": "Consulta las bases y el proceso en la fuente oficial.",
    "referenceOnly": false,
    "priority": 2
  },
  "OPP-023": {
    "roles": [
      "academic"
    ],
    "goals": [
      "develop"
    ],
    "title": "Avanza UC",
    "kind": "Fondo interno UC",
    "reason": "Investigación y creación de frontera para equipos académicos UC.",
    "critical": "Consulta las bases y el proceso en la fuente oficial.",
    "referenceOnly": false,
    "priority": 1,
    "stages": [
      "idea",
      "research",
      "prototype",
      "validated"
    ]
  },
  "OPP-024": {
    "roles": [
      "academic"
    ],
    "goals": [
      "develop"
    ],
    "title": "AFP · Formulación de proyectos externos",
    "kind": "Fondo interno UC",
    "reason": "Apoyo para preparar postulaciones a fondos externos de investigación.",
    "critical": "Consulta las bases y el proceso en la fuente oficial.",
    "referenceOnly": false,
    "priority": 1,
    "stages": [
      "idea",
      "research",
      "prototype",
      "validated"
    ]
  },
  "OPP-025": {
    "roles": [
      "undergrad"
    ],
    "goals": [
      "develop",
      "experience"
    ],
    "title": "IPRE · Investigación para Pregrado",
    "kind": "Fondo interno UC",
    "reason": "Participación de estudiantes de pregrado en investigación y creación con acompañamiento académico.",
    "critical": "Consulta las bases y el proceso en la fuente oficial.",
    "referenceOnly": false,
    "priority": 1,
    "stages": [
      "idea",
      "research"
    ]
  },
  "OPP-026": {
    "roles": [
      "academic"
    ],
    "goals": [
      "develop"
    ],
    "title": "INICIO UC",
    "kind": "Fondo interno UC",
    "reason": "Apoyo a la continuidad de proyectos asociados a FONDECYT Iniciación.",
    "critical": "Consulta las bases y el proceso en la fuente oficial.",
    "referenceOnly": true,
    "priority": 1
  },
  "OPP-027": {
    "roles": [
      "academic"
    ],
    "goals": [
      "develop"
    ],
    "title": "PUENTE UC",
    "kind": "Fondo interno UC",
    "reason": "Apoyo a la continuidad de proyectos asociados a FONDECYT Regular.",
    "critical": "Consulta las bases y el proceso en la fuente oficial.",
    "referenceOnly": true,
    "priority": 1
  },
  "OPP-028": {
    "roles": [
      "academic"
    ],
    "goals": [
      "develop"
    ],
    "title": "DAC · Impacto",
    "kind": "Fondo interno UC",
    "reason": "Apoyo al desarrollo de proyectos de artes y patrimonio cultural de académicos UC.",
    "critical": "Consulta las bases y el proceso en la fuente oficial.",
    "referenceOnly": false,
    "priority": 1,
    "areas": [
      "creative",
      "product"
    ]
  },
  "OPP-029": {
    "roles": [
      "academic"
    ],
    "goals": [
      "show"
    ],
    "title": "DAC · Difusión",
    "kind": "Fondo interno UC",
    "reason": "Apoyo a la circulación y visibilidad de la producción artística y cultural UC.",
    "critical": "Consulta las bases y el proceso en la fuente oficial.",
    "referenceOnly": false,
    "priority": 1,
    "areas": [
      "creative",
      "product"
    ]
  }
};

function questionLabel(key,value,short=false){const option=QUESTIONS.find(q=>q.key===key)?.options.find(o=>o[0]===value);return option?.[short?3:1]||'';}
function matchOpportunities(profile){
  if(!QUESTIONS.every(q=>q.options.some(o=>o[0]===profile[q.key])))return [];
  return OPPORTUNITIES.filter(o=>{
    const r=OPPORTUNITY_RULES[o.id];
    return r&&!r.referenceOnly&&['roles','stages','areas','goals'].every(k=>!r[k]||r[k].includes(profile[{roles:'role',stages:'stage',areas:'area',goals:'goal'}[k]]));
  }).sort((a,b)=>{
    const score=o=>Number(!opportunityState(o).closed)*10+(OPPORTUNITY_RULES[o.id].priority||0)-Number(!!OPPORTUNITY_RULES[o.id].conditional)*2;
    return score(b)-score(a);
  }).slice(0,3);
}

function opportunityState(o){
  if(o.catalogStatus==='automatic')return {label:'Selección automática',kind:'closed',closed:true};
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santiago',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  if(o.catalogStatus==='reference'||o.status.startsWith('CERRADO')||(o.close&&o.close<today))return {label:'Edición de referencia',kind:'closed',closed:true};
  return {label:'Consultar convocatoria',kind:'caution',closed:false};
}

const PI_CONTEXTS=[
  ['course','En un curso, taller, tesis o proyecto de título','Como estudiante, dentro de mi proceso formativo.','Trabajo formativo'],
  ['investigation','En un proyecto de investigación o con un fondo','Con un equipo académico o financiamiento específico.','Investigación o fondo'],
  ['work','Como parte de mis funciones laborales UC','Como académico/a o funcionario/a contratado/a.','Funciones laborales'],
  ['independent','De manera independiente','Fuera de cursos y de mis funciones laborales.','Creación independiente']
];
const PI_EXCEPTIONS=[
  {key:'agreement',title:'¿Hay un acuerdo o convenio relacionado con el trabajo?',help:'Puede ser un acuerdo con una empresa, una licencia o un compromiso de confidencialidad.',unknown:'Solicita una copia a quien coordinó el proyecto. No necesitas interpretar sus cláusulas ahora.'},
  {key:'fund',title:'¿El trabajo forma parte de una investigación o tiene financiamiento de un fondo?',help:'Por ejemplo, una investigación de un académico o un proyecto financiado por VIU o FONDEF.',unknown:'Reúne el nombre del proyecto y consulta a su responsable por las bases y el acuerdo de participación.'},
  {key:'resources',title:'¿Se usaron medios UC de manera significativa?',help:'Equipos de investigación, materiales o servicios especializados. El uso de biblioteca o software general, por sí solo, no basta.',unknown:'Describe los recursos que utilizaste y para qué. La calificación del uso se revisa con la unidad correspondiente.'}
];
const AGREEMENT_KINDS=[['workshop','Participación en un taller'],['commercial','Uso comercial o cesión'],['research','Investigación o desarrollo'],['unknown','No conozco su alcance']];
function piReady(pi){return !!pi.context&&PI_EXCEPTIONS.every(q=>['yes','no','unknown'].includes(pi[q.key]))&&(pi.agreement!=='yes'||AGREEMENT_KINDS.some(o=>o[0]===pi.agreementKind));}
function piNeedsReview(pi){return ['investigation','work'].includes(pi.context)||PI_EXCEPTIONS.some(q=>pi[q.key]!=='no');}
