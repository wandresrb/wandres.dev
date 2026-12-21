val convertidor = retrofit.responseBodyConverter<ErrorApi>(
    ErrorApi::class.java, emptyArray()
)

fun leerError(cuerpo: ResponseBody?): ErrorApi? =
    cuerpo?.use { runCatching { convertidor.convert(it) }.getOrNull() }
