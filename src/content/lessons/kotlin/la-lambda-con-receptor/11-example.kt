class Externo {
    val nombre = "externo"
    fun construir(bloque: Interno.() -> Unit) = Interno().apply(bloque)
}

class Interno {
    val nombre = "interno"
    fun describir() {
        println(this.nombre)          // interno: el receptor mas cercano
    }
}

fun uso(e: Externo) = with(e) {
    construir {
        println(nombre)               // interno: gana el mas cercano
        println(this@with.nombre)     // externo: cualificado con etiqueta
    }
}
