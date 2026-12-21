try await asyncCanal.executeThenClose { entrante, saliente in
    for try await mensaje in entrante {
        try await saliente.write(procesar(mensaje))
    }
}
