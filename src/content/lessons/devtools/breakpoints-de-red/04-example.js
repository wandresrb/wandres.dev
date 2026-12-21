// Detener solo en la peticion que cumple una condicion
const original = window.fetch;
window.fetch = function (recurso, opciones) {
  const url = String(recurso instanceof Request ? recurso.url : recurso);
  if (url.includes('/api/pedidos') && (opciones?.method === 'DELETE')) debugger;
  return original.apply(this, arguments);
};
