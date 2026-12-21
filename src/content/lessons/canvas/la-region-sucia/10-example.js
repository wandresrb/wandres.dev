class Regiones {
  constructor(maximo = 4) { this.lista = []; this.maximo = maximo; }

  reiniciar() { this.lista.length = 0; }

  anadir(x, y, ancho, alto) {
    const nueva = { x, y, ancho, alto };
    for (const r of this.lista) {
      const u = union(r, nueva);
      // Fusionar solo si no desperdicia demasiado
      if (area(u) <= area(r) + area(nueva) * 1.4) {
        Object.assign(r, u);
        return;
      }
    }
    this.lista.push(nueva);
    if (this.lista.length > this.maximo) {
      // Fusionar las dos que menos area desperdicien
      let mejor = [0, 1], coste = Infinity;
      for (let i = 0; i < this.lista.length; i++) {
        for (let j = i + 1; j < this.lista.length; j++) {
          const c = area(union(this.lista[i], this.lista[j]));
          if (c < coste) { coste = c; mejor = [i, j]; }
        }
      }
      const [i, j] = mejor;
      this.lista[i] = union(this.lista[i], this.lista[j]);
      this.lista.splice(j, 1);
    }
  }
}

const area = r => r.ancho * r.alto;
const union = (a, b) => {
  const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
  return {
    x, y,
    ancho: Math.max(a.x + a.ancho, b.x + b.ancho) - x,
    alto: Math.max(a.y + a.alto, b.y + b.alto) - y,
  };
};
