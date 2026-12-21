// Indice de alturas con sumas parciales. Todas las operaciones que
// importan son O(log n).
export class IndiceDeAlturas {
  constructor(n, estimacion) {
    this.n = n;
    this.estimacion = estimacion;
    this.alto = new Float64Array(n).fill(estimacion);
    this.medida = new Uint8Array(n);       // 1 si la altura es real
    this.arbol = new Float64Array(n + 1);

    // Construccion en O(n): propagar cada nodo a su padre.
    for (let i = 1; i <= n; i++) {
      this.arbol[i] += estimacion;
      const padre = i + (i & -i);
      if (padre <= n) this.arbol[padre] += this.arbol[i];
    }
  }

  // Suma de las alturas de los indices [0, i). Posicion superior de i.
  offset(i) {
    let suma = 0;
    for (let k = i; k > 0; k -= k & -k) suma += this.arbol[k];
    return suma;
  }

  total() {
    return this.offset(this.n);
  }

  fijar(i, nuevoAlto) {
    const delta = nuevoAlto - this.alto[i];
    this.medida[i] = 1;
    if (delta === 0) return 0;
    this.alto[i] = nuevoAlto;
    for (let k = i + 1; k <= this.n; k += k & -k) this.arbol[k] += delta;
    return delta;
  }

  // Mayor indice cuya posicion superior es <= y. Busqueda binaria
  // sobre el propio arbol, sin recorrer el array de alturas.
  indiceEn(y) {
    if (this.n === 0) return 0;
    let pos = 0;
    let resto = y;
    let paso = 1 << (31 - Math.clz32(this.n));
    for (; paso > 0; paso >>= 1) {
      const siguiente = pos + paso;
      if (siguiente <= this.n && this.arbol[siguiente] <= resto) {
        pos = siguiente;
        resto -= this.arbol[siguiente];
      }
    }
    return Math.min(pos, this.n - 1);
  }

  // Cuantas filas siguen siendo estimaciones. Util para saber cuanto
  // te puedes fiar del total.
  sinMedir() {
    let c = 0;
    for (let i = 0; i < this.n; i++) if (!this.medida[i]) c++;
    return c;
  }
}
