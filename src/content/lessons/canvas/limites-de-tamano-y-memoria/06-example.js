class Teselas {
  constructor({ lado = 1024, dibujarRegion }) {
    this.lado = lado;
    this.dibujarRegion = dibujarRegion;
    this.cache = new Map();      // clave "col,fila" -> canvas
    this.maxTeselas = 48;        // techo duro: sin esto la cache crece sin fin
  }

  tesela(col, fila, dpr) {
    const clave = `${col},${fila},${dpr}`;
    let c = this.cache.get(clave);
    if (c) {
      this.cache.delete(clave);  // reinsertar al final = orden de uso reciente
      this.cache.set(clave, c);
      return c;
    }
    c = document.createElement('canvas');
    c.width = c.height = this.lado * dpr;
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.translate(-col * this.lado, -fila * this.lado);
    this.dibujarRegion(ctx, col * this.lado, fila * this.lado, this.lado);
    this.cache.set(clave, c);
    if (this.cache.size > this.maxTeselas) {
      const vieja = this.cache.keys().next().value;
      const cv = this.cache.get(vieja);
      cv.width = cv.height = 0;  // liberar el buffer explicitamente
      this.cache.delete(vieja);
    }
    return c;
  }

  pintarVista(ctx, vista, dpr) {
    const c0 = Math.floor(vista.x / this.lado);
    const c1 = Math.floor((vista.x + vista.ancho) / this.lado);
    const f0 = Math.floor(vista.y / this.lado);
    const f1 = Math.floor((vista.y + vista.alto) / this.lado);
    for (let f = f0; f <= f1; f++) {
      for (let c = c0; c <= c1; c++) {
        ctx.drawImage(this.tesela(c, f, dpr),
          c * this.lado - vista.x, f * this.lado - vista.y,
          this.lado, this.lado);
      }
    }
  }
}
