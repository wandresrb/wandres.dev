val propio = Executors.newFixedThreadPool(4).asCoroutineDispatcher()
// propio.close() cuando el ciclo de vida termine: el pool no se cierra solo
