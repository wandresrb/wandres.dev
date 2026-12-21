// Correcto: trabajo que realmente consume procesador
val hash = withContext(Dispatchers.Default) {
    calcularResumenCriptografico(bloqueDeUnMega)
}

// Vista con paralelismo acotado sobre el mismo pool
val limitado = Dispatchers.Default.limitedParallelism(2)
