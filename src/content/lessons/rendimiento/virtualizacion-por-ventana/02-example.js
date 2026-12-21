const primerIndiceVisible = Math.floor(scrollTop / altoFila);
const filasVisibles = Math.ceil(altoContenedor / altoFila);
const inicio = Math.max(0, primerIndiceVisible - margen);
const fin = Math.min(total - 1, primerIndiceVisible + filasVisibles + margen);
