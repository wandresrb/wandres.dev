class Vista {
  constructor() { this.x = 0; this.y = 0; this.zoom = 1; this.rot = 0; }

  /** Reconstruye la matriz desde parametros escalares: sin acumular error. */
  matriz(dpr = 1) {
    return new DOMMatrix()
      .scaleSelf(dpr, dpr)
      .translateSelf(this.x, this.y)
      .rotateSelf((this.rot * 180) / Math.PI)   // DOMMatrix usa GRADOS
      .scaleSelf(this.zoom, this.zoom);
  }

  aplicar(ctx, dpr) { ctx.setTransform(this.matriz(dpr)); }

  aMundo(canvas, clientX, clientY, dpr) {
    const r = canvas.getBoundingClientRect();
    const bx = (clientX - r.left) * (canvas.width / r.width);
    const by = (clientY - r.top) * (canvas.height / r.height);
    const p = this.matriz(dpr).inverse().transformPoint(new DOMPoint(bx, by));
    return { x: p.x, y: p.y };
  }

  aPantalla(x, y, dpr) {
    const p = this.matriz(dpr).transformPoint(new DOMPoint(x, y));
    return { x: p.x, y: p.y };
  }
}
