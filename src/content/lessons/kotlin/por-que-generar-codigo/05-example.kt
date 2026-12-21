// Este codigo depende de metadatos que solo existen en la JVM
val nombres = Usuario::class.memberProperties.map { it.name }

// Este otro es una funcion corriente y compila en todos los objetivos
val nombresGenerados = Usuario.camposConocidos
