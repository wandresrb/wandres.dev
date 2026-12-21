val nombre = "Ada"
val n = 3
println("Hola $nombre, tienes $n mensajes y ${n * 2} avisos")

val consulta = """
    SELECT *
      FROM usuarios
     WHERE nombre = '$nombre'
""".trimIndent()
