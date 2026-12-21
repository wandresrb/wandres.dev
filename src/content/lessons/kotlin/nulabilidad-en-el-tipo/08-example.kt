val x = null                  // inferido: Nothing?
val lista = listOf(null)      // inferido: List<Nothing?>
val y = if (hoy) "texto" else null   // inferido: String?, el supremo de String y Nothing?
