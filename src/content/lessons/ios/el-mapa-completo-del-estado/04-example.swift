@Observable
final class Sesion {
    var usuario: String = "invitado"
    var notificaciones: Int = 0
    var ultimoAcceso: Date = .now
}

struct BadgeView: View {
    let sesion: Sesion              // sin wrapper: basta para observar

    var body: some View {
        // solo lee `notificaciones`: cambiar `usuario` NO invalida esta vista
        Text("\(sesion.notificaciones)")
    }
}
