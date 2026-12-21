// $0 es el elemento seleccionado en el panel de elementos
getEventListeners($0);
// Y los heredados por propagacion, subiendo por los ancestros
let n = $0;
while (n) { const l = getEventListeners(n); if (Object.keys(l).length) console.log(n, l); n = n.parentElement; }
