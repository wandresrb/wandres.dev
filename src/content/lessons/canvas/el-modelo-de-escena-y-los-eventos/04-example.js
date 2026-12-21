class Rejilla {
  constructor(tamCelda = 64) {
    this.tam = tamCelda;
    this.celdas = new Map();      // clave "cx,cy" -> array de identificadores
  }

  clave(cx, cy) { return cx + ',' + cy; }

  insertar(id, caja) {
    const c0x = Math.floor(caja.x / this.tam);
    const c0y = Math.floor(caja.y / this.tam);
    const c1x = Math.floor((caja.x + caja.ancho) / this.tam);
    const c1y = Math.floor((caja.y + caja.alto) / this.tam);
    for (let cy = c0y; cy <= c1y; cy++) {
      for (let cx = c0x; cx <= c1x; cx++) {
        const k = this.clave(cx, cy);
        let lista = this.celdas.get(k);
        if (!lista) this.celdas.set(k, (lista = []));
        lista.push(id);
      }
    }
  }

  candidatos(x, y, radio = 0) {
    const fuera = new Set();
    const c0x = Math.floor((x - radio) / this.tam);
    const c0y = Math.floor((y - radio) / this.tam);
    const c1x = Math.floor((x + radio) / this.tam);
    const c1y = Math.floor((y + radio) / this.tam);
    for (let cy = c0y; cy <= c1y; cy++) {
      for (let cx = c0x; cx <= c1x; cx++) {
        const lista = this.celdas.get(this.clave(cx, cy));
        if (lista) for (const id of lista) fuera.add(id);
      }
    }
    return fuera;
  }

  vaciar() { this.celdas.clear(); }
}
