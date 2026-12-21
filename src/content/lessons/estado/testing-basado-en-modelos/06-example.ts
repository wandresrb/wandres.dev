import fc from 'fast-check'

class QuitarLinea implements fc.Command<Modelo, Real> {
  constructor(readonly indice: number) {}

  // Precondicion: solo tiene sentido si hay algo que quitar
  check = (m: Readonly<Modelo>) => m.lineas.length > 0

  run(m: Modelo, r: Real): void {
    const pos = this.indice % m.lineas.length
    const id = m.lineas[pos].id
    m.lineas.splice(pos, 1) // efecto sobre el modelo
    r.quitar(id)            // misma operacion sobre el sistema real
    expect(r.total()).toBe(totalModelo(m)) // comprobacion de coherencia
  }

  toString = () => `QuitarLinea[${this.indice}]`
}
