// Un contexto con nombre: se sabe de donde viene cada capacidad.
context(registro: Registrador)
fun transferir(origen: Cuenta, destino: Cuenta, importe: Dinero) {
    registro.info("transferencia iniciada")
    origen.retirar(importe)
    destino.ingresar(importe)
}

// El llamante aporta el contexto una vez, no en cada firma intermedia.
with(RegistradorConsola()) {
    transferir(a, b, Dinero(100))
}
