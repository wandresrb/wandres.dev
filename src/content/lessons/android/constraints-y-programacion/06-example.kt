val limpieza = PeriodicWorkRequestBuilder<LimpiezaWorker>(
    repeatInterval = 6, repeatIntervalTimeUnit = TimeUnit.HOURS,
    flexTimeInterval = 30, flexTimeIntervalUnit = TimeUnit.MINUTES,
).setConstraints(condiciones).build()
