// una sola vez: un layout, doscientas escrituras
const altos = filas.map(f => f.offsetHeight);
filas.forEach((f, i) => { f.style.height = altos[i] * 1.5 + 'px'; });
