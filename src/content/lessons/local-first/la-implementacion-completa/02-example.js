class ORSet {
  constructor(replica) {
    this.replica = replica;      // identificador unico y estable de esta replica
    this.reloj = 0;              // contador local monotono, solo lo toca esta replica
    this.altas = new Map();      // elemento -> Set de etiquetas que lo anadieron
    this.bajas = new Set();      // etiquetas retiradas, sean de quien sean
  }
  // Una etiqueta es replica mas contador: unica sin coordinar y comparable.
  nuevaEtiqueta() {
    this.reloj += 1;
    return this.replica + ":" + this.reloj;
  }
  // Etiquetas de un elemento que nadie ha retirado todavia.
  vivas(elemento) {
    const todas = this.altas.get(elemento);
    if (!todas) return [];
    return [...todas].filter((t) => !this.bajas.has(t));
  }
