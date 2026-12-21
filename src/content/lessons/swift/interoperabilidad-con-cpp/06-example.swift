extension MallaF {
    var vertices: Int { Int(self.contarVertices()) }     // propiedad calculada encima
    func validada() throws -> MallaF {
        guard self.esValida() else { throw ErrorMalla.degenerada }
        return self
    }
}
