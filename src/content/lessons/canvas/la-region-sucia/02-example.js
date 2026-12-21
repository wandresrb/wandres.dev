class RegionSucia {
  constructor() { this.reiniciar(); }

  reiniciar() {
    this.x0 = Infinity; this.y0 = Infinity;
    this.x1 = -Infinity; this.y1 = -Infinity;
  }

  get vacia() { return this.x1 < this.x0; }

  anadir(x, y, ancho, alto) {
    if (ancho <= 0 || alto <= 0) return;
    if (x < this.x0) this.x0 = x;
    if (y < this.y0) this.y0 = y;
    if (x + ancho > this.x1) this.x1 = x + ancho;
    if (y + alto > this.y1) this.y1 = y + alto;
  }

  anadirCaja(c) { this.anadir(c.x, c.y, c.ancho, c.alto); }

  expandir(m) {
    if (this.vacia) return;
    this.x0 -= m; this.y0 -= m; this.x1 += m; this.y1 += m;
  }

  // Recorta al canvas y alinea a pixel FISICO, hacia fuera
  cerrar(anchoCanvas, altoCanvas, dpr) {
    if (this.vacia) return null;
    const x0 = Math.max(0, Math.floor(this.x0 * dpr) / dpr);
    const y0 = Math.max(0, Math.floor(this.y0 * dpr) / dpr);
    const x1 = Math.min(anchoCanvas, Math.ceil(this.x1 * dpr) / dpr);
    const y1 = Math.min(altoCanvas, Math.ceil(this.y1 * dpr) / dpr);
    if (x1 <= x0 || y1 <= y0) return null;
    return { x: x0, y: y0, ancho: x1 - x0, alto: y1 - y0 };
  }
}
