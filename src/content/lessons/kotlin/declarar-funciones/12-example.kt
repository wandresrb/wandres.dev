package com.ejemplo.texto

fun normalizar(s: String): String = s.trim().lowercase()

fun esPalindromo(s: String): Boolean {
    val n = normalizar(s).filter(Char::isLetterOrDigit)
    return n == n.reversed()
}
