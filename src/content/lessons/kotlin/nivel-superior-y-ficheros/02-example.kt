// fichero: texto/Normalizacion.kt
package com.ejemplo.texto

private val ESPACIOS = Regex("\\s+")

fun normalizar(s: String): String = s.trim().replace(ESPACIOS, " ")

fun String.sinAcentos(): String = /* ... */ this

internal fun claveDeBusqueda(s: String) = normalizar(s).lowercase()
