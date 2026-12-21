class SelectorPorColor {
  constructor(ancho, alto) {
    this.lienzo = new OffscreenCanvas(ancho, alto);
    this.ctx = this.lienzo.getContext('2d', { alpha: false, willReadFrequently: true });
    this.sucio = true;
    this.porId = new Map();
  }

  redimensionar(ancho, alto) {
    if (this.lienzo.width === ancho && this.lienzo.height === alto) return;
    this.lienzo.width = ancho;
    this.lienzo.height = alto;
    this.sucio = true;
  }

  invalidar() { this.sucio = true; }

  actualizar(escena, matriz) {
    if (!this.sucio) return;
    this.porId = new Map(escena.objetos.map(o => [o.id, o]));
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.fillStyle = '#000';                       // el fondo es el id cero
    this.ctx.fillRect(0, 0, this.lienzo.width, this.lienzo.height);
    this.ctx.setTransform(matriz);
    dibujarEscena(this.ctx, escena, true);
    this.sucio = false;
  }

  consultar(x, y) {
    if (x < 0 || y < 0 || x >= this.lienzo.width || y >= this.lienzo.height) return null;
    const d = this.ctx.getImageData(Math.floor(x), Math.floor(y), 1, 1).data;
    const id = (d[0] << 16) | (d[1] << 8) | d[2];
    return this.porId.get(id) ?? null;
  }
}
