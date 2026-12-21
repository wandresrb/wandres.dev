// antipatron: n raices sin dueno, sin espera, sin cancelacion comun
for url in urls { Task { await descargar(url) } }

// correcto: n hijas de un unico ambito
await withTaskGroup(of: Void.self) { grupo in
    for url in urls { grupo.addTask { await descargar(url) } }
}
