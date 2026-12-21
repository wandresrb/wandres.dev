class RelojLamport {
  constructor(inicial = 0) {
    this.t = inicial;
  }

  // Evento local o envio de mensaje
  tic() {
    this.t += 1;
    return this.t;
  }

  // Recepcion de un mensaje con marca tm
  recibir(tm) {
    this.t = Math.max(this.t, tm) + 1;
    return this.t;
  }
}
