func escucharTransacciones() -> Task<Void, Never> {
    Task.detached {
        for await verificacion in Transaction.updates {
            guard let transaccion = try? verificacion.payloadValue else { continue }
            await self.acreditar(transaccion)
            await transaccion.finish()
        }
    }
}
