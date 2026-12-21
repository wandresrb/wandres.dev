val raiz = SupervisorJob()
val ambito = CoroutineScope(raiz + Dispatchers.Default)

// Un subarbol propio que se puede matar sin tocar el resto
val tanda = Job(parent = raiz)
val ambitoTanda = CoroutineScope(tanda + Dispatchers.Default)
repeat(10) { i -> ambitoTanda.launch { procesar(i) } }

tanda.cancel()     // mata las diez, deja intacto el resto del ambito
