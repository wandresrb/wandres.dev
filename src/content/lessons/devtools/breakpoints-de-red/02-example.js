// Registra todas las peticiones fetch con su pila, sin detener nada
const original = window.fetch;
window.fetch = function (recurso, opciones = {}) {
  const url = String(recurso instanceof Request ? recurso.url : recurso);
  const inicio = performance.now();
  console.groupCollapsed(`%c${(opciones.method || 'GET').toUpperCase()}%c ${url}`,
    'background:#89b4fa;color:#11111b;padding:1px 5px;border-radius:3px', '');
  console.trace();
  console.groupEnd();
  return original.apply(this, arguments).then(r => {
    console.debug(`${r.status} ${url} en ${Math.round(performance.now() - inicio)} ms`);
    return r;
  });
};
