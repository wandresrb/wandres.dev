func registrar(nombre: String, edad: Int) throws {
    guard !nombre.isEmpty else {
        throw ValidacionError.nombreVacio
    }
    guard edad >= 18 else {
        throw ValidacionError.menorDeEdad
    }
    // A partir de aqui el nombre no esta vacio y la edad es valida.
    // Y esto no es una suposicion: es una garantia estructural.
    almacen.insertar(Usuario(nombre: nombre, edad: edad))
}
