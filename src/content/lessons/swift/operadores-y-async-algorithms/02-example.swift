let titulares = noticias
    .filter { $0.idioma == "es" }
    .map { await traducir($0) }        // la transformacion puede suspender
    .compactMap { $0.titular }
    .prefix(10)

for try await t in titulares { mostrar(t) }
