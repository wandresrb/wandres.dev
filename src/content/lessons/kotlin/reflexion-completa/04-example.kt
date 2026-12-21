class Servicio {
    fun saludar(nombre: String, entusiasmo: Int = 1): String =
        "hola " + nombre + "!".repeat(entusiasmo)
}

val f = Servicio::class.memberFunctions.first { it.name == "saludar" }
val r = f.call(Servicio(), "ana", 3)
