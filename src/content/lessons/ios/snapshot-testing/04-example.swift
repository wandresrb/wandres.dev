@MainActor
@Test(arguments: EstadoFicha.allCases)
func fichaEnTodosSusEstados(_ estado: EstadoFicha) {
    let vista = FichaTarea(estado: estado).frame(width: 390)

    assertSnapshot(
        of: vista,
        as: .image(layout: .sizeThatFits, traits: .init(userInterfaceStyle: .dark)),
        named: "oscuro.\(estado)"
    )
    assertSnapshot(
        of: vista,
        as: .image(layout: .sizeThatFits,
                   traits: .init(preferredContentSizeCategory: .accessibilityExtraLarge)),
        named: "texto.enorme.\(estado)"
    )
}
