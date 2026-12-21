final class Caja {
    let alRecibir: (String) -> Void
    init(_ f: @escaping (String) -> Void) { alRecibir = f }
}

// dentro de la clase Compresor, junto a ctx: private var caja: Caja?
public func observar(_ manejador: @escaping (String) -> Void) {
    let nueva = Caja(manejador)
    caja = nueva                                        // el envoltorio la retiene
    let opaco = Unmanaged.passUnretained(nueva).toOpaque()
    zctx_set_logger(ctx, { mensaje, usuario in
        guard let mensaje, let usuario else { return }
        let caja = Unmanaged<Caja>.fromOpaque(usuario).takeUnretainedValue()
        caja.alRecibir(String(cString: mensaje))
    }, opaco)
}
