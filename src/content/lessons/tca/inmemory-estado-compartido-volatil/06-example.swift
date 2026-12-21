extension SharedKey where Self == InMemoryKey<Sesion?>.Default {
  static var sesion: Self { Self[.inMemory("sesion"), default: nil] }
}

@Shared(.sesion) var sesion
