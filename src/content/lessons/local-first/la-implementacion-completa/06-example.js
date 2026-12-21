  // Mezcla: union de altas elemento a elemento y union de bajas.
  static merge(a, b) {
    const salida = new ORSet(a.replica);
    salida.reloj = a.reloj;
    for (const fuente of [a.altas, b.altas]) {
      for (const [elemento, etiquetas] of fuente) {
        if (!salida.altas.has(elemento)) salida.altas.set(elemento, new Set());
        for (const t of etiquetas) salida.altas.get(elemento).add(t);
      }
    }
    salida.bajas = new Set([...a.bajas, ...b.bajas]);
    return salida;
  }
}
