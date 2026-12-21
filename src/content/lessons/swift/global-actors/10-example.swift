@MainActor
final class Panel {
    var contador = 0

    func programar() {
        Task {                       // hereda MainActor: no hay salto de dominio
            contador += 1
        }
        Task.detached {              // no hereda nada: aislamiento vacio
            await self.sumar()       // await obligatorio
        }
    }

    func sumar() { contador += 1 }
}
