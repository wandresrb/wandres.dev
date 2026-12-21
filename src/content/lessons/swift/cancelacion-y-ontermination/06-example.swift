continuation.onTermination = { _ in
    Task {                       // no hereda la cancelacion del consumidor
        await sesion.cerrar()
    }
}
