// El modulo se pide cuando hace falta, no cuando se pinta la pagina
let cargando = null;

function documento() {
  if (!cargando) {
    cargando = import("loro-crdt").then((m) => new m.LoroDoc());
  }
  return cargando;
}

// La vista de lectura se pinta desde una instantanea plana
// y solo la primera pulsacion de edicion dispara la carga real
