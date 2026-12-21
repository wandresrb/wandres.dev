// El path debe existir en el documento; puede estar oculto.
const trazado = document.querySelector('#ruta');
const largo = trazado.getTotalLength();

// Punto al 37% del recorrido, en coordenadas del SVG.
const p = trazado.getPointAtLength(largo * 0.37);
console.log(p.x, p.y);
