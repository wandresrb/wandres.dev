extension SharedKey where Self == FileStorageKey<IdentifiedArrayOf<Nota>>.Default {
  static var notas: Self {
    Self[
      .fileStorage(
        .applicationSupportDirectory.appending(component: "notas.json"),
        decode: { try JSONDecoder().decode(IdentifiedArrayOf<Nota>.self, from: $0) },
        encode: { try JSONEncoder().encode($0) }
      ),
      default: []
    ]
  }
}
