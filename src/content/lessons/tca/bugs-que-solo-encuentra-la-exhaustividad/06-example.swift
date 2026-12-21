await store.send(.abrirHojaPulsado) { $0.mostrandoHoja = true }
await store.send(.tituloCambio("a medias")) { $0.borrador.titulo = "a medias" }
await store.send(.cerrarHojaPulsado) { $0.mostrandoHoja = false }

await store.send(.abrirHojaPulsado) {
  $0.mostrandoHoja = true
  // y el borrador sigue diciendo "a medias": hay que escribirlo o no compila el enunciado
}
