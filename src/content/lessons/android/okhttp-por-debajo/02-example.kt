val clienteBase = OkHttpClient.Builder()
    .connectTimeout(10.seconds.toJavaDuration())
    .readTimeout(15.seconds.toJavaDuration())
    .callTimeout(30.seconds.toJavaDuration())
    .addInterceptor(CabecerasComunes())
    .build()

// Comparte pool, repartidor y cache; solo cambia el limite temporal.
val clienteSubidas = clienteBase.newBuilder()
    .callTimeout(5.minutes.toJavaDuration())
    .build()
