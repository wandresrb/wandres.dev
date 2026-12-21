Section {
  TextField("Nombre", text: $store.nombre)
  if let e = store.errorVisible(.nombre) {
    Text(e).font(.caption).foregroundStyle(.red)
  }
  TextField("Correo", text: $store.correo)
  if let e = store.errorVisible(.correo) {
    Text(e).font(.caption).foregroundStyle(.red)
  }
}
Button("Crear cuenta") { store.send(.enviarPulsado) }
  .disabled(!store.puedeEnviar)
