// Catastrofico: dos saltos por elemento
suspend fun malo(ids: List<Long>): List<Perfil> =
    ids.map { id -> withContext(Dispatchers.IO) { leerBloqueante(id) } }

// Correcto: dos saltos en total
suspend fun bueno(ids: List<Long>): List<Perfil> =
    withContext(Dispatchers.IO) { ids.map { id -> leerBloqueante(id) } }
