enum ErrorDeAnalisis: Error {
    case tokenInesperado(linea: Int)
    case finPrematuro
}

func analizar(_ texto: String) throws(ErrorDeAnalisis) -> Documento {
    guard !texto.isEmpty else { throw .finPrematuro }   // el tipo se infiere
    ...
}
