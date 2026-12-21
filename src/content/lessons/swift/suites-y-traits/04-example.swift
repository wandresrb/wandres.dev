extension Tag {
    @Tag static var red: Self
    @Tag static var lento: Self
    @Tag static var critico: Self
}

@Test(.tags(.red, .lento))
func descargaElCatalogoCompleto() async throws { /* … */ }
