// La familia heredada: cuatro simbolos, cuatro paginas de documentacion
func buscar(_ t: String)
func buscar(_ t: String, sensible: Bool)
func buscar(_ t: String, sensible: Bool, limite: Int)
func buscar(_ t: String, sensible: Bool, limite: Int, orden: Orden)

// La forma idiomatica: un simbolo, una pagina
func buscar(_ texto: String,
            sensibleAMayusculas: Bool = false,
            limite: Int = .max,
            orden: Orden = .relevancia) -> [Resultado]
