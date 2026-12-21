func operacion() {
    abrirTransaccion()
    defer { cerrarTransaccion() }      // 3.º en ejecutarse

    let archivo = abrirArchivo()
    defer { archivo.cerrar() }         // 2.º en ejecutarse

    bloquear(mutex)
    defer { desbloquear(mutex) }       // 1.º en ejecutarse

    trabajar()
}
