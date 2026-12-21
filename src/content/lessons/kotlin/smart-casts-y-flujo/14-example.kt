fun etiqueta(t: String?): String {
    if (t.isNullOrBlank()) return "vacio"
    return t.trim()                 // String: el contrato de la stdlib lo garantiza
}
