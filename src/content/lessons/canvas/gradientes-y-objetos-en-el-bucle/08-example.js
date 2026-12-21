class CacheDePintura {
  constructor(ctx, limite = 64) {
    this.ctx = ctx;
    this.limite = limite;
    this.mapa = new Map();
  }

  gradienteVertical(alto, c0, c1) {
    const clave = `v|${alto}|${c0}|${c1}`;
    let g = this.mapa.get(clave);
    if (g) {
      this.mapa.delete(clave);            // reinsertar lo mantiene "reciente"
      this.mapa.set(clave, g);
      return g;
    }
    g = this.ctx.createLinearGradient(0, 0, 0, alto);
    g.addColorStop(0, c0);
    g.addColorStop(1, c1);
    this.mapa.set(clave, g);
    if (this.mapa.size > this.limite) {
      this.mapa.delete(this.mapa.keys().next().value);   // el menos reciente
    }
    return g;
  }
}
