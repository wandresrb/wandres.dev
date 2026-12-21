val cliente = LocationServices.getFusedLocationProviderClient(context)

suspend fun posicionActual(): Location? {
    val cache = cliente.lastLocation.await()
    val antiguedad = SystemClock.elapsedRealtimeNanos() - (cache?.elapsedRealtimeNanos ?: 0)
    if (cache != null && antiguedad < TimeUnit.MINUTES.toNanos(2)) return cache

    return cliente.getCurrentLocation(
        Priority.PRIORITY_BALANCED_POWER_ACCURACY,
        CancellationTokenSource().token,
    ).await()
}
