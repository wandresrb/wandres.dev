val conexion by lazy { abrirConexion() }   // val de verdad, calculado tarde
lateinit var contexto: Contexto            // var sin valor inicial ni nulo
