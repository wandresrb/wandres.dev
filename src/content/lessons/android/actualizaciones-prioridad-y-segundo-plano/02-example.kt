val peticion = LocationRequest.Builder(
    Priority.PRIORITY_BALANCED_POWER_ACCURACY,
    TimeUnit.SECONDS.toMillis(30),
)
    .setMinUpdateIntervalMillis(TimeUnit.SECONDS.toMillis(10))
    .setMinUpdateDistanceMeters(25f)
    .setMaxUpdateDelayMillis(TimeUnit.MINUTES.toMillis(2))
    .setWaitForAccurateLocation(false)
    .build()
