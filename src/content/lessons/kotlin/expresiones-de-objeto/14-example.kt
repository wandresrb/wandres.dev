fun interface Filtro { fun acepta(s: String): Boolean }

interface Ciclo {                      // dos metodos: no hay conversion posible
    fun alAbrir()
    fun alCerrar()
}

val f = Filtro { it.isNotEmpty() }     // lambda: un solo metodo abstracto

val c = object : Ciclo {               // obligatorio: hay que nombrar cada uno
    override fun alAbrir() = println("abierto")
    override fun alCerrar() = println("cerrado")
}
