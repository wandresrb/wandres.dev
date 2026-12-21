val futuro = MediaController.Builder(
    contexto,
    SessionToken(contexto, ComponentName(contexto, ServicioDeReproduccion::class.java)),
).buildAsync()

futuro.addListener({ enlazarInterfaz(futuro.get()) }, MoreExecutors.directExecutor())
