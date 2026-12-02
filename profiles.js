'use strict';
const AUDIENCES = [
 {id:'undergrad',label:'Estudiante de pregrado',short:'Pregrado',role:'undergrad',description:'Cursos, talleres y proyecto de título.',lead:'Orientación para tus cursos, talleres y proyecto de título.',frequent:[['pi','¿A quién pertenece mi proyecto de título?','pi'],['oportunidades/develop','Busco financiamiento para desarrollar una idea','opor'],['empresa','Quiero mostrar mi proyecto a una empresa','vinc']]},
 {id:'postgrad',label:'Estudiante de postgrado',short:'Postgrado',role:'postgrad',description:'Tesis, investigación y creación.',lead:'Orientación para tu tesis y tus proyectos de investigación o creación.',frequent:[['pi','¿A quién pertenece mi tesis?','pi'],['oportunidades/mobility','Busco apoyo para participar en un congreso','opor'],['publicar','Quiero publicar o exhibir mis resultados','pi']]},
 {id:'graduate',label:'Egresado/a',short:'Egresados',role:'graduate',description:'Continuidad y difusión de tu trabajo.',lead:'Orientación para continuar, mostrar y vincular tu trabajo.',frequent:[['empresa','Quiero mostrar mi proyecto a una empresa','vinc'],['proteger','Quiero proteger lo que desarrollé','pi'],['oportunidades/mentor','Busco acompañamiento para emprender','opor']]},
 {id:'academic',label:'Profesor/a o investigador/a',short:'Profesores',role:'academic',description:'Investigación, creación y colaboración.',lead:'Orientación para investigar, crear y acompañar proyectos.',frequent:[['oportunidades/develop','Quiero conocer los fondos internos UC y FADEU','opor'],['doi','La convocatoria pide una DOI','opor'],['coautoria','Un estudiante me propone ser coautor/a de su proyecto','pi']]}
];
const audienceFor=id=>AUDIENCES.find(a=>a.id===id);
const audienceRole=id=>audienceFor(id)?.role||'';
const canFilterAudience=id=>!!audienceRole(id);
function opportunitiesForAudience(list,id){
 if(!canFilterAudience(id))return list;
 return list.filter(o=>{const roles=OPPORTUNITY_RULES[o.id]?.roles;return !roles||roles.includes(audienceRole(id));});
}
