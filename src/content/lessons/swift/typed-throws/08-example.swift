do {
    let doc = try analizar(fuente)
    mostrar(doc)
} catch .tokenInesperado(let linea) {
    señalar(linea)
} catch .finPrematuro {
    pedirMasTexto()
}                                   // sin `catch` final: ya está completo
