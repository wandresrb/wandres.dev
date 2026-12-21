fun main() = runBlocking {
    servidor.arrancar()
    esperarSenalDeParada()
}

// Frontera con una interfaz ajena que exige una firma sincrona
class AdaptadorLegado(private val ambito: CoroutineScope) : ProcesadorSincrono {
    override fun procesar(entrada: Entrada): Salida = runBlocking {
        servicioSuspendido.procesar(entrada)
    }
}
