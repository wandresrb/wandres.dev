fun String.recortadoA(maximo: Int = 20): String = take(maximo)

val conExtension: (String, Int) -> String = String::recortadoA
conExtension("una cadena larga", 5)    // el maximo ya no tiene valor por defecto
// conExtension("una cadena larga")    // error: falta un argumento
