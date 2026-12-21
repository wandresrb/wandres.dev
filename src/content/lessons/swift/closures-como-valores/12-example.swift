func cargar(
  desde url: URL,
  onExito: (Data) -> Void,
  onFallo: (Error) -> Void
) { }

cargar(desde: url) { datos in
  procesar(datos)
} onFallo: { error in
  registrar(error)
}
