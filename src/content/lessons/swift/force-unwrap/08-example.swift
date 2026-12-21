// Apuesta: si el orden de llamadas cambia, muere aquí sin explicación.
func confirmar() { enviar(a: pedido!.correo) }

// Afirmación verificada: la ausencia es un caso del dominio y se maneja.
func confirmar() throws {
    guard let pedido else { throw FlujoError.sinPedidoActivo }
    enviar(a: pedido.correo)
}
