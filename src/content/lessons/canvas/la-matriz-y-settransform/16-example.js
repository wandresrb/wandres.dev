class Camara {
  constructor() { this.m = new DOMMatrix(); }

  aplicar(ctx, dpr = 1) {
    ctx.setTransform(new DOMMatrix().scale(dpr).multiply(this.m));
  }

  /** Zoom manteniendo fijo el punto de pantalla (px, py). */
  zoomEn(px, py, factor) {
    const p = this.aMundo(px, py);
    this.m = new DOMMatrix()
      .translate(px, py)
      .scale(factor)
      .translate(-px, -py)
      .multiply(this.m);
  }

  desplazar(dx, dy) {
    this.m = new DOMMatrix().translate(dx, dy).multiply(this.m);
  }

  /** De coordenadas de pantalla a coordenadas del mundo. */
  aMundo(px, py) {
    const p = this.m.inverse().transformPoint(new DOMPoint(px, py));
    return { x: p.x, y: p.y };
  }

  /** De coordenadas del mundo a coordenadas de pantalla. */
  aPantalla(x, y) {
    const p = this.m.transformPoint(new DOMPoint(x, y));
    return { x: p.x, y: p.y };
  }

  get escala() { return Math.hypot(this.m.a, this.m.b); }
}
