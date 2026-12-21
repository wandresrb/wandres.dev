import { EventEmitter } from "events";

class StoreTareas extends EventEmitter {
  #tareas = [];

  anadir(texto) {
    this.#tareas.push({ texto, hecha: false });
  }

  obtenerTodas() {
    return this.#tareas; // solo lectura hacia fuera
  }

  emitirCambio() {
    this.emit("cambio");
  }
  suscribir(cb) {
    this.on("cambio", cb);
  }
}
