class MiApp : Application(), Configuration.Provider {
    override val workManagerConfiguration: Configuration
        get() = Configuration.Builder()
            .setWorkerFactory(miFabricaConHilt)
            .setMinimumLoggingLevel(Log.INFO)
            .build()
}
