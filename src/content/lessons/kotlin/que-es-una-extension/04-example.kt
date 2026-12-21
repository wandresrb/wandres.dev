object TextoKt {
    @JvmStatic
    fun esPalindromo(receptor: String): Boolean {
        val limpio = receptor.lowercase().filter { it.isLetterOrDigit() }
        return limpio == limpio.reversed()
    }
}
