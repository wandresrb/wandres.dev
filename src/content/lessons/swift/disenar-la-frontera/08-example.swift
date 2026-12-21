extension Compresor {
    public func comprimir(_ datos: [UInt8]) throws -> [UInt8] {
        var salida = [UInt8](repeating: 0, count: datos.count + 64)
        var escritos = 0
        let rc = datos.withUnsafeBufferPointer { entrada in
            salida.withUnsafeMutableBufferPointer { destino in
                zctx_compress(ctx, entrada.baseAddress, entrada.count,
                              destino.baseAddress, destino.count, &escritos)
            }
        }
        guard rc == 0 else { throw ErrorZ(codigo: rc) }
        salida.removeLast(salida.count - escritos)
        return salida
    }
}
