suspend fun a(): Int = b()      // b se llama pasandole la continuacion de a

fun c(): Int = b()              // error: no hay ninguna continuacion que pasar
