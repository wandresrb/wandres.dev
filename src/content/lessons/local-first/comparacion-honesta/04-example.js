// En un sistema convergente el formato es un contrato entre versiones del codigo
const operacion = {
  v: 3,                     // version del esquema de la operacion
  tipo: "insertarTramo",
  id: "r7.104",
  desconocidas: {},         // campos futuros que esta version debe preservar
};
// Regla practica: nunca descartes campos que no entiendes al reenviar,
// o una version antigua borrara silenciosamente el trabajo de una nueva.
