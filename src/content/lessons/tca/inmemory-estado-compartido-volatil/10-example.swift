// Ayer, mientras se decidía
extension SharedKey where Self == InMemoryKey<[Borrador]>.Default {
  static var borradores: Self { Self[.inMemory("borradores"), default: []] }
}

// Hoy, sin tocar ninguna feature
extension SharedKey where Self == FileStorageKey<[Borrador]>.Default {
  static var borradores: Self {
    Self[.fileStorage(.documentsDirectory.appending(component: "borradores.json")), default: []]
  }
}
