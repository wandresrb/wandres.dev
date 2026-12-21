class Atlas {
  constructor(dpr = 1, anchoMax = 2048) {
    this.dpr = dpr;
    this.anchoMax = anchoMax;
    this.lienzo = new OffscreenCanvas(anchoMax * dpr, 64 * dpr);
    this.ctx = this.lienzo.getContext('2d');
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.x = 0; this.y = 0; this.altoFila = 0;
    this.entradas = new Map();
  }

  anadir(clave, ancho, alto, pintar) {
    if (this.entradas.has(clave)) return this.entradas.get(clave);
    if (this.x + ancho > this.anchoMax) {          // salto de linea
      this.x = 0;
      this.y += this.altoFila + 1;
      this.altoFila = 0;
    }
    const necesario = (this.y + alto + 1) * this.dpr;
    if (necesario > this.lienzo.height) this.crecer(necesario);
    this.ctx.save();
    this.ctx.translate(this.x, this.y);
    pintar(this.ctx);
    this.ctx.restore();
    const entrada = { x: this.x, y: this.y, ancho, alto };
    this.entradas.set(clave, entrada);
    this.x += ancho + 1;                            // un pixel de separacion
    this.altoFila = Math.max(this.altoFila, alto);
    return entrada;
  }

  crecer(alturaNecesaria) {
    const copia = new OffscreenCanvas(this.lienzo.width, this.lienzo.height);
    copia.getContext('2d').drawImage(this.lienzo, 0, 0);
    this.lienzo.height = Math.ceil(alturaNecesaria * 1.5);
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.drawImage(copia, 0, 0);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  copiar(ctx, clave, x, y) {
    const e = this.entradas.get(clave);
    if (!e) return;
    const d = this.dpr;
    ctx.drawImage(this.lienzo,
      e.x * d, e.y * d, e.ancho * d, e.alto * d,
      x, y, e.ancho, e.alto);
  }
}
