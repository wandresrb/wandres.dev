public fun <T> flow(block: suspend FlowCollector<T>.() -> Unit): Flow<T>
