private fun responderAlDialogoDePermiso(permitir: Boolean) {
    val id = if (permitir) "com.android.permissioncontroller:id/permission_allow_button"
             else "com.android.permissioncontroller:id/permission_deny_button"
    val boton = dispositivo.wait(Until.findObject(By.res(id)), 5_000)
    boton?.click()
}
