// Un nodo descriptivo: tipo, propiedades, hijos
const h = (tipo, props, ...hijos) => ({ tipo, props: props || {}, hijos: hijos.flat() });

// Paso 1: reejecutar la funcion de vista
function render(estado) {
  return h('ul', null, estado.tareas.map(t =>
    h('li', { clase: t.hecha ? 'hecha' : '' }, t.texto)
  ));
}
