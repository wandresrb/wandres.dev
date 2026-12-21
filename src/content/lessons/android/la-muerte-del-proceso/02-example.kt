class App : Application(), ComponentCallbacks2 {
    override fun onTrimMemory(nivel: Int) {
        super.onTrimMemory(nivel)
        if (nivel >= TRIM_MEMORY_BACKGROUND) cacheDeImagenes.vaciar()
    }
}
