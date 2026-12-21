// Camino local-first: la interfaz depende solo del estado local.
function renombrar(id, nombre) {
  const op = { tipo: 'renombrar', id, nombre, reloj: reloj.tick() };
  estado.aplicar(op);          // sincrono, en memoria
  registro.anadir(op);         // durable, en disco local
  pintar(estado);              // la interfaz ya puede pintar
  sincronizador.encolar(op);   // la red ocurre despues, si es que ocurre
}
