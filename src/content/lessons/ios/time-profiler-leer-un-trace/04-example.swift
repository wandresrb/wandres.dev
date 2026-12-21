// Convertir la sospecha en una linea base reproducible
func medir(_ nombre: String, _ bloque: () -> Void) {
    let inicio = ContinuousClock.now
    bloque()
    let duracion = inicio.duration(to: .now)
    print("\(nombre): \(duracion)")
}
