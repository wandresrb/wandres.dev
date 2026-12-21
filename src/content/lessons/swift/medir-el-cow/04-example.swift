@Test func mutarUnValorUnicoNoCopia() {
    let antes = Almacen.copias.load(ordering: .relaxed)
    var b = Bufer([1, 2, 3])
    b.append(4)
    #expect(Almacen.copias.load(ordering: .relaxed) == antes)
}

@Test func mutarConCopiaVivaCopiaUnaVez() {
    let antes = Almacen.copias.load(ordering: .relaxed)
    var b = Bufer([1, 2, 3])
    let vista = b
    b.append(4); b.append(5)
    _ = vista.count
    #expect(Almacen.copias.load(ordering: .relaxed) == antes + 1)
}
