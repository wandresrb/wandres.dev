coroutineScope {
    val a = async { primera() }
    val b = async { segunda() }   // si primera falla, esta recibe la cancelacion
    a.await() + b.await()
}
