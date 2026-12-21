val r: Result<Int> = runCatching { texto.toInt() }

r.isSuccess          // consulta barata
r.getOrNull()        // valor o nulo
r.exceptionOrNull()  // lanzamiento o nulo
r.getOrElse { -1 }   // respaldo con acceso al lanzamiento
r.getOrThrow()       // relanza tal cual si es fallo
r.fold(onSuccess = { it * 2 }, onFailure = { 0 })
