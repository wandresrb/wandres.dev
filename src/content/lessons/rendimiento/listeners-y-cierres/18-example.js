// LRU minimo. Map conserva el orden de insercion, y reinsertar
// mueve la clave al final: eso basta para implementar LRU.
export class CacheLRU {
  #mapa = new Map();
  constructor(limite = 200) { this.limite = limite; }

  obtener(clave) {
    if (!this.#mapa.has(clave)) return undefined;
    const valor = this.#mapa.get(clave);
    this.#mapa.delete(clave);
    this.#mapa.set(clave, valor);   // pasa a ser el mas reciente
    return valor;
  }

  guardar(clave, valor) {
    if (this.#mapa.has(clave)) this.#mapa.delete(clave);
    this.#mapa.set(clave, valor);
    if (this.#mapa.size > this.limite) {
      // El primero del iterador es el menos usado recientemente.
      this.#mapa.delete(this.#mapa.keys().next().value);
    }
  }
}
