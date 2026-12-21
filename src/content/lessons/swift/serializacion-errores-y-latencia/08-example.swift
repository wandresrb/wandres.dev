do {
    let recibo = try await almacen.registrar(pedido)
    confirmar(recibo)
} catch let e as ErrorDePedido {
    mostrar(e)                       // dominio: el sistema remoto decidio
} catch {
    reintentarOEscalar(error)         // transporte: nadie decidio nada, o quiza si
}
