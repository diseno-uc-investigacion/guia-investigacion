'use strict';
const AUDIENCES = [
 {id:'undergrad',label:'Estudiante de pregrado',short:'Pregrado',role:'undergrad',description:'Cursos, talleres y proyecto de título.',lead:'Orientación para tus cursos, talleres y proyecto de título.',frequent:[['pi','¿A quién pertenece mi proyecto de título?','pi'],['oportunidades','Busco financiamiento para desarrollar una idea','opor'],['empresa','Una empresa está interesada en mi proyecto','vinc']]},
 {id:'postgrad',label:'Estudiante de postgrado',short:'Postgrado',role:'postgrad',description:'Tesis, investigación y creación.',lead:'Orientación para tu tesis y tus proyectos de investigación o creación.',frequent:[['pi','¿Qué debo revisar sobre la titularidad de mi tesis?','pi'],['oportunidades','Busco apoyo para investigar o participar en un congreso','opor'],['proteger','Quiero publicar o exhibir mis resultados','pi']]},
 {id:'graduate',label:'Egresado/a',short:'Egresados',role:'graduate',description:'Continuidad y difusión de tu trabajo.',lead:'Orientación para continuar, mostrar y vincular tu trabajo.',frequent:[['empresa','Una empresa está interesada en mi proyecto','vinc'],['proteger','Quiero publicar o exhibir lo que desarrollé','pi'],['oportunidades','Busco concursos o acompañamiento','opor']]},
 {id:'academic',label:'Profesor/a o investigador/a',short:'Profesores',role:'academic',description:'Investigación, creación y colaboración.',lead:'Orientación para investigar, crear y acompañar proyectos.',frequent:[['explorar','Quiero conocer los fondos internos UC y FADEU','opor'],['doi','La convocatoria solicita una DOI','opor'],['pi','Mi proyecto tiene un fondo o convenio asociado','pi']]}
];
const audienceFor=id=>AUDIENCES.find(a=>a.id===id);
const audienceRole=id=>audienceFor(id)?.role||'';
const canFilterAudience=id=>!!audienceRole(id);
function opportunitiesForAudience(list,id){
 if(!canFilterAudience(id))return list;
 return list.filter(o=>{const roles=OPPORTUNITY_RULES[o.id]?.roles;return !roles||roles.includes(audienceRole(id));});
}
