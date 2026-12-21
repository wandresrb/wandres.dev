extension SharedKey where Self == AppStorageKey<Tema>.Default {
  static var tema: Self { Self[.appStorage("tema"), default: .sistema] }
}

// En cualquier feature, sin repetir la cadena ni el defecto:
@Shared(.tema) var tema
