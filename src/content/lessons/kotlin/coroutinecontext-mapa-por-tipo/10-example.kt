val padre = CoroutineScope(Dispatchers.Default + CoroutineName("padre"))

padre.launch(CoroutineName("hijo")) {
    // dispatcher: heredado del padre
    // nombre: sustituido por el argumento
    // Job: nuevo, con el Job del padre como progenitor
    println(coroutineContext[CoroutineName]?.name)
}
