// El patron que domina los traces de listas lentas
struct FilaMal: View {
    let fecha: Date
    var body: some View {
        // Construir el formateador en cada evaluacion del cuerpo
        let f = DateFormatter()
        f.dateStyle = .medium
        return Text(f.string(from: fecha))
    }
}

// La version que desaparece del perfil
private let formateador: DateFormatter = {
    let f = DateFormatter()
    f.dateStyle = .medium
    return f
}()
