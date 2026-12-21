final class Sesion: ObservableObject {
  @Published var usuario = ""
  @Published var noLeidos = 0
}
// Cualquier vista con @ObservedObject var sesion: Sesion se invalida
// cuando cambia noLeidos, aunque solo dibuje sesion.usuario.
