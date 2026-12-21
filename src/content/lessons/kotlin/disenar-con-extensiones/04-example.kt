// Sintoma: tres tipos de dominio disfrazados del mismo String
fun String.esDniValido(): Boolean = TODO()
fun String.formatearComoIban(): String = TODO()
fun String.normalizarTelefono(): String = TODO()

// Y la firma que lo delata
fun registrar(dni: String, iban: String, telefono: String) = TODO()
