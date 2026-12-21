final class Contador {
    var valor = 0
    func incrementar() { valor += 1 }
}

let c = Contador()
// Dos tareas concurrentes sobre el mismo objeto
Task.detached { for _ in 0..<10_000 { c.incrementar() } }
Task.detached { for _ in 0..<10_000 { c.incrementar() } }
