@ObservableState
struct State: Equatable {
  @Shared(.appStorage("tema")) var tema: Tema = .sistema
  @Shared(.appStorage("vioLaBienvenida")) var vioLaBienvenida = false
}
