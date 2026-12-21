class Observable {
  subs = new Set()
  set(valor) {
    this.valor = valor
    for (const s of this.subs) s.recompute()   // empuje inmediato y en profundidad
  }
}
// c es suscriptor directo de a Y suscriptor de b:
// el orden del Set de a decide si c ve el glitch
