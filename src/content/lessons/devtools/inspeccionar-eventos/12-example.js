// Traza cada registro de manejador con la pila de quien lo hizo
const registrar = EventTarget.prototype.addEventListener;
EventTarget.prototype.addEventListener = function (tipo, fn, opciones) {
  if (tipo === 'click') {          // filtra para no ahogarte
    console.groupCollapsed('addEventListener', tipo, this);
    console.trace();
    console.groupEnd();
  }
  return registrar.call(this, tipo, fn, opciones);
};
