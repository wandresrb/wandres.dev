fun StringBuilder.linea(texto: String) { append(texto).append('\n') }

val informe = buildString {
    append("Cabecera")   // miembro de StringBuilder
    linea(": ok")        // extension declarada fuera de la clase
}
