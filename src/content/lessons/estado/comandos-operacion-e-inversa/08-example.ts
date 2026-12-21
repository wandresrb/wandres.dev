function transaccion<S>(nombre: string, cs: Comando<S>[]): Comando<S> {
  return {
    nombre,
    aplicar: (s) => cs.reduce((acc, c) => c.aplicar(acc), s),
    // LIFO estricto: el ultimo aplicado es el primero revertido
    revertir: (s) => [...cs].reverse().reduce((acc, c) => c.revertir(acc), s),
  }
}
