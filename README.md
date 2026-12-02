# Guía para la investigación · Diseño UC

Herramienta de orientación inicial de la **Subdirección de Investigación y Transferencia** de la Escuela de Diseño UC. Ayuda a estudiantes, egresados y profesores con propiedad intelectual, colaboración con organizaciones y financiamiento.

Sitio publicado: https://diseno-uc-investigacion.github.io/guia-investigacion/

## Cómo está hecho

Es un sitio estático, sin servidor ni base de datos. GitHub Pages publica automáticamente lo que está en la rama `main`.

| Archivo | Qué contiene |
| --- | --- |
| `index.html` | Estructura general, encabezado y pie |
| `app-v2.js` | Pantallas, recorridos y textos de la guía |
| `engine.js` | Enlaces a fuentes oficiales, preguntas y reglas de los fondos |
| `data.js` | Lista de fondos y concursos (fechas, enlaces, fecha de revisión) |
| `profiles.js` | Perfiles de entrada (pregrado, postgrado, egresados, profesores) |
| `design.css`, `fonts.css` | Gráfica y tipografías |

## Actualizar un fondo

Edita su entrada en `data.js` (fecha de cierre `close`, enlace `url`, fecha de revisión `verified`) y guarda el cambio en `main`. El sitio se actualiza en uno o dos minutos.
