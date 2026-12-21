class Sensor : AbstractFlow<Int>() {
    override suspend fun collectSafely(collector: FlowCollector<Int>) {
        collector.emit(leer())
    }
}
