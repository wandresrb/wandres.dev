let n = 0;
const idUnico = (prefijo) => `${prefijo}-${(++n).toString(36)}`;

function graficoAccesible(titulo, descripcion, contenido) {
  const t = idUnico('svg-t');
  const d = idUnico('svg-d');
  return `<svg role="img" aria-labelledby="${t} ${d}" viewBox="0 0 100 100">
    <title id="${t}">${titulo}</title>
    <desc id="${d}">${descripcion}</desc>
    ${contenido}
  </svg>`;
}
