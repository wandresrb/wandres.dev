// Recorrer el arbol y quedarse con la rama del hilo culpable
func resumir(_ arbol: MXCallStackTree) -> Data {
    // La representacion en JSON conserva la estructura completa
    // y se simboliza en el servidor con el dSYM de esa version
    arbol.jsonRepresentation()
}
