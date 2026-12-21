@Test("los pares ilegales no mueven la maquina", arguments: [
    (EstadoDePerfil.inactivo, Evento.reintentar),
    (EstadoDePerfil.inactivo, Evento.llego(.ejemplo)),
    (EstadoDePerfil.listo(perfil: .ejemplo, recibidoEn: .now), Evento.rompio(ErrorFalso())),
])
func paresIlegales(estado: EstadoDePerfil, evento: Evento) {
    #expect(caso(de: siguiente(estado, ante: evento)) == caso(de: estado))
}
