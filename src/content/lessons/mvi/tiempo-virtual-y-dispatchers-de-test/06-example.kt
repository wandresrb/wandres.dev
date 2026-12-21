interface Dispatchers {
    val principal: CoroutineDispatcher
    val io: CoroutineDispatcher
    val calculo: CoroutineDispatcher
}

// En el test, todos apuntan al mismo planificador virtual
class DispatchersDeTest(scheduler: TestCoroutineScheduler) : Dispatchers {
    private val d = StandardTestDispatcher(scheduler)
    override val principal = d
    override val io = d
    override val calculo = d
}
