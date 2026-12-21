func testRechazaStructs() {
    assertMacroExpansion(
        """
        @DeteccionDeCasos
        struct Estado {}
        """,
        expandedSource: """
        struct Estado {}
        """,
        diagnostics: [
            DiagnosticSpec(
                message: "DeteccionDeCasos solo puede aplicarse a un enum",
                line: 1,
                column: 1
            )
        ],
        macros: macros
    )
}
