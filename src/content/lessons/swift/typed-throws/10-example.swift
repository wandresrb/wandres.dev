func cargar() throws(ErrorDeRed) -> Data
func analizar(_ d: Data) throws(ErrorDeAnalisis) -> Documento

func obtener() throws(ErrorDeCaso) -> Documento {
    let datos: Data
    do { datos = try cargar() }
    catch { throw ErrorDeCaso.red(error) }        // traducción obligatoria

    do { return try analizar(datos) }
    catch { throw ErrorDeCaso.formato(error) }
}
