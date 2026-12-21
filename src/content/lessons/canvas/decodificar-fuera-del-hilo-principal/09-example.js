// hilo principal
class Decodificador {
  constructor(n = 3) {
    this.workers = Array.from({ length: n }, () => new Worker('/decodificador.js'));
    this.pendientes = new Map();
    this.siguiente = 0;
    this.id = 0;
    for (const w of this.workers) {
      w.onmessage = ({ data }) => {
        const pendiente = this.pendientes.get(data.id);
        if (!pendiente) return;
        this.pendientes.delete(data.id);
        data.error ? pendiente.rechazar(new Error(data.error))
                   : pendiente.resolver(data.bitmap);
      };
    }
  }
  cargar(url, opciones) {
    const id = ++this.id;
    const w = this.workers[this.siguiente++ % this.workers.length];
    return new Promise((resolver, rechazar) => {
      this.pendientes.set(id, { resolver, rechazar });
      w.postMessage({ id, url, opciones });
    });
  }
  terminar() { for (const w of this.workers) w.terminate(); }
}
