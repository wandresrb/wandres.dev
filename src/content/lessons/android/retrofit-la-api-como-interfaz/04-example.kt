val retrofit = Retrofit.Builder()
    .baseUrl("https://api.ejemplo.com/v1/")   // siempre termina en barra
    .client(clienteOkHttpCompartido)
    .addConverterFactory(analizador.asConverterFactory(tipoJson))
    .build()

val api: ApiCatalogo = retrofit.create()
