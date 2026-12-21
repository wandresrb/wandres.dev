NavigationStack(path: $path) {          // path de tipo NavigationPath
    Inicio()
        .navigationDestination(for: Tarea.self)     { DetalleTarea(tarea: $0) }
        .navigationDestination(for: Proyecto.self)  { DetalleProyecto(p: $0) }
        .navigationDestination(for: Usuario.self)   { Perfil(usuario: $0) }
}
