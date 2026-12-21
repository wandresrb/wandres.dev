extension Endpoint {
    func idempotente(clave: UUID = UUID()) -> Endpoint {
        var copia = self
        copia.cabeceras["Idempotency-Key"] = clave.uuidString
        return copia
    }
}
