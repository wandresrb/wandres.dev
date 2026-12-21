// Encuentra el contenedor de consulta efectivo de un elemento
function contenedorDeConsulta(el, nombre) {
  for (let n = el.parentElement; n; n = n.parentElement) {
    const cs = getComputedStyle(n);
    const tipo = cs.containerType;
    if (tipo && tipo !== 'normal') {
      const nombres = cs.containerName.split(/\s+/).filter(Boolean);
      if (!nombre || nombres.includes(nombre)) {
        return { nodo: n, tipo, nombres, ancho: n.getBoundingClientRect().width };
      }
    }
  }
  return null;
}
console.log(contenedorDeConsulta($0));
console.log(contenedorDeConsulta($0, 'tarjeta'));
