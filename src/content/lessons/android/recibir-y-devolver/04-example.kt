class EscanearCodigo : ActivityResultContract<Unit, String?>() {

    override fun createIntent(context: Context, input: Unit): Intent =
        Intent("com.ejemplo.accion.ESCANEAR").setPackage(PAQUETE)

    override fun parseResult(resultCode: Int, intent: Intent?): String? =
        if (resultCode == Activity.RESULT_OK) intent?.getStringExtra(EXTRA_CODIGO)
        else null

    private companion object {
        const val PAQUETE = "com.ejemplo.escaner"
        const val EXTRA_CODIGO = "codigo"
    }
}
