extension SharedKey where Self == FileStorageKey<IdentifiedArrayOf<Nota>>.Default {
  static var notas: Self {
    Self[.fileStorage(.documentsDirectory.appending(component: "notas.json")), default: []]
  }
}

@Shared(.notas) var notas
