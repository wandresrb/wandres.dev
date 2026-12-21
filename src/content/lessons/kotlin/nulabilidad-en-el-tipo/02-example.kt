val nombre: String = "Ada"
val quiza: String? = null

nombre.length      // compila siempre
quiza.length       // error: length solo existe sobre String, no sobre String?
