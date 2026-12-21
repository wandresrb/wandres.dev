@ObservableState
struct State: Equatable {
  @Shared(.inMemory("sesion")) var sesion: Sesion? = nil
}
