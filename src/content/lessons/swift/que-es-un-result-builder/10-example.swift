// 1. Sobre un parametro de tipo funcion: transforma el bloque de quien llama
func documento(@ConstructorDeTexto contenido: () -> String) -> String { contenido() }

// 2. Sobre una propiedad o una funcion: transforma su propio cuerpo
struct Informe {
    @ConstructorDeTexto var cuerpo: String {
        "Encabezado"
        "Contenido"
    }
}

// 3. Sobre un tipo: se propaga a los miembros con cuerpo que no lo contradigan
@ConstructorDeTexto
struct Plantilla { /* ... */ }
