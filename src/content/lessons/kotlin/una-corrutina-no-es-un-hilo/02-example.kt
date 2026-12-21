// Concurrencia sin paralelismo: un solo hilo, dos tareas entrelazadas
val unSoloHilo = newSingleThreadContext("uno")

// Las dos avanzan por tramos, ninguna espera a que la otra termine,
// y no hay ni un instante en que dos instrucciones ocurran a la vez.
