val gestor = AppUpdateManagerFactory.create(context)

gestor.appUpdateInfo.addOnSuccessListener { info ->
    val hayVersion = info.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE
    val esVieja = info.clientVersionStalenessDays() ?: 0

    if (hayVersion && esVieja >= 7 && info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE)) {
        gestor.startUpdateFlowForResult(info, AppUpdateType.IMMEDIATE, activity, CODIGO)
    }
}
