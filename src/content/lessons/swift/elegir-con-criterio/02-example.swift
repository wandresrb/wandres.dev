import ArgumentParser

@main
struct Migrar: AsyncParsableCommand {
    @Argument var origen: String
    @Option(name: .shortAndLong) var destino: String = "."
    @Flag var simular = false

    mutating func run() async throws {
        for archivo in try await listar(origen) {
            simular ? imprimir(archivo) : try await copiar(archivo, a: destino)
        }
    }
}
