class ORSetDelta extends ORSet {
  constructor(replica) { super(replica); this.pendiente = new ORSet(replica); }
  add(elemento) {
    const t = super.add(elemento);
    if (!this.pendiente.altas.has(elemento)) this.pendiente.altas.set(elemento, new Set());
    this.pendiente.altas.get(elemento).add(t);
    return t;
  }
  remove(elemento) {
    const muertas = super.remove(elemento);
    for (const t of muertas) this.pendiente.bajas.add(t);
    return muertas;
  }
  // Entrega lo acumulado y vuelve a empezar
  drenar() { const d = this.pendiente; this.pendiente = new ORSet(this.replica); return d; }
  aplicar(delta) {
    const f = ORSet.merge(this, delta);
    this.altas = f.altas; this.bajas = f.bajas;
    return this;
  }
}
