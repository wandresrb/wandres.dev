// la misma fila, reutilizada, sin saber nada del destino
struct FilaTarea: View {
    let tarea: Tarea
    var body: some View {
        NavigationLink(value: tarea) {
            HStack { Image(systemName: "circle"); Text(tarea.titulo) }
        }
    }
}
