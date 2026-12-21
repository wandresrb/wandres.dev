class Sprite {
  constructor({ ancho, alto, margen = 0, dpr = 1, pintar }) {
    this.dpr = dpr;
    this.margen = margen;
    this.ancho = ancho + margen * 2;         // en unidades logicas
    this.alto = alto + margen * 2;
    this.lienzo = new OffscreenCanvas(
      Math.ceil(this.ancho * dpr), Math.ceil(this.alto * dpr));
    const c = this.lienzo.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.translate(margen, margen);             // el origen logico queda en 0,0
    pintar(c);
  }

  // x e y son la posicion del origen logico de la figura
  copiarEn(ctx, x, y) {
    ctx.drawImage(this.lienzo,
      0, 0, this.lienzo.width, this.lienzo.height,
      x - this.margen, y - this.margen, this.ancho, this.alto);
  }
}
