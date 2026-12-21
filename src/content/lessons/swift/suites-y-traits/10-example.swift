@Suite(.serialized, .timeLimit(.minutes(2)))
struct MigracionDeBaseDeDatos {
    @Test func creaElEsquema() async throws { /* … */ }
    @Test func migraLosDatos() async throws { /* … */ }
}
