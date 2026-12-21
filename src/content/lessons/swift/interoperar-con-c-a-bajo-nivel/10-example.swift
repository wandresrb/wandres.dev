// Opcion 1: la seccion critica, para estado que no cabe en una palabra
func conInterrupcionesDesactivadas<R>(_ cuerpo: () -> R) -> R {
    irq_off()
    defer { irq_on() }
    return cuerpo()
}
let instantanea = conInterrupcionesDesactivadas { muestras }

// Opcion 2: el atomico, cuando basta con una palabra
let contador = Atomic<UInt32>(0)
contador.wrappingAdd(1, ordering: .relaxed)
