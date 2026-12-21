struct PerfilView: View {
  @Bindable var store: StoreOf<Perfil>

  var body: some View {
    Form {
      Section("Identidad") {
        TextField("Nombre", text: $store.nombre)
        TextField("Correo", text: $store.correo)
          .keyboardType(.emailAddress)
          .textInputAutocapitalization(.never)
      }
      Section("Preferencias") {
        Toggle("Recibir notificaciones", isOn: $store.notificaciones)
        Picker("Visibilidad", selection: $store.visibilidad) {
          ForEach(Visibilidad.allCases) { v in
            Text(v.titulo).tag(v)
          }
        }
        Slider(value: $store.volumen, in: 0...1)
        Stepper("Copias: \(store.copias)", value: $store.copias, in: 1...9)
      }
      Button("Guardar") { store.send(.guardarPulsado) }
    }
  }
}
