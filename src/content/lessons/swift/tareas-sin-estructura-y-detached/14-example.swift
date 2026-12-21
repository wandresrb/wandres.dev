func recargar() {
    carga?.cancel()                   // no dejes dos vivas escribiendo lo mismo
    carga = Task { await cargar() }
}
