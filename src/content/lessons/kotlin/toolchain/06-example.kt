// hola.kt
fun main(args: Array<String>) {
    val quien = args.firstOrNull() ?: "mundo"
    println("Hola, $quien")
}
