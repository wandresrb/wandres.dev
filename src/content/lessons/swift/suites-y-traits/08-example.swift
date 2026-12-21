@Test func redondeaBienLosCentimos() {
    withKnownIssue("Pendiente de corregir en el motor de precios") {
        #expect(Precio(19.99).enCentimos == 1999)
    }
}
