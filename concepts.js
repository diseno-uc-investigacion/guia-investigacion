'use strict';
// Conceptos básicos: definiciones en lenguaje simple, explicables en contexto.
// term('patente') devuelve un botón que abre la definición junto al texto.

const OFFICIAL = {
  ddi: 'https://www.chileatiende.gob.cl/fichas/1120-inscripcion-en-el-registro-publico-de-propiedad-de-derechos-de-autor',
  inapi: 'https://www.inapi.cl/'
};

const TERMS = {
  'propiedad-intelectual': {t: 'Propiedad intelectual', d: 'Los derechos sobre lo que se crea. Se divide en dos ramas: el derecho de autor y la propiedad industrial.'},
  'derecho-autor': {t: 'Derecho de autor', d: 'Protege obras como gráfica, ilustración, fotografía, textos o software. Existe desde que se crea la obra; registrarla en el DDI es opcional y sirve como prueba.'},
  'propiedad-industrial': {t: 'Propiedad industrial', d: 'Protege invenciones (patentes), la forma de un producto (diseño industrial) y marcas. Solo existe si se registra en INAPI.'},
  'patente': {t: 'Patente', d: 'Protege una invención que resuelve un problema técnico. Debe ser nueva, tener nivel inventivo y aplicación industrial. Se solicita en INAPI.'},
  'diseno-industrial': {t: 'Diseño industrial', d: 'Protege la forma o apariencia de un producto. Debe ser nuevo: por eso conviene no mostrarlo antes de solicitar su registro en INAPI.'},
  'marca': {t: 'Marca', d: 'Protege un nombre, logo o signo que identifica un producto o servicio. Se registra en INAPI.'},
  'autoria': {t: 'Autoría', d: 'El reconocimiento de quien crea una obra o invención. No se transfiere.'},
  'titularidad': {t: 'Titularidad', d: 'Quién tiene los derechos para usar, licenciar o transferir una creación. Puede ser una persona distinta de quien la creó, por ejemplo la universidad.'},
  'licenciar': {t: 'Licenciar y ceder', d: 'Licenciar es autorizar a otra persona o empresa a usar una creación bajo ciertas condiciones. Ceder es traspasar los derechos.'},
  'uso-significativo': {t: 'Uso significativo de medios UC', d: 'Financiamiento UC, laboratorios o talleres especializados, personal UC o uso autorizado de la marca UC. Puede hacer que la creación sea de la universidad. Lo evalúa el profesor a cargo, caso a caso.'},
  'estado-arte': {t: 'Estado del arte', d: 'Lo que ya existe sobre un tema o producto: patentes, productos en el mercado y publicaciones. Revisarlo permite saber si un proyecto es nuevo.'},
  'transferencia': {t: 'Transferencia', d: 'Llevar los resultados de un proyecto a su uso fuera de la universidad, por ejemplo mediante una licencia, una empresa o un acuerdo de colaboración.'},
  'acuerdo-id': {t: 'Acuerdo de I+D', d: 'Contrato entre una organización y la UC para continuar el desarrollo de un proyecto. Define alcance, titularidad, costos y plazos antes de empezar.'},
  'dtd': {t: 'DTD', d: 'Dirección de Transferencia y Desarrollo UC. Orienta sobre protección, patentes y transferencia de resultados.'},
  'inapi': {t: 'INAPI', d: 'Instituto Nacional de Propiedad Industrial. Registra patentes, diseños industriales y marcas en Chile.'},
  'ddi': {t: 'DDI', d: 'Departamento de Derechos Intelectuales. Lleva el registro de derechos de autor en Chile.'},
  'fadeu': {t: 'FADEU', d: 'Facultad de Arquitectura, Diseño y Estudios Urbanos UC, a la que pertenece la Escuela de Diseño.'},
  'dirip': {t: 'DIRIP', d: 'Dirección de Investigación y Postgrado de FADEU. Administra los fondos concursables de la Facultad.'},
  'vrip': {t: 'Vicerrectoría de Investigación y Postgrado', d: 'Unidad central de la UC que coordina la investigación y los acuerdos con organizaciones externas.'},
  'doi': {t: 'DOI', d: 'Declaración Obligatoria Interna. Documento de patrocinio institucional que piden algunas convocatorias.'}
};

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
function term(key, label) {
  const t = TERMS[key];
  if (!t) return esc(label || key);
  const text = label || (t.t[1] && t.t[1] === t.t[1].toLowerCase() ? t.t[0].toLowerCase() + t.t.slice(1) : t.t);
  return `<button type="button" class="term" data-term="${key}" aria-haspopup="dialog" aria-expanded="false">${esc(text)}</button>`;
}

function concepts() {
  const ext = (url, text) => `<a class="inline-link" href="${url}" target="_blank" rel="noopener noreferrer">${text} ↗<span class="sr-only"> (abre en otra pestaña)</span></a>`;
  const kinds = [
    ['Derecho de autor', 'Obras: gráfica, ilustración, fotografía, textos, software.', 'Desde que se crea la obra. No requiere registro.', `Registrarla en el ${term('ddi')} es opcional y sirve como prueba.`],
    ['Diseño industrial', 'La forma o apariencia de un producto.', `Solo con registro en ${term('inapi')}.`, 'Debe ser nuevo: conviene no mostrarlo antes de solicitarlo.'],
    ['Patente', 'Una invención que resuelve un problema técnico.', `Solo con registro en ${term('inapi')}.`, 'Debe ser nueva, tener nivel inventivo y aplicación industrial.'],
    ['Marca', 'Un nombre, logo o signo que identifica un producto o servicio.', `Solo con registro en ${term('inapi')}.`, 'Conviene revisar antes que no exista una igual.']
  ];
  const defs = keys => `<dl class="concept-defs">${keys.map(k => `<div><dt>${TERMS[k].t}</dt><dd>${TERMS[k].d}</dd></div>`).join('')}</dl>`;
  return `<div class="wrap"><nav class="crumbs" aria-label="Ruta"><a href="#home">Inicio</a><span aria-hidden="true">/</span><span>Conceptos básicos</span></nav>
  <section class="page-head"><p class="meta">Guía para la investigación</p><h1>Conceptos básicos</h1><p class="lead">Los términos que aparecen en la guía, explicados en simple. También puedes tocar cualquier término subrayado para ver su definición sin salir de la página.</p></section>
  <section class="concept-block gap-m" aria-labelledby="c-pi"><h2 id="c-pi">¿Qué es la propiedad intelectual?</h2><p class="body gap-s">Son los derechos sobre lo que se crea. Tiene dos ramas: el <strong>derecho de autor</strong>, que protege obras, y la <strong>propiedad industrial</strong>, que protege invenciones, diseños de productos y marcas. La diferencia más importante: el derecho de autor existe desde que se crea la obra; la propiedad industrial solo existe si se registra, y exige que lo registrado sea nuevo.</p>
  <ul class="concept-kinds gap-s">${kinds.map(([name, protects, how, note]) => `<li><h3>${name}</h3><dl><div><dt>Protege</dt><dd>${protects}</dd></div><div><dt>Cómo se obtiene</dt><dd>${how}</dd></div><div><dt>Ten en cuenta</dt><dd>${note}</dd></div></dl></li>`).join('')}</ul>
  <p class="hint gap-s">Más información: ${ext(OFFICIAL.ddi, 'Registro de derechos de autor (DDI)')} · ${ext(OFFICIAL.inapi, 'INAPI')}</p></section>
  <section class="concept-block gap-l" aria-labelledby="c-derechos"><h2 id="c-derechos">Quién crea y quién tiene los derechos</h2>${defs(['autoria', 'titularidad', 'licenciar', 'uso-significativo', 'transferencia', 'acuerdo-id', 'estado-arte'])}</section>
  <section class="concept-block gap-l" aria-labelledby="c-siglas"><h2 id="c-siglas">Instituciones y siglas</h2>${defs(['dtd', 'vrip', 'fadeu', 'dirip', 'inapi', 'ddi', 'doi'])}</section>
  <p class="footnote gap-m">Estas definiciones son una orientación general. Para revisar un caso concreto, consulta a la Dirección de Transferencia y Desarrollo UC.</p></div>`;
}

// Ventana de definición: se abre junto al término (abajo en celular), se cierra con Esc, al tocar fuera o al cambiar de página.
(function () {
  const pop = document.createElement('div');
  pop.id = 'term-pop';
  pop.className = 'term-pop';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-labelledby', 'term-pop-title');
  pop.hidden = true;
  pop.innerHTML = '<p class="term-pop-title" id="term-pop-title" tabindex="-1"></p><p class="term-pop-body"></p><a class="link term-pop-more" href="#conceptos">Ver todos los conceptos</a><button type="button" class="term-pop-close" aria-label="Cerrar definición">×</button>';
  document.addEventListener('DOMContentLoaded', () => document.body.append(pop));
  let opener = null;
  function close(returnFocus) {
    if (pop.hidden) return;
    pop.hidden = true;
    if (opener) { opener.setAttribute('aria-expanded', 'false'); if (returnFocus) opener.focus(); }
    opener = null;
  }
  function open(btn) {
    const t = TERMS[btn.dataset.term];
    if (!t) return;
    if (opener === btn) { close(true); return; }
    close(false);
    opener = btn;
    btn.setAttribute('aria-expanded', 'true');
    pop.querySelector('.term-pop-title').textContent = t.t;
    pop.querySelector('.term-pop-body').textContent = t.d;
    pop.hidden = false;
    if (window.matchMedia('(max-width: 640px)').matches) {
      pop.classList.add('sheet');
      pop.style.left = ''; pop.style.top = '';
    } else {
      pop.classList.remove('sheet');
      const r = btn.getBoundingClientRect(), w = pop.offsetWidth;
      const left = Math.min(Math.max(12, r.left + window.scrollX), window.scrollX + document.documentElement.clientWidth - w - 12);
      pop.style.left = left + 'px';
      pop.style.top = (r.bottom + window.scrollY + 8) + 'px';
    }
    pop.querySelector('.term-pop-title').focus({preventScroll: true});
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest('.term');
    if (btn) { e.preventDefault(); e.stopPropagation(); open(btn); return; }
    if (e.target.closest('.term-pop-close')) { close(true); return; }
    if (e.target.closest('.term-pop-more')) { close(false); return; }
    if (!pop.hidden && !e.target.closest('#term-pop')) close(false);
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(true); });
  window.addEventListener('hashchange', () => close(false));
  window.addEventListener('resize', () => close(false));
})();
