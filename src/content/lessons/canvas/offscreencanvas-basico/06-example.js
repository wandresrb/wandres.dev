class CapaCache {
  constructor(ancho, alto, dpr = 1) {
    this.dpr = dpr;
    this.lienzo = new OffscreenCanvas(Math.ceil(ancho * dpr), Math.ceil(alto * dpr));
    this.ctx = this.lienzo.getContext('2d');
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.valida = false;
  }

  invalidar() { this.valida = false; }

  actualizar(dibujar) {
    if (this.valida) return;
    const { width, height } = this.lienzo;
    this.ctx.save();
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(0, 0, width, height);
    this.ctx.restore();
    dibujar(this.ctx);
    this.valida = true;
  }

  pintarEn(ctx, x, y, ancho, alto) {
    ctx.drawImage(this.lienzo, x, y, ancho, alto);
  }

  liberar() { this.lienzo.width = this.lienzo.height = 0; }
}
