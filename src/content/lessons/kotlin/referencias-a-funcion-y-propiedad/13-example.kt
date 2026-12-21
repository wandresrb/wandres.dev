val ref = Usuario::nombre                 // el tipo inferido no es solo funcion
val leido: String = ref.get(usuario)      // acceso explicito de lectura
val comoFuncion: (Usuario) -> String = ref // valida por subtipado

val vinculadaAProp = usuario::edad        // referencia vinculada a propiedad
val valorActual: Int = vinculadaAProp.get()
