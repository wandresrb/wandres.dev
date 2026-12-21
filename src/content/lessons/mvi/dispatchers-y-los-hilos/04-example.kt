// Roto: mil corrutinas en Default incrementan la misma variable
var contador = 0
withContext(Dispatchers.Default) {
    repeat(1000) { launch { contador++ } }   // el total no sera 1000
}

// Correcto: exclusion mutua explicita con Mutex, que suspende en vez de bloquear
val candado = Mutex()
withContext(Dispatchers.Default) {
    repeat(1000) { launch { candado.withLock { contador++ } } }
}
