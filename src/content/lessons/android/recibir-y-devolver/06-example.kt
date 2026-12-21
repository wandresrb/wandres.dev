private fun devolverSeleccion(elemento: Elemento) {
    val datos = Intent().apply {
        putExtra(EXTRA_ID, elemento.id)        // lo minimo imprescindible
    }
    setResult(Activity.RESULT_OK, datos)
    finish()
}

override fun onBackPressed() {
    setResult(Activity.RESULT_CANCELED)        // ausencia de respuesta, no negativa
    super.onBackPressed()
}
