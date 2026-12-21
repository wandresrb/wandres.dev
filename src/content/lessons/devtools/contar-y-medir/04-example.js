// Cuantas veces se pide cada URL
const original = window.fetch;
window.fetch = function (recurso, opciones) {
  console.count('fetch ' + String(recurso instanceof Request ? recurso.url : recurso).split('?')[0]);
  return original.apply(this, arguments);
};
