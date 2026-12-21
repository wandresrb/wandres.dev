// Secuencial pese al cambio de dispatcher
val a = withContext(Dispatchers.IO) { pedirA() }
val b = withContext(Dispatchers.IO) { pedirB() }

// Concurrente de verdad
coroutineScope {
    val da = async(Dispatchers.IO) { pedirA() }
    val db = async(Dispatchers.IO) { pedirB() }
    da.await() to db.await()
}
