struct Conexion: ~Copyable {
    private let socket: Int32

    consuming func cerrar() {
        // apagado ordenado y liberacion aqui
        discard self          // el deinit ya no correra
    }

    deinit {
        // red de seguridad para quien olvide cerrar
    }
}
