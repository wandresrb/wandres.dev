// Degenerado: envoltorio sin funcion
val n = texto.let { it.length }        // texto.length

// Degenerado: also que muta
val u = Usuario().also { it.activo = true }   // deberia ser apply

// Sospechoso: tres apagados en serie sin diagnostico posible
val v = a?.let { f(it) }?.let { g(it) }?.let { h(it) }
