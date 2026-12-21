val puerto: Int = try {
    texto.toInt()
} catch (e: NumberFormatException) {
    8080
}
