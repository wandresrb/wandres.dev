class SubidasViewModel(app: Application) : AndroidViewModel(app) {
    private val wm = WorkManager.getInstance(app)

    val estadoSincronizacion = wm
        .getWorkInfosForUniqueWorkFlow("sincronizacion")
        .map { infos -> infos.firstOrNull()?.state }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), null)
}
