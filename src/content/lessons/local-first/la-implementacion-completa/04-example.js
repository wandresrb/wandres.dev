  add(elemento) {
    if (!this.altas.has(elemento)) this.altas.set(elemento, new Set());
    const etiqueta = this.nuevaEtiqueta();
    this.altas.get(elemento).add(etiqueta);
    return etiqueta;
  }
  // La baja se lleva consigo exactamente las etiquetas observadas ahora.
  remove(elemento) {
    const observadas = this.vivas(elemento);
    for (const t of observadas) this.bajas.add(t);
    return observadas;
  }
  has(elemento) {
    return this.vivas(elemento).length > 0;
  }
  values() {
    return [...this.altas.keys()].filter((e) => this.has(e)).sort();
  }
