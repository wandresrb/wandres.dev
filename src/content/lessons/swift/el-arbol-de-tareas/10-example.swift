enum Contexto {
    @TaskLocal static var peticion: UUID?
}

await Contexto.$peticion.withValue(id) {
    await procesar()          // toda hija de procesar ve el mismo id
}
