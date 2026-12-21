struct Formulario {
    var texto: String = ""
    var alCambiar: () -> Void = {}          // los closures son tipos de referencia
}

protocol Almacen { func guardar(_ s: String) }

struct Editor {
    var contenido: String
    var almacen: any Almacen                // ¿struct o class? el tipo no lo dice
}
