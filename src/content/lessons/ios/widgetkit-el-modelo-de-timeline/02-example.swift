struct Entrada: TimelineEntry {
    let date: Date          // desde cuando es valida esta vista
    let saldo: Decimal
    let capturadoEn: Date   // cuando se leyo el dato de verdad
    let estaObsoleto: Bool
}
