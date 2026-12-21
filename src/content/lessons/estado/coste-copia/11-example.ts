// Frontera: mutacion encapsulada, lectura inmutable hacia afuera.
class Malla {
  #datos: Float64Array;                 // mutable, privado, nadie de fuera lo ve
  constructor(n: number) { this.#datos = new Float64Array(n); }
  set(i: number, v: number): void { this.#datos[i] = v; }        // muta internamente
  get snapshot(): readonly number[] { return Array.from(this.#datos); }  // copia al leer
}
