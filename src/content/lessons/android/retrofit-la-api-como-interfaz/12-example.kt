private fun traducirCodigo(codigo: Int, cuerpo: ResponseBody?): ErrorDominio =
    when (codigo) {
        401 -> ErrorDominio.SesionCaducida
        403 -> ErrorDominio.SinPermiso
        404 -> ErrorDominio.NoEncontrado
        422 -> ErrorDominio.Validacion(leerError(cuerpo)?.campos.orEmpty())
        in 500..599 -> ErrorDominio.Servidor(codigo)
        else -> ErrorDominio.Inesperado(codigo)
    }
